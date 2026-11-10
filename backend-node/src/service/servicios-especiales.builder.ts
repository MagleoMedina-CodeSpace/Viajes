import { round2 } from '../common/dates';
import { escapar, fechaCorta, formatearDinero } from './gastos-seccion.builder';

/** Fila del PDF (servicio serializado). */
export interface ServicioEspecialFila {
  fecha?: string; // YYYY-MM-DD
  vehiculo?: { marca?: string; modelo?: string; placa?: string };
  chofer?: { nombre?: string; apellido?: string };
  tasa?: number;
  pagoContratadoUsd?: number;
  pagoChoferBs?: number;
  litros?: number;
  gastoCombustibleBs?: number;
  peajesBs?: number;
  pagoViajesUsd?: number;
  totalBsGastos?: number;
  totalUsdGastos?: number;
  totalMenosGastos?: number;
}

const num = (v: number | undefined): number => Number(v || 0);

export interface TotalesServicio {
  totalBsGastos: number;
  totalUsdGastos: number;
  totalMenosGastos: number;
}

/**
 * Totales del servicio (misma regla que el backend al guardar):
 * Bs gastos = pago chofer + combustible + peajes; $ gastos = Bs / tasa;
 * total menos gastos = pago contratado $ - $ gastos. Tasa 0 -> $ gastos 0.
 */
export function calcularTotales(datos: {
  pagoContratadoUsd?: number;
  pagoChoferBs?: number;
  gastoCombustibleBs?: number;
  peajesBs?: number;
  tasa?: number;
}): TotalesServicio {
  const totalBsGastos = round2(
    num(datos.pagoChoferBs) + num(datos.gastoCombustibleBs) + num(datos.peajesBs),
  );
  const tasa = num(datos.tasa);
  const totalUsdGastos = tasa > 0 ? round2(totalBsGastos / tasa) : 0;
  return {
    totalBsGastos,
    totalUsdGastos,
    totalMenosGastos: round2(num(datos.pagoContratadoUsd) - totalUsdGastos),
  };
}

export interface ServiciosEspecialesHtmlParams {
  /** Título del catálogo: cabecera del documento. */
  titulo: string;
  rango: string;
  filas: ServicioEspecialFila[];
  /** Última tasa registrada (chip informativo; cada fila trae la suya). */
  tasa: number;
  color?: string;
  logoUri?: string;
}

const nombreVehiculo = (v?: ServicioEspecialFila['vehiculo']): string => {
  const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
  return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || '—';
};

const nombreChofer = (c?: ServicioEspecialFila['chofer']): string =>
  `${c?.nombre ?? ''} ${c?.apellido ?? ''}`.trim() || '—';

/** Sumas de la fila TOTAL y de la hoja resumen. */
function sumarFilas(filas: ServicioEspecialFila[]) {
  const suma = {
    pagoContratadoUsd: 0,
    pagoChoferBs: 0,
    litros: 0,
    gastoCombustibleBs: 0,
    peajesBs: 0,
    pagoViajesUsd: 0,
    totalBsGastos: 0,
    totalUsdGastos: 0,
    totalMenosGastos: 0,
  };
  for (const f of filas) {
    suma.pagoContratadoUsd += num(f.pagoContratadoUsd);
    suma.pagoChoferBs += num(f.pagoChoferBs);
    suma.litros += num(f.litros);
    suma.gastoCombustibleBs += num(f.gastoCombustibleBs);
    suma.peajesBs += num(f.peajesBs);
    suma.pagoViajesUsd += num(f.pagoViajesUsd);
    suma.totalBsGastos += num(f.totalBsGastos);
    suma.totalUsdGastos += num(f.totalUsdGastos);
    suma.totalMenosGastos += num(f.totalMenosGastos);
  }
  for (const clave of Object.keys(suma) as (keyof typeof suma)[]) {
    suma[clave] = round2(suma[clave]);
  }
  return suma;
}

