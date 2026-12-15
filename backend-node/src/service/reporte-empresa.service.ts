import { Injectable } from '@nestjs/common';
import { lanzarChrome } from '../common/chromium';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { EmpresaRepository } from '../repo/empresa.repository';
import { TituloViajeRepository } from '../repo/titulo-viaje.repository';
import { ViajeRepository } from '../repo/viaje.repository';
import { VehiculoRepository } from '../repo/vehiculo.repository';
import { Viaje } from '../domain/viaje.entity';
import { formatearRangoFechas, ordenarPorFechaAscendente, round2 } from '../common/dates';
import {
  htmlPaginaReporte,
  htmlResumenGasoil,
  htmlResumenTipos,
  htmlTablaDeuda,
  resumirTipos,
} from './export.service';
import { StockGasoilService } from './stock-gasoil.service';
import { AbonoRepository } from '../repo/abono.repository';
import { ServicioRepository } from '../repo/servicio.repository';
import { ApiException } from '../web/api-exception';

export interface ParametrosReporte {
  empresaId: number;
  vehiculoId?: number | null; // Vehículo opcional: sin él se listan todos
  desde?: string; // Formato YYYY-MM-DD
  hasta?: string; // Formato YYYY-MM-DD
  direccion?: string; // Dirección opcional si no existe en la base de datos
  conMonto?: boolean; // Segundo formato: sin la columna MONTO
  sinChofer?: boolean; // Tercer formato: sin la columna CHOFER
  sinVehiculo?: boolean; // Cuarto formato: sin la columna VEHICULO (puede ir con sinChofer)
  color?: string; // Color (#rrggbb) del nombre de la empresa en el encabezado
  /** Viajes personalizados: filtra por títulos y usa sus nombres como encabezado. */
  tituloViajeIds?: number[] | null;
  /** Reporte de vehículos cuya marca contiene «PRIVADO». */
  soloPrivados?: boolean;
}

/** Datos de la sumatoria de una hoja (filtros + títulos personalizados). */
export interface ParametrosSumatoria {
  empresaId: number;
  desde?: string; // YYYY-MM-DD (viajes normales)
  hasta?: string; // YYYY-MM-DD (viajes normales)
  tituloViajeIds: number[]; // 2+ títulos personalizados
  desdeTitulos?: string; // YYYY-MM-DD (viajes personalizados)
  hastaTitulos?: string; // YYYY-MM-DD (viajes personalizados)
  /** Título del reporte impreso; vacío usa el texto de los filtros. */
  titulo?: string;
  color?: string;
}

/** Datos ya resueltos para armar el HTML del reporte (función pura). */
export interface ReporteHtmlParams {
  nombreEmpresa: string;
  direccionEmpresa: string;
  rangoFechas: string;
  columnas: string[];
  filas: string[][];
  conMonto: boolean;
  /** Recuento de viajes del intervalo (chip superior, igual que el reporte detallado). */
  cantidadViajes?: number;
  color?: string;
  logoUri?: string;
  /** Cabecera ya armada; si falta, se construye con los datos. */
  cabeceraHtml?: string;
  /** Página de gasoil (solo viajes personalizados). */
  gasoilHtml?: string;
  /** HTML de la página final: resumen por tipo de vehículo. */
  resumenTiposHtml?: string;
}

const escapar = (str: string): string =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatearDinero = (valor: number): string =>
  Number(valor || 0).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** Construye el HTML del reporte por empresa (función pura, testeable). */
