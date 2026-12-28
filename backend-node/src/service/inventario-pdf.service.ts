import { Injectable } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { lanzarChrome } from '../common/chromium';
import { Inventario } from '../domain/inventario.entity';
import { InventarioRepository } from '../repo/inventario.repository';
import { escapar, fechaCorta, formatearDinero } from './gastos-seccion.builder';
import { toIsoDate } from '../common/dates';
import { ApiException } from '../web/api-exception';

/** Date -> "dd/mm/aaaa"; sin fecha -> «—». */
const fecha = (valor?: Date | null): string => (valor ? fechaCorta(toIsoDate(valor)) : '—');

const nombreVehiculo = (i: Inventario): string => {
  const v = i.vehiculo;
  const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
  return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || 'Vehículo';
};

const siNo = (valor: boolean | undefined): string => (valor ? 'Sí' : 'No');

/** Casillas para llenar a mano (la plantilla impresa). */
const CASILLAS = '<span class="box"></span> Sí &nbsp;&nbsp; <span class="box"></span> No';

/**
 * Hoja de inventario del vehículo: cabecera, especificaciones, estados,
 * seguridad, mantenimiento, campos adicionales y observaciones generales.
 * Con `plantilla = true` se imprime en blanco, para llenar a mano.
 */
export function htmlInventario(
  inventario: Inventario,
  logoUri = '',
  plantilla = false,
): string {
  const i = inventario;
  const par = (indice: number) => (indice % 2 ? ' class="par"' : '');
  const obs = (valor: string | null | undefined) =>
    plantilla ? '' : escapar(valor?.trim() || '—');
  const dato = (valor: string | null | undefined) =>
    plantilla ? '________________' : escapar(valor || '—');

  const estados = (
    [
      ['Cauchos', i.cauchosPct, i.cauchosObs],
      ['Batería', i.bateriaPct, i.bateriaObs],
      ['Luces', i.lucesPct, i.lucesObs],
      ['Aire acondicionado', i.airePct, i.aireObs],
    ] as [string, number | undefined, string | null | undefined][]
  )
    .map(
      ([nombre, pct, observacion], indice) =>
        `<tr${par(indice)}><td>${escapar(nombre)}</td>` +
        `<td class="num">${plantilla ? '' : `${Number(pct ?? 0)} %`}</td>` +
        `<td>${obs(observacion)}</td></tr>`,
    )
    .join('');

  const seguridad = (
    [
      ['Posee gato', i.gato, i.gatoObs],
      ['Posee triángulo de seguridad', i.triangulo, i.trianguloObs],
      ['Papeles al día', i.papeles, i.papelesObs],
      ['Posee lona', i.lona, i.lonaObs],
      ['Posee extintor', i.extintor, i.extintorObs],
      ['Retrovisor', i.retrovisor, i.retrovisorObs],
      ['Caja de herramientas', i.cajaHerramientas, i.cajaHerramientasObs],
      ['Luces direccionales', i.lucesDireccionales, i.lucesDireccionalesObs],
      ['Faros', i.faros, i.farosObs],
      ['Luces traseras', i.lucesTraseras, i.lucesTraserasObs],
    ] as [string, boolean | undefined, string | null | undefined][]
  )
    .map(
      ([nombre, valor, observacion], indice) =>
        `<tr${par(indice)}><td>${escapar(nombre)}</td>` +
        `<td${plantilla ? '' : ' class="num"'}>${plantilla ? CASILLAS : siNo(valor)}</td>` +
        `<td>${obs(observacion)}</td></tr>`,
    )
    .join('');

  const itemsMantenimiento = (
    [
      ['Cinta de amarre', i.cintaAmarre, i.cintaAmarreObs],
      ['Caucho de repuesto', i.cauchoRepuesto, i.cauchoRepuestoObs],
      ['Palanca de rueda', i.palancaRueda, i.palancaRuedaObs],
      ['Luces laterales', i.lucesLaterales, i.lucesLateralesObs],
      ['Reproductor', i.reproductor, i.reproductorObs],
      ['Luces internas', i.lucesInternas, i.lucesInternasObs],
      ['Manillas', i.manillas, i.manillasObs],
      ['Elevavidrios', i.elevavidrios, i.elevavidriosObs],
      ['Trampa de agua', i.trampaAgua, i.trampaAguaObs],
    ] as [string, boolean | undefined, string | null | undefined][]
  ).map(
    ([nombre, valor, observacion]) =>
      [nombre, plantilla ? CASILLAS : siNo(valor), observacion ?? ''] as [
        string,
        string,
        string,
      ],
  );

  const mantenimiento = (
    [
      [
        'Kilometraje',
        plantilla ? '' : i.kilometraje == null ? '—' : formatearDinero(i.kilometraje),
        '',
      ],
      ['Último cambio de aceite', plantilla ? '' : fecha(i.aceiteFecha), i.aceiteObs ?? ''],
      ['Último cambio de filtro', plantilla ? '' : fecha(i.filtroFecha), i.filtroObs ?? ''],
      ...itemsMantenimiento,
    ] as [string, string, string][]
  )
    .map(
      ([nombre, valor, observacion], indice) =>
        `<tr${par(indice)}><td>${escapar(nombre)}</td>` +
        `<td${plantilla ? '' : ' class="num"'}>${valor}</td>` +
        `<td>${obs(observacion)}</td></tr>`,
    )
    .join('');

  const campos = (i.campos ?? [])
    .slice()
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.id - b.id)
    .map(
      (c, indice) =>
        `<tr${par(indice)}><td>${escapar(c.titulo ?? '')}</td>` +
        `<td>${obs(c.descripcion)}</td></tr>`,
    )
    .join('');

  // La plantilla imprime filas en blanco; el PDF de datos omite secciones vacías.
  const filasCampos = plantilla
    ? [0, 1, 2].map((indice) => `<tr${par(indice)}><td>&nbsp;</td><td>&nbsp;</td></tr>`).join('')
    : campos;
  const seccionCampos = filasCampos
    ? `
        <h2>Campos adicionales</h2>
        <table>
          <thead>
            <tr><th>Título</th><th>Descripción</th></tr>
          </thead>
          <tbody>${filasCampos}</tbody>
        </table>`
    : '';

  const seccionObservaciones =
    plantilla || i.observaciones?.trim()
      ? `
        <h2>Observaciones generales</h2>
        <div class="observaciones">${
          plantilla ? '&nbsp;' : escapar(i.observaciones!.trim())
        }</div>`
      : '';

  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter portrait; margin: 12mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          body.plantilla td { height: 22px; }
          .cab { text-align: center; margin-bottom: 12px; }
          .logo { max-width: 200px; height: auto; margin-bottom: 2px; }
          .slogan { font-size: 10px; color: #111827; font-weight: 500; margin-bottom: 6px; }
          h1 {
            font-size: 15px; font-weight: 800; color: #26324a;
            letter-spacing: 0.5px; margin: 0 0 4px; text-transform: uppercase;
          }
          .rango { font-size: 12px; color: #4b5563; margin: 0; }
          h2 {
            font-size: 11px; font-weight: 800; color: #26324a;
            letter-spacing: 0.4px; margin: 14px 0 4px; text-transform: uppercase;
            border-bottom: 1px solid #c9d2e0; padding-bottom: 2px;
          }
          .ficha {
            display: flex; flex-wrap: wrap; gap: 4px 18px;
            font-size: 10px; margin-top: 6px;
          }
          table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
          th, td {
            border: 1px solid #c9d2e0;
            padding: 4px 6px;
            font-size: 10px;
            overflow-wrap: anywhere;
            text-align: left;
          }
          th {
            background: #26324a; color: #ffffff; font-size: 9px;
            text-transform: uppercase;
          }
          th.num, td.num { text-align: right; white-space: nowrap; }
          tbody tr.par td { background: #f4f6fa; }
          .vacio { color: #6b7280; font-style: italic; text-align: center; padding: 10px; }
          .observaciones {
            font-size: 10px; white-space: pre-wrap;
            border: 1px solid #c9d2e0; padding: 6px 8px; min-height: 34px;
          }
          .box {
            display: inline-block; width: 10px; height: 10px;
            border: 1px solid #1f2937; margin-right: 3px; vertical-align: -1px;
          }
        </style>
      </head>
      <body class="${plantilla ? 'plantilla' : ''}">
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <h1>Inventario de vehículo</h1>
          <p class="rango">
            ${
              plantilla
                ? 'Vehículo: ____________________________ · Fecha: ____/____/______'
                : `${escapar(nombreVehiculo(i))} · ${fecha(i.fecha)}`
            }
          </p>
        </div>

        <div class="ficha">
          <span><strong>Marca:</strong> ${dato(i.vehiculo?.marca)}</span>
          <span><strong>Modelo:</strong> ${dato(i.vehiculo?.modelo)}</span>
          <span><strong>Placa:</strong> ${dato(i.vehiculo?.placa)}</span>
          <span><strong>Tipo:</strong> ${dato(i.vehiculo?.tipo)}</span>
          <span><strong>Privado:</strong> ${plantilla ? '______' : siNo(i.vehiculo?.privado)}</span>
        </div>

        <h2>Estados</h2>
        <table>
          <thead>
            <tr><th>Concepto</th><th class="num">Estado</th><th>Observación</th></tr>
          </thead>
          <tbody>${estados}</tbody>
        </table>

        <h2>Seguridad y equipamiento</h2>
        <table>
          <thead>
            <tr><th>Concepto</th><th class="num">¿Posee?</th><th>Observación</th></tr>
          </thead>
          <tbody>${seguridad}</tbody>
        </table>

        <h2>Mantenimiento</h2>
        <table>
          <thead>
            <tr><th>Concepto</th><th class="num">Valor</th><th>Observación</th></tr>
          </thead>
          <tbody>${mantenimiento}</tbody>
        </table>

        ${seccionCampos}
        ${seccionObservaciones}
      </body>
      </html>
    `;
}

@Injectable()
export class InventarioPdfService {
  constructor(private readonly repo: InventarioRepository) {}

  async crearPdf(id: number): Promise<Buffer> {
    const inventario = await this.repo.findById(id);
    if (!inventario) throw new ApiException(404, 'Inventario no encontrado');
    return this.renderHtml(htmlInventario(inventario, this.logoDataUri()));
  }

  /** Plantilla en blanco para imprimir y llenar a mano. */
  crearPdfPlantilla(): Promise<Buffer> {
    return this.renderHtml(htmlInventario(new Inventario(), this.logoDataUri(), true));
  }

  private async renderHtml(html: string): Promise<Buffer> {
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