/**
 * PDF de servicios especiales: el título es el H1, mismas cabeceras visuales
 * que los demás PDF (logo, chips PERIODO/REGISTROS/TASA) y, en otra hoja,
 * el cuadro resumen con el total de servicios y la suma de cada columna.
 */
export function htmlServiciosEspeciales(params: ServiciosEspecialesHtmlParams): string {
  const { titulo, rango, filas, tasa, color, logoUri } = params;
  const suma = sumarFilas(filas);

  const cuerpo = filas
    .map(
      (f, i) => `
        <tr class="${i % 2 ? 'par' : ''}">
          <td>${escapar(fechaCorta(f.fecha))}</td>
          <td>${escapar(nombreVehiculo(f.vehiculo))}</td>
          <td>${escapar(nombreChofer(f.chofer))}</td>
          <td class="num">${formatearDinero(num(f.tasa))}</td>
          <td class="num">$ ${formatearDinero(num(f.pagoContratadoUsd))}</td>
          <td class="num">${formatearDinero(num(f.pagoChoferBs))}</td>
          <td class="num">${formatearDinero(num(f.litros))}</td>
          <td class="num">${formatearDinero(num(f.gastoCombustibleBs))}</td>
          <td class="num">${formatearDinero(num(f.peajesBs))}</td>
          <td class="num">${formatearDinero(num(f.totalBsGastos))}</td>
          <td class="num">$ ${formatearDinero(num(f.totalUsdGastos))}</td>
          <td class="num">$ ${formatearDinero(num(f.pagoViajesUsd))}</td>
          <td class="num">$ ${formatearDinero(num(f.totalMenosGastos))}</td>
        </tr>`,
    )
    .join('');

  const total = filas.length
    ? `
        <tr class="total">
          <td colspan="3">TOTAL</td>
          <td class="num"></td>
          <td class="num">$ ${formatearDinero(suma.pagoContratadoUsd)}</td>
          <td class="num">${formatearDinero(suma.pagoChoferBs)}</td>
          <td class="num">${formatearDinero(suma.litros)}</td>
          <td class="num">${formatearDinero(suma.gastoCombustibleBs)}</td>
          <td class="num">${formatearDinero(suma.peajesBs)}</td>
          <td class="num">${formatearDinero(suma.totalBsGastos)}</td>
          <td class="num">$ ${formatearDinero(suma.totalUsdGastos)}</td>
          <td class="num">$ ${formatearDinero(suma.pagoViajesUsd)}</td>
          <td class="num">$ ${formatearDinero(suma.totalMenosGastos)}</td>
        </tr>`
    : '';

  const vacio = filas.length
    ? ''
    : `<tr><td colspan="13" class="vacio">Sin servicios en este intervalo.</td></tr>`;

  // Hoja resumen: una fila por cabecera numérica.
  const resumen: Array<[string, string]> = [
    ['SERVICIOS REALIZADOS', String(filas.length)],
    ['LITROS', formatearDinero(suma.litros)],
    ['PAGO CONTRATADO $', `$ ${formatearDinero(suma.pagoContratadoUsd)}`],
    ['PAGO CHOFER Bs', `Bs ${formatearDinero(suma.pagoChoferBs)}`],
    ['GASTO COMBUSTIBLE Bs', `Bs ${formatearDinero(suma.gastoCombustibleBs)}`],
    ['PEAJES Bs', `Bs ${formatearDinero(suma.peajesBs)}`],
    ['TOTAL BS GASTOS', `Bs ${formatearDinero(suma.totalBsGastos)}`],
    ['TOTAL $ GASTOS', `$ ${formatearDinero(suma.totalUsdGastos)}`],
    ['PAGO VIAJES $', `$ ${formatearDinero(suma.pagoViajesUsd)}`],
    ['TOTAL MENOS GASTOS $', `$ ${formatearDinero(suma.totalMenosGastos)}`],
  ];
  const filasResumen = resumen
    .map(
      ([etiqueta, valor], i) =>
        `<tr class="${i % 2 ? 'par' : ''}"><td>${escapar(etiqueta)}</td><td class="num">${escapar(
          valor,
        )}</td></tr>`,
    )
    .join('');

  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter landscape; margin: 12mm 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .cab { text-align: center; margin-bottom: 10px; }
          .logo { max-width: 200px; height: auto; margin-bottom: 6px; }
          h1 {
            font-size: 15px;
            font-weight: 800;
            color: ${color ?? '#26324a'};
            letter-spacing: 0.5px;
            margin: 0 0 4px;
            text-transform: uppercase;
          }
          .rango { font-size: 16px; line-height: 1.2; color: #4b5563; margin: 0; }
          .resumen { margin: 8px 0 10px; text-align: center; }
          .dato {
            display: inline-block;
            border: 1px solid #2f6fed;
            background: #eef3fb;
            color: #26324a;
            font-size: 11px;
            font-weight: bold;
            padding: 3px 8px;
            margin: 0 3px;
          }
          .dato .k { color: #2f6fed; font-size: 9px; margin-right: 5px; }
          table {
            width: 100%;
            border-collapse: collapse;
            table-layout: auto;
            margin-bottom: 4px;
          }
          th, td {
            border: 1px solid #c9d2e0;
            padding: 4px 5px;
            font-size: 8pt;
            overflow-wrap: break-word;
          }
          th {
            background-color: #26324a;
            color: #ffffff;
            font-weight: bold;
            text-align: left;
            text-transform: uppercase;
          }
          th.num, td.num { text-align: right; white-space: nowrap; }
          thead { display: table-header-group; }
          tbody tr { page-break-inside: avoid; }
          tbody tr.par td { background-color: #f4f6fa; }
          tr.total td {
            background-color: #26324a;
            color: #ffffff;
            font-weight: bold;
          }
          td.vacio { text-align: center; color: #6b7280; font-style: italic; padding: 14px; }
          .hoja-resumen { page-break-before: always; }
          .hoja-resumen table { width: 60%; margin: 0 auto; }
          .hoja-resumen th, .hoja-resumen td { font-size: 11pt; padding: 6px 8px; }
          .hoja-resumen .dato { font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <h1>${escapar(titulo)}</h1>
          <p class="rango">${escapar(rango)}</p>
        </div>

        <div class="resumen">
          <span class="dato"><span class="k">PERIODO</span>${escapar(rango)}</span>
          <span class="dato"><span class="k">REGISTROS</span>${filas.length}</span>
          <span class="dato"><span class="k">TASA</span>${formatearDinero(tasa)}</span>
        </div>

        <table>
          <thead>
            <tr>
              <th>FECHA</th>
              <th>VEHÍCULO</th>
              <th>CHOFER</th>
              <th class="num">TASA</th>
              <th class="num">PAGO CONTRATADO $</th>
              <th class="num">PAGO CHOFER Bs</th>
              <th class="num">LITROS</th>
              <th class="num">GASTO COMBUSTIBLE Bs</th>
              <th class="num">PEAJES Bs</th>
              <th class="num">TOTAL BS GASTOS</th>
              <th class="num">TOTAL $ GASTOS</th>
              <th class="num">PAGO VIAJES $</th>
              <th class="num">TOTAL MENOS GASTOS $</th>
            </tr>
          </thead>
          <tbody>
            ${cuerpo}
            ${vacio}
            ${total}
          </tbody>
        </table>

        <div class="hoja-resumen">
          <div class="cab">
            ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
            <h1>${escapar(titulo)} · Resumen</h1>
            <p class="rango">${escapar(rango)}</p>
          </div>
          <div class="resumen">
            <span class="dato"><span class="k">SERVICIOS</span>${filas.length}</span>
            <span class="dato"><span class="k">TASA</span>${formatearDinero(tasa)}</span>
          </div>
          <table>
            <thead>
              <tr><th>CONCEPTO</th><th class="num">TOTAL</th></tr>
            </thead>
            <tbody>${filasResumen}</tbody>
          </table>
        </div>
      </body>
      </html>
    `;
}