export function htmlReporte(params: ReporteHtmlParams): string {
  const {
    nombreEmpresa,
    direccionEmpresa,
    rangoFechas,
    columnas,
    filas,
    conMonto,
    cantidadViajes = filas.length,
    color,
    logoUri,
    cabeceraHtml = '',
    gasoilHtml = '',
    resumenTiposHtml = '',
  } = params;

  // Sin ancho fijo por columna: cada th toma el ancho de su texto (table-layout auto).
  const ths = columnas
    .map(
      (c, i) =>
        `<th class="${
          i === columnas.length - 1 && conMonto ? 'num' : ''
        }">${c}</th>`,
    )
    .join('');

  const cuerpo = filas.length
    ? filas
        .map(
          (celdas, i) => `
            <tr class="${i % 2 ? 'par' : ''}">
              ${celdas.map((c, j) => `<td${j === celdas.length - 1 && conMonto ? ' class="num"' : ''}>${escapar(c)}</td>`).join('')}
            </tr>`,
        )
        .join('')
    : `<tr><td colspan="${columnas.length}" class="vacio">Sin viajes en este intervalo.</td></tr>`;

  const pie = '';

  // Cabecera repetida en la página de gasoil y en la del resumen por tipo.
  const cabecera = cabeceraHtml || `
        <div class="header-container">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <div class="titulo-reporte">REPORTE VIAJES DESDE EL ${rangoFechas}</div>
          <div class="nombre-empresa">${escapar(nombreEmpresa)}</div>
          ${direccionEmpresa ? `<div class="direccion-empresa">${escapar(direccionEmpresa)}</div>` : ''}
        </div>`;

  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page {
            size: letter landscape;
            margin: 12mm 10mm 12mm 10mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }

          /* Contenedor central de la cabecera */
          .header-container {
            text-align: center;
            margin-bottom: 16px;
          }
          .logo {
            max-width: 200px;
            height: auto;
            margin-bottom: 0;
          }
          .slogan {
            font-size: 10px;
            color: #111827;
            font-weight: 500;
            margin-bottom: 7px;
          }
          .titulo-reporte {
            font-size: 15px;
            font-weight: 800;
            color: #111827;
            letter-spacing: 0.5px;
            margin: 0 0 5px 0;
            text-transform: uppercase;
          }
          .nombre-empresa {
            font-size: 15px;
            font-weight: 900;
            color: ${color ?? '#8c3b87'};
            letter-spacing: 0.8px;
            margin: 0 0 4px 0;
            text-transform: uppercase;
          }
          .direccion-empresa {
            font-size: 9.5px;
            color: #4b5563;
            margin: 0;
          }

          /* Recuento de viajes del intervalo (mismo chip que el reporte detallado) */
          .resumen {
            margin: 8px 0 0;
            text-align: center;
          }
          .dato {
            display: inline-block;
            border: 1px solid #2f6fed;
            background: #eef3fb;
            color: #26324a;
            font-size: 18px;
            font-weight: bold;
            padding: 8px 18px;
            margin: 0 3px;
          }
          .dato .k {
            color: #2f6fed;
            font-size: 11px;
            margin-right: 5px;
          }

          table {
            width: auto;
            border-collapse: collapse;
            margin-top: 6px;
            table-layout: auto;
          }
          th, td {
            border: 1px solid #c9d2e0;
            padding: 5px 6px;
            font-size: 7pt;
            overflow-wrap: break-word;
          }
          th {
            background-color: #26324a;
            color: #ffffff;
            font-size: 7pt;
            font-weight: bold;
            text-align: left;
            text-transform: uppercase;
          }
          th.num, td.num {
            text-align: right;
            white-space: nowrap;
          }
          thead { display: table-header-group; }
          tbody tr { page-break-inside: avoid; }
          tbody tr.par td { background-color: #f4f6fa; }
          tbody td.vacio {
            text-align: center;
            color: #6b7280;
            font-style: italic;
            padding: 14px;
          }
          tr.total td {
            background-color: #26324a;
            color: #ffffff;
            font-weight: bold;
            font-size: 10pt;
          }

          /* Página de gasoil (viajes personalizados) */
          .pagina-gasoil { page-break-before: always; break-before: page; }
          .gas-titulo {
            margin: 0 0 8px;
            font-size: 15px;
            font-weight: 800;
            color: #111827;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .tabla-gasoil { width: 100%; margin-top: 0; }
          .tabla-gasoil th, .tabla-gasoil td { font-size: 10pt; padding: 5px 6px; }
          .tabla-gasoil tr.totales td {
            background-color: #26324a;
            color: #ffffff;
            font-weight: bold;
            font-size: 10pt;
          }

          /* Página final: resumen por tipo de vehículo */
          .pagina-tipos { page-break-before: always; break-before: page; }
          .tipos-titulo {
            margin: 0 0 8px;
            font-size: 15px;
            font-weight: 800;
            color: #111827;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .tabla-tipos { width: 55%; margin-top: 0; }
          .tabla-tipos.tabla-gastos { width: 75%; }
          .tabla-tipos th, .tabla-tipos td { font-size: 10pt; padding: 5px 6px; }
          .tabla-tipos td.vacio {
            text-align: center;
            color: #6b7280;
            font-style: italic;
            padding: 14px;
          }
          .tabla-tipos tr.totales td {
            background-color: #26324a;
            color: #ffffff;
            font-weight: bold;
            font-size: 10pt;
          }
        </style>
      </head>
      <body>

        <!-- Cabecera en el medio de la hoja -->
        ${cabecera}

        <div class="resumen">
          <span class="dato"><span class="k">VIAJES</span>${cantidadViajes}</span>
        </div>

        <table>
          <thead>
            <tr>${ths}</tr>
          </thead>
          <tbody>
            ${cuerpo}
            ${pie}
          </tbody>
        </table>

        ${gasoilHtml}
        ${resumenTiposHtml}

      </body>
      </html>
    `;
}

@Injectable()
export class ReporteEmpresaService {
  constructor(
    private readonly empresaRepo: EmpresaRepository,
    private readonly viajeRepo: ViajeRepository,
    private readonly tituloRepo: TituloViajeRepository,
    private readonly vehiculoRepo: VehiculoRepository,
    private readonly stockGasoil: StockGasoilService,
    private readonly abonoRepo: AbonoRepository,
    private readonly servicioRepo: ServicioRepository,
  ) {}

  async generarPdf(params: ParametrosReporte): Promise<Buffer> {
    const { empresaId, vehiculoId = null, desde, hasta, direccion: direccionParam, conMonto = true, sinChofer = false, sinVehiculo = false, color, tituloViajeIds = null, soloPrivados = false } = params;

    // 1. Obtener la información de la empresa y, si son viajes personalizados,
    //    los títulos que reemplazan al nombre de la empresa (uno o varios).
    const empresa = Number.isFinite(empresaId) && empresaId > 0
      ? await this.empresaRepo.findById(empresaId)
      : null;
    const idsTitulos = (tituloViajeIds ?? []).filter((id) => Number.isFinite(id) && id > 0);
    const titulos = idsTitulos.length
      ? (await Promise.all(idsTitulos.map((id) => this.tituloRepo.findById(id)))).filter(
          (t): t is NonNullable<typeof t> => t != null,
        )
      : [];
    const nombresTitulos = titulos.map((t) => t.nombre);
    const nombreEmpresa = nombresTitulos.length
      ? nombresTitulos.join(' + ')
      : empresa?.nombre ?? 'TODAS LAS EMPRESAS';
    // Personalizado sin empresa filtrada: no se imprime dirección.
    const direccionEmpresa = idsTitulos.length
      ? (empresa?.direccion?.trim() || direccionParam || '')
      : (empresa?.direccion?.trim() ||
        direccionParam ||
        'Zona Industrial Matanzas, Ciudad Guayana, Estado Bolívar');

    // 2. Intervalo dinámico de fechas
    const rangoFechas = formatearRangoFechas(desde, hasta);

    // 3. Viajes del intervalo/empresa/vehículo (mismo filtro que el listado de la
    //    app), siempre de la fecha más antigua a la más reciente.
    //    En el reporte de privados se buscan los vehículos en cada pedido para
    //    incluir los recién registrados.
    let vehiculosPrivados: number[] = [];
    let viajes: Viaje[];
    if (soloPrivados) {
      vehiculosPrivados = (await this.vehiculoRepo.vehiculosPrivados()).map((v) => v.id);
      viajes = ordenarPorFechaAscendente(
        await this.viajeRepo.buscarPorVehiculos(vehiculosPrivados, empresaId, desde, hasta),
      );
    } else {
      viajes = ordenarPorFechaAscendente(
        idsTitulos.length
          ? await this.viajeRepo.buscarPorTitulos(idsTitulos, empresaId, vehiculoId, desde, hasta)
          : await this.consultar(empresaId, vehiculoId, desde, hasta),
      );
    }

    // 4. Logo en Base64
    const logoUri = this.obtenerLogoDataUri();

    // Cabecera reutilizada en la página de gasoil y en el resumen por tipo.
    const cabeceraHtml = `
        <div class="header-container">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <div class="titulo-reporte">REPORTE VIAJES ${soloPrivados ? 'PRIVADOS ' : ''}DESDE EL ${rangoFechas}</div>
          <div class="nombre-empresa">${escapar(nombreEmpresa)}</div>
          ${direccionEmpresa ? `<div class="direccion-empresa">${escapar(direccionEmpresa)}</div>` : ''}
        </div>`;

    // Solo los viajes personalizados y los de privados llevan página de gasoil.
    let gasoilHtml = '';
    if (soloPrivados) {
      const resumenGasoil = await this.stockGasoil.resumenPorVehiculos(
        vehiculosPrivados,
        empresaId,
        desde,
        hasta,
      );
      gasoilHtml = htmlResumenGasoil(resumenGasoil, cabeceraHtml, 'vehículos privados');
    } else if (idsTitulos.length) {
      const resumenGasoil = await this.stockGasoil.resumenPorTitulo(idsTitulos);
      gasoilHtml = htmlResumenGasoil(resumenGasoil, cabeceraHtml, nombresTitulos.join(' + '));
    }

    const conTitulo = idsTitulos.length > 1;
    const filas = viajes.map((v) => {
      const celdas = [
        this.fechaCorta(v.fechaInicio),
        this.vehiculo(v),
        this.chofer(v),
        v.recorrido?.trim() || '—',
        v.puntoSalida?.nombre?.trim() || '—',
        v.puntoLlegada?.nombre?.trim() || '—',
        v.carga?.trim() || '—',
      ];
      // Fusión de varios títulos: la tabla mezcla los registros, así que cada
      // fila indica a qué título pertenece.
      if (conTitulo) celdas.push(v.tituloViaje?.nombre?.trim() || '—');
      if (conMonto) celdas.push(this.dinero(v.montoViaje ?? 0));
      return celdas;
    });

    let columnas = conMonto
      ? ['FECHA', 'VEHICULO', 'CHOFER', 'RECORRIDO', 'DESDE', 'HASTA', 'CARGA', 'MONTO ($)']
      : ['FECHA', 'VEHICULO', 'CHOFER', 'RECORRIDO', 'DESDE', 'HASTA', 'CARGA'];
    if (conTitulo) columnas.splice(7, 0, 'TÍTULO');

    // Formatos «sin»: quita CHOFER (indice 2) y/o VEHICULO (indice 1) del
    // encabezado y de cada fila; se descartan por indice original a la vez.
    if (sinChofer || sinVehiculo) {
      const fuera = new Set<number>();
      if (sinChofer) fuera.add(2);
      if (sinVehiculo) fuera.add(1);
      columnas = columnas.filter((_, i) => !fuera.has(i));
      filas.forEach((celdas, i) => {
        filas[i] = celdas.filter((_, j) => !fuera.has(j));
      });
    }

    const porTipo = resumirTipos(viajes);
    const resumenTiposHtml = [
      htmlResumenTipos(porTipo, color ?? '#8c3b87', conMonto, cabeceraHtml),
      conMonto ? htmlResumenTipos(porTipo, color ?? '#8c3b87', true, cabeceraHtml, true) : '',
    ].join('');

    const html = htmlReporte({
      nombreEmpresa,
      direccionEmpresa,
      rangoFechas,
      columnas,
      filas,
      conMonto,
      cantidadViajes: viajes.length,
      color,
      logoUri,
      cabeceraHtml,
      gasoilHtml,
      resumenTiposHtml,
    });

    // 5. Generación con Puppeteer
    return this.renderPdf(html);
  }

  /**
   * Sumatoria en una sola hoja: resumen por tipo de vehículo de los viajes
   * filtrados (empresa/fechas) unido a los de 2+ títulos personalizados.
   */
  async generarPdfSumatoria(params: ParametrosSumatoria): Promise<Buffer> {
    const {
      empresaId,
      desde,
      hasta,
      tituloViajeIds,
      desdeTitulos,
      hastaTitulos,
      titulo,
      color = '#26324a',
    } = params;

    const conEmpresa = Number.isFinite(empresaId) && empresaId > 0;
    const [empresa, normales, personalizados, titulos] = await Promise.all([
      conEmpresa ? this.empresaRepo.findById(empresaId) : Promise.resolve(null),
      this.consultar(conEmpresa ? empresaId : 0, null, desde, hasta),
      this.viajeRepo.buscarPorTitulos(tituloViajeIds, null, null, desdeTitulos, hastaTitulos),
      Promise.all(tituloViajeIds.map((id) => this.tituloRepo.findById(id))),
    ]);
    const nombres = titulos
      .filter((t): t is NonNullable<typeof t> => t != null)
      .map((t) => t.nombre);

    const html = htmlPaginaReporte(
      htmlResumenTipos(resumirTipos([...normales, ...personalizados]), color, true),
      {
        normales: `VIAJES: ${empresa?.nombre ?? 'TODAS LAS EMPRESAS'} · ${formatearRangoFechas(desde, hasta)}`,
        titulos: `TÍTULOS: ${nombres.join(' + ')} · ${formatearRangoFechas(desdeTitulos, hastaTitulos)}`,
        titulo,
        color,
        logoUri: this.obtenerLogoDataUri(),
      },
    );

    return this.renderPdf(html);
  }

  /**
   * PDF de una sola hoja: la deuda del intervalo en una tabla única con los
   * viajes por tipo, los servicios y los abonos, cerrando con el SALDO.
   */
  async generarPdfAbonos(empresaId: number, desde: string, hasta: string): Promise<Buffer> {
    const [empresa, resumen, abonos, servicios] = await Promise.all([
      this.empresaRepo.findById(empresaId),
      this.viajeRepo.resumenDeuda(empresaId, desde, hasta),
      this.abonoRepo.buscar(empresaId, desde, hasta),
      this.servicioRepo.buscar(empresaId, desde, hasta),
    ]);
    if (!empresa) throw new ApiException(404, 'Empresa no encontrada');

    const totalAbonos = round2(abonos.reduce((s, a) => s + Number(a.montoUsd ?? 0), 0));
    const totalServicios = round2(
      servicios.reduce((s, x) => s + Number(x.montoUsd ?? 0), 0),
    );
    const saldo = round2(resumen.totalUsd + totalServicios - totalAbonos);

    const html = htmlPaginaReporte(
      htmlTablaDeuda({
        porTipo: resumen.porTipo,
        cantidadViajes: resumen.cantidad,
        totalViajes: resumen.totalUsd,
        servicios: servicios.map((s) => ({
          fecha: this.fechaCorta(s.fecha),
          descripcion: s.descripcion ?? '',
          monto: Number(s.montoUsd ?? 0),
        })),
        totalServicios,
        abonos: abonos.map((a) => ({
          fecha: this.fechaCorta(a.fecha),
          monto: Number(a.montoUsd ?? 0),
        })),
        totalAbonos,
        saldo,
      }),
      {
        normales: `${empresa.nombre} · ${formatearRangoFechas(desde, hasta)}`,
        titulos: '',
        titulo: `Deuda acumulada ${empresa.nombre}`,
        subtitulo: formatearRangoFechas(desde, hasta),
        logoUri: this.obtenerLogoDataUri(),
      },
    );

    return this.renderPdf(html, true);
  }

  /**
   * Alto útil de una hoja letter landscape con márgenes de 10 mm, en px CSS.
   * 215,9 mm de alto − 20 mm de márgenes, a 96 dpi.
   */
  private static readonly ALTO_UTIL_PX = Math.floor(((215.9 - 20) / 25.4) * 96);

  private async renderPdf(html: string, unaHoja = false): Promise<Buffer> {
    const browser = await lanzarChrome();
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      const opciones: Parameters<typeof page.pdf>[0] = {
        printBackground: true,
        preferCSSPageSize: true,
      };
      if (unaHoja) {
        const alto = (await page.evaluate(
          () => document.documentElement.scrollHeight,
        )) as number;
        if (alto > ReporteEmpresaService.ALTO_UTIL_PX) {
          // Adaptativo: reduce letra e interlineado lo justo para una hoja.
          opciones.scale = Math.max(
            0.5,
            (ReporteEmpresaService.ALTO_UTIL_PX / alto) * 0.98,
          );
        }
      }
      const pdfUint8 = await page.pdf(opciones);
      return Buffer.from(pdfUint8);
    } finally {
      await browser.close();
    }
  }

  /** Mismo criterio de filtrado que GET /api/viajes. */
  private consultar(
    empresaId: number,
    vehiculoId?: number | null,
    desde?: string,
    hasta?: string,
  ): Promise<Viaje[]> {
    const conEmpresa = Number.isFinite(empresaId) && empresaId > 0;
    return this.viajeRepo.buscar(
      conEmpresa ? empresaId : null,
      vehiculoId ?? null,
      desde,
      hasta,
    );
  }

  private fechaCorta(fecha: Date): string {
    if (!fecha) return '—';
    const d = new Date(fecha);
    // LocalDate vive en UTC: usar getters UTC, igual que toIsoDate.
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getUTCFullYear()}`;
  }

  private vehiculo(v: Viaje): string {
    const veh = v.vehiculo;
    if (!veh) return '—';
    const partes = [veh.marca, veh.modelo].filter((x) => x && x.trim()).join(' ').trim();
    const placa = veh.placa?.trim();
    if (partes && placa) return `${partes} (${placa})`;
    return partes || placa || '—';
  }

  private chofer(v: Viaje): string {
    const c = v.chofer;
    if (!c) return '—';
    return [c.nombre, c.apellido].filter((x) => x && x.trim()).join(' ').trim() || '—';
  }

  private dinero(valor: number): string {
    return formatearDinero(valor);
  }

  private obtenerLogoDataUri(): string {
    const logoPath = join(process.cwd(), 'assets', 'logo.jpg');
    if (existsSync(logoPath)) {
      const buffer = readFileSync(logoPath);
      return `data:image/jpeg;base64,${buffer.toString('base64')}`;
    }
    return '';
  }
}
