"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ReporteEmpresaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReporteEmpresaService = void 0;
exports.htmlReporte = htmlReporte;
const common_1 = require("@nestjs/common");
const chromium_1 = require("../common/chromium");
const fs_1 = require("fs");
const path_1 = require("path");
const empresa_repository_1 = require("../repo/empresa.repository");
const titulo_viaje_repository_1 = require("../repo/titulo-viaje.repository");
const viaje_repository_1 = require("../repo/viaje.repository");
const vehiculo_repository_1 = require("../repo/vehiculo.repository");
const dates_1 = require("../common/dates");
const export_service_1 = require("./export.service");
const stock_gasoil_service_1 = require("./stock-gasoil.service");
const abono_repository_1 = require("../repo/abono.repository");
const servicio_repository_1 = require("../repo/servicio.repository");
const api_exception_1 = require("../web/api-exception");
const escapar = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const formatearDinero = (valor) => Number(valor || 0).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
function htmlReporte(params) {
    const { nombreEmpresa, direccionEmpresa, rangoFechas, columnas, filas, conMonto, cantidadViajes = filas.length, color, logoUri, cabeceraHtml = '', gasoilHtml = '', resumenTiposHtml = '', } = params;
    const ths = columnas
        .map((c, i) => `<th class="${i === columnas.length - 1 && conMonto ? 'num' : ''}">${c}</th>`)
        .join('');
    const cuerpo = filas.length
        ? filas
            .map((celdas, i) => `
            <tr class="${i % 2 ? 'par' : ''}">
              ${celdas.map((c, j) => `<td${j === celdas.length - 1 && conMonto ? ' class="num"' : ''}>${escapar(c)}</td>`).join('')}
            </tr>`)
            .join('')
        : `<tr><td colspan="${columnas.length}" class="vacio">Sin viajes en este intervalo.</td></tr>`;
    const pie = '';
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
let ReporteEmpresaService = class ReporteEmpresaService {
    static { ReporteEmpresaService_1 = this; }
    empresaRepo;
    viajeRepo;
    tituloRepo;
    vehiculoRepo;
    stockGasoil;
    abonoRepo;
    servicioRepo;
    constructor(empresaRepo, viajeRepo, tituloRepo, vehiculoRepo, stockGasoil, abonoRepo, servicioRepo) {
        this.empresaRepo = empresaRepo;
        this.viajeRepo = viajeRepo;
        this.tituloRepo = tituloRepo;
        this.vehiculoRepo = vehiculoRepo;
        this.stockGasoil = stockGasoil;
        this.abonoRepo = abonoRepo;
        this.servicioRepo = servicioRepo;
    }
    async generarPdf(params) {
        const { empresaId, vehiculoId = null, desde, hasta, direccion: direccionParam, conMonto = true, sinChofer = false, sinVehiculo = false, color, tituloViajeIds = null, soloPrivados = false } = params;
        const empresa = Number.isFinite(empresaId) && empresaId > 0
            ? await this.empresaRepo.findById(empresaId)
            : null;
        const idsTitulos = (tituloViajeIds ?? []).filter((id) => Number.isFinite(id) && id > 0);
        const titulos = idsTitulos.length
            ? (await Promise.all(idsTitulos.map((id) => this.tituloRepo.findById(id)))).filter((t) => t != null)
            : [];
        const nombresTitulos = titulos.map((t) => t.nombre);
        const nombreEmpresa = nombresTitulos.length
            ? nombresTitulos.join(' + ')
            : empresa?.nombre ?? 'TODAS LAS EMPRESAS';
        const direccionEmpresa = idsTitulos.length
            ? (empresa?.direccion?.trim() || direccionParam || '')
            : (empresa?.direccion?.trim() ||
                direccionParam ||
                'Zona Industrial Matanzas, Ciudad Guayana, Estado Bolívar');
        const rangoFechas = (0, dates_1.formatearRangoFechas)(desde, hasta);
        let vehiculosPrivados = [];
        let viajes;
        if (soloPrivados) {
            vehiculosPrivados = (await this.vehiculoRepo.vehiculosPrivados()).map((v) => v.id);
            viajes = (0, dates_1.ordenarPorFechaAscendente)(await this.viajeRepo.buscarPorVehiculos(vehiculosPrivados, empresaId, desde, hasta));
        }
        else {
            viajes = (0, dates_1.ordenarPorFechaAscendente)(idsTitulos.length
                ? await this.viajeRepo.buscarPorTitulos(idsTitulos, empresaId, vehiculoId, desde, hasta)
                : await this.consultar(empresaId, vehiculoId, desde, hasta));
        }
        const logoUri = this.obtenerLogoDataUri();
        const cabeceraHtml = `
        <div class="header-container">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <div class="titulo-reporte">REPORTE VIAJES ${soloPrivados ? 'PRIVADOS ' : ''}DESDE EL ${rangoFechas}</div>
          <div class="nombre-empresa">${escapar(nombreEmpresa)}</div>
          ${direccionEmpresa ? `<div class="direccion-empresa">${escapar(direccionEmpresa)}</div>` : ''}
        </div>`;
        let gasoilHtml = '';
        if (soloPrivados) {
            const resumenGasoil = await this.stockGasoil.resumenPorVehiculos(vehiculosPrivados, empresaId, desde, hasta);
            gasoilHtml = (0, export_service_1.htmlResumenGasoil)(resumenGasoil, cabeceraHtml, 'vehículos privados');
        }
        else if (idsTitulos.length) {
            const resumenGasoil = await this.stockGasoil.resumenPorTitulo(idsTitulos);
            gasoilHtml = (0, export_service_1.htmlResumenGasoil)(resumenGasoil, cabeceraHtml, nombresTitulos.join(' + '));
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
            if (conTitulo)
                celdas.push(v.tituloViaje?.nombre?.trim() || '—');
            if (conMonto)
                celdas.push(this.dinero(v.montoViaje ?? 0));
            return celdas;
        });
        let columnas = conMonto
            ? ['FECHA', 'VEHICULO', 'CHOFER', 'RECORRIDO', 'DESDE', 'HASTA', 'CARGA', 'MONTO ($)']
            : ['FECHA', 'VEHICULO', 'CHOFER', 'RECORRIDO', 'DESDE', 'HASTA', 'CARGA'];
        if (conTitulo)
            columnas.splice(7, 0, 'TÍTULO');
        if (sinChofer || sinVehiculo) {
            const fuera = new Set();
            if (sinChofer)
                fuera.add(2);
            if (sinVehiculo)
                fuera.add(1);
            columnas = columnas.filter((_, i) => !fuera.has(i));
            filas.forEach((celdas, i) => {
                filas[i] = celdas.filter((_, j) => !fuera.has(j));
            });
        }
        const porTipo = (0, export_service_1.resumirTipos)(viajes);
        const resumenTiposHtml = [
            (0, export_service_1.htmlResumenTipos)(porTipo, color ?? '#8c3b87', conMonto, cabeceraHtml),
            conMonto ? (0, export_service_1.htmlResumenTipos)(porTipo, color ?? '#8c3b87', true, cabeceraHtml, true) : '',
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
        return this.renderPdf(html);
    }
    async generarPdfSumatoria(params) {
        const { empresaId, desde, hasta, tituloViajeIds, desdeTitulos, hastaTitulos, titulo, color = '#26324a', } = params;
        const conEmpresa = Number.isFinite(empresaId) && empresaId > 0;
        const [empresa, normales, personalizados, titulos] = await Promise.all([
            conEmpresa ? this.empresaRepo.findById(empresaId) : Promise.resolve(null),
            this.consultar(conEmpresa ? empresaId : 0, null, desde, hasta),
            this.viajeRepo.buscarPorTitulos(tituloViajeIds, null, null, desdeTitulos, hastaTitulos),
            Promise.all(tituloViajeIds.map((id) => this.tituloRepo.findById(id))),
        ]);
        const nombres = titulos
            .filter((t) => t != null)
            .map((t) => t.nombre);
        const html = (0, export_service_1.htmlPaginaReporte)((0, export_service_1.htmlResumenTipos)((0, export_service_1.resumirTipos)([...normales, ...personalizados]), color, true), {
            normales: `VIAJES: ${empresa?.nombre ?? 'TODAS LAS EMPRESAS'} · ${(0, dates_1.formatearRangoFechas)(desde, hasta)}`,
            titulos: `TÍTULOS: ${nombres.join(' + ')} · ${(0, dates_1.formatearRangoFechas)(desdeTitulos, hastaTitulos)}`,
            titulo,
            color,
            logoUri: this.obtenerLogoDataUri(),
        });
        return this.renderPdf(html);
    }
    async generarPdfAbonos(empresaId, desde, hasta) {
        const [empresa, resumen, abonos, servicios] = await Promise.all([
            this.empresaRepo.findById(empresaId),
            this.viajeRepo.resumenDeuda(empresaId, desde, hasta),
            this.abonoRepo.buscar(empresaId, desde, hasta),
            this.servicioRepo.buscar(empresaId, desde, hasta),
        ]);
        if (!empresa)
            throw new api_exception_1.ApiException(404, 'Empresa no encontrada');
        const totalAbonos = (0, dates_1.round2)(abonos.reduce((s, a) => s + Number(a.montoUsd ?? 0), 0));
        const totalServicios = (0, dates_1.round2)(servicios.reduce((s, x) => s + Number(x.montoUsd ?? 0), 0));
        const saldo = (0, dates_1.round2)(resumen.totalUsd + totalServicios - totalAbonos);
        const html = (0, export_service_1.htmlPaginaReporte)((0, export_service_1.htmlTablaDeuda)({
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
        }), {
            normales: `${empresa.nombre} · ${(0, dates_1.formatearRangoFechas)(desde, hasta)}`,
            titulos: '',
            titulo: `Deuda acumulada ${empresa.nombre}`,
            subtitulo: (0, dates_1.formatearRangoFechas)(desde, hasta),
            logoUri: this.obtenerLogoDataUri(),
        });
        return this.renderPdf(html, true);
    }
    static ALTO_UTIL_PX = Math.floor(((215.9 - 20) / 25.4) * 96);
    async renderPdf(html, unaHoja = false) {
        const browser = await (0, chromium_1.lanzarChrome)();
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const opciones = {
                printBackground: true,
                preferCSSPageSize: true,
            };
            if (unaHoja) {
                const alto = (await page.evaluate(() => document.documentElement.scrollHeight));
                if (alto > ReporteEmpresaService_1.ALTO_UTIL_PX) {
                    opciones.scale = Math.max(0.5, (ReporteEmpresaService_1.ALTO_UTIL_PX / alto) * 0.98);
                }
            }
            const pdfUint8 = await page.pdf(opciones);
            return Buffer.from(pdfUint8);
        }
        finally {
            await browser.close();
        }
    }
    consultar(empresaId, vehiculoId, desde, hasta) {
        const conEmpresa = Number.isFinite(empresaId) && empresaId > 0;
        return this.viajeRepo.buscar(conEmpresa ? empresaId : null, vehiculoId ?? null, desde, hasta);
    }
    fechaCorta(fecha) {
        if (!fecha)
            return '—';
        const d = new Date(fecha);
        const dd = String(d.getUTCDate()).padStart(2, '0');
        const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
        return `${dd}/${mm}/${d.getUTCFullYear()}`;
    }
    vehiculo(v) {
        const veh = v.vehiculo;
        if (!veh)
            return '—';
        const partes = [veh.marca, veh.modelo].filter((x) => x && x.trim()).join(' ').trim();
        const placa = veh.placa?.trim();
        if (partes && placa)
            return `${partes} (${placa})`;
        return partes || placa || '—';
    }
    chofer(v) {
        const c = v.chofer;
        if (!c)
            return '—';
        return [c.nombre, c.apellido].filter((x) => x && x.trim()).join(' ').trim() || '—';
    }
    dinero(valor) {
        return formatearDinero(valor);
    }
    obtenerLogoDataUri() {
        const logoPath = (0, path_1.join)(process.cwd(), 'assets', 'logo.jpg');
        if ((0, fs_1.existsSync)(logoPath)) {
            const buffer = (0, fs_1.readFileSync)(logoPath);
            return `data:image/jpeg;base64,${buffer.toString('base64')}`;
        }
        return '';
    }
};
exports.ReporteEmpresaService = ReporteEmpresaService;
exports.ReporteEmpresaService = ReporteEmpresaService = ReporteEmpresaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [empresa_repository_1.EmpresaRepository,
        viaje_repository_1.ViajeRepository,
        titulo_viaje_repository_1.TituloViajeRepository,
        vehiculo_repository_1.VehiculoRepository,
        stock_gasoil_service_1.StockGasoilService,
        abono_repository_1.AbonoRepository,
        servicio_repository_1.ServicioRepository])
], ReporteEmpresaService);
//# sourceMappingURL=reporte-empresa.service.js.map