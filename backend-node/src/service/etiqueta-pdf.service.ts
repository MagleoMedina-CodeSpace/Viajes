import { Injectable } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { lanzarChrome } from '../common/chromium';
import { EtiquetaMantenimiento } from '../domain/etiqueta-mantenimiento.entity';
import { EtiquetaMantenimientoRepository } from '../repo/etiqueta-mantenimiento.repository';
import { escapar, fechaCorta } from './gastos-seccion.builder';
import { toIsoDate } from '../common/dates';
import { ApiException } from '../web/api-exception';

const fecha = (valor?: Date | null): string => (valor ? fechaCorta(toIsoDate(valor)) : '—');
const texto = (valor?: string | null): string => escapar(valor?.trim() || '—');
/** Kilometraje sin decimales: "145.320". */
const km = (valor?: number): string =>
  Number(valor || 0).toLocaleString('de-DE', { maximumFractionDigits: 0 });

/** Km de un filtro: "145.320 km"; un texto viejo se muestra tal cual. */
const conKm = (valor?: number | string | null): string => {
  if (valor == null || String(valor).trim() === '') return '—';
  const numero = Number(valor);
  if (Number.isFinite(numero)) return `${km(numero)} km`;
  return escapar(String(valor));
};

const vehiculoTexto = (e: EtiquetaMantenimiento): string => {
  const v = e.vehiculo;
  const base = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
  return `${base || 'Vehículo'}${v?.placa ? ` · ${v.placa}` : ''}`;
};

/** Estilos compartidos por la etiqueta individual y la hoja de recorte. */
const ESTILOS_ETIQUETA = `
  .et {
    width: 100mm; height: 70mm; padding: 5mm;
    display: flex; flex-direction: column;
    border: 1.2mm solid #26324a;
    background: #ffffff;
  }
  .logo { max-width: 42mm; max-height: 13mm; object-fit: contain; }
  .et span {
    display: block; font-size: 6.5pt; letter-spacing: 0.4px;
    text-transform: uppercase; color: #6b7280;
  }
  .et b { display: block; font-size: 9.5pt; color: #111827; overflow-wrap: anywhere; }
  .cab1 { text-align: center; }
  .veh1 {
    margin-top: 1.5mm; font-size: 10pt; font-weight: 800;
    color: #26324a; text-transform: uppercase; letter-spacing: 0.5px;
  }
  .barra1 { height: 1.4mm; background: #26324a; margin: 2mm 0; }
  .grid1 { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 2mm; }
  .grid1 > div { border-left: 1mm solid #26324a; padding-left: 2mm; }
  .grid1 .prox1 b { color: #8c3b87; font-size: 11pt; }
  .pie1 {
    margin-top: auto; display: grid; grid-template-columns: 1fr 2fr; gap: 2mm;
    border-top: 0.3mm solid #c9d2e0; padding-top: 1.5mm;
  }
  .pie1 b { font-size: 8pt; }
`;

/** Interior de la pegatina clásica (sin documento HTML). */
export function contenidoEtiqueta(
  etiqueta: EtiquetaMantenimiento,
  logoUri = '',
): string {
  const logo = logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : '';
  return `
        <div class="et">
          <div class="cab1">
            ${logo}
            <div class="veh1">${escapar(vehiculoTexto(etiqueta))}</div>
          </div>
          <div class="barra1"></div>
          <div class="grid1">
            <div><span>Fecha</span><b>${fecha(etiqueta.fecha)}</b></div>
            <div><span>Km actual</span><b>${km(etiqueta.kilometraje)}</b></div>
            <div class="prox1">
              <span>Próximo cambio</span>
              <b>${km(etiqueta.proximoKm)} km</b>
            </div>
          </div>
          <div class="pie1">
            <div><span>Aceite</span><b>${texto(etiqueta.aceiteMarca)}</b></div>
            <div>
              <span>Filtros</span>
              <b>
                Aceite ${conKm(etiqueta.filtroAceite)} ·
                Aire ${conKm(etiqueta.filtroAire)} ·
                Gasoil ${conKm(etiqueta.filtroGasoil)}
              </b>
            </div>
          </div>
        </div>`;
}

/** Pegatina individual (100 × 70 mm). */
export function htmlEtiqueta(etiqueta: EtiquetaMantenimiento, logoUri = ''): string {
  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: 100mm 70mm; margin: 0; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 100mm; height: 70mm;
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            -webkit-print-color-adjust: exact;
          }
          ${ESTILOS_ETIQUETA}
        </style>
      </head>
      <body>${contenidoEtiqueta(etiqueta, logoUri)}</body>
      </html>
    `;
}

/**
 * Hoja de recorte: carta horizontal, 4 pegatinas por hoja (2 × 2) con borde
 * punteado alrededor de cada una como guía de tijera.
 */
export function htmlHojaEtiquetas(
  etiquetas: EtiquetaMantenimiento[],
  logoUri = '',
): string {
  const POR_HOJA = 4;
  const paginas: string[] = [];
  for (let i = 0; i < etiquetas.length; i += POR_HOJA) {
    const grupo = etiquetas.slice(i, i + POR_HOJA);
    const cortes = grupo
      .map((e) => `<div class="corte">${contenidoEtiqueta(e, logoUri)}</div>`)
      .join('');
    paginas.push(`<div class="pagina">${cortes}</div>`);
  }

  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter landscape; margin: 8mm; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            -webkit-print-color-adjust: exact;
          }
          ${ESTILOS_ETIQUETA}
          .pagina {
            display: grid;
            grid-template-columns: 104mm 104mm;
            grid-auto-rows: 74mm;
            gap: 4mm;
            page-break-after: always;
            break-after: page;
          }
          .pagina:last-child { page-break-after: auto; break-after: auto; }
          /* Guía de corte: marco punteado con 2 mm de aire sobre la pegatina. */
          .corte {
            width: 104mm; height: 74mm; padding: 2mm;
            border: 0.3mm dashed #6b7280;
            page-break-inside: avoid;
            break-inside: avoid;
          }
        </style>
      </head>
      <body>${paginas.join('')}</body>
      </html>
    `;
}

@Injectable()
export class EtiquetaPdfService {
  constructor(private readonly repo: EtiquetaMantenimientoRepository) {}

  async crearPdf(id: number): Promise<Buffer> {
    const etiqueta = await this.repo.findById(id);
    if (!etiqueta) throw new ApiException(404, 'Etiqueta no encontrada');
    return this.render(htmlEtiqueta(etiqueta, this.logoDataUri()));
  }

  /** Todas las etiquetas en hojas carta con guías de corte. */
  async crearPdfTodas(): Promise<Buffer> {
    const etiquetas = await this.repo.buscar();
    if (!etiquetas.length) {
      throw new ApiException(400, 'No hay etiquetas para imprimir');
    }
    return this.render(htmlHojaEtiquetas(etiquetas, this.logoDataUri()));
  }

  private async render(html: string): Promise<Buffer> {
    const browser = await lanzarChrome();
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      const pdfUint8 = await page.pdf({ printBackground: true, preferCSSPageSize: true });
      return Buffer.from(pdfUint8);
    } finally {
      await browser.close();
    }
  }

  private logoDataUri(): string {
    const logoPath = join(process.cwd(), 'assets', 'logo.jpg');
    if (existsSync(logoPath)) {
      return `data:image/jpeg;base64,${readFileSync(logoPath).toString('base64')}`;
    }
    return '';
  }
}
