"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcularTotales = calcularTotales;
exports.htmlServiciosEspeciales = htmlServiciosEspeciales;
const dates_1 = require("../common/dates");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const num = (v) => Number(v || 0);
function calcularTotales(datos) {
    const totalBsGastos = (0, dates_1.round2)(num(datos.pagoChoferBs) + num(datos.gastoCombustibleBs) + num(datos.peajesBs));
    const tasa = num(datos.tasa);
    const totalUsdGastos = tasa > 0 ? (0, dates_1.round2)(totalBsGastos / tasa) : 0;
    return {
        totalBsGastos,
        totalUsdGastos,
        totalMenosGastos: (0, dates_1.round2)(num(datos.pagoContratadoUsd) - totalUsdGastos),
    };
}
const nombreVehiculo = (v) => {
    const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
    return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || '—';
};
const nombreChofer = (c) => `${c?.nombre ?? ''} ${c?.apellido ?? ''}`.trim() || '—';
function sumarFilas(filas) {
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
    for (const clave of Object.keys(suma)) {
        suma[clave] = (0, dates_1.round2)(suma[clave]);
    }
    return suma;
}
function htmlServiciosEspeciales(params) {
    const { titulo, rango, filas, tasa, color, logoUri } = params;
    const suma = sumarFilas(filas);
    const cuerpo = filas
        .map((f, i) => `
        <tr class="${i % 2 ? 'par' : ''}">
          <td>${(0, gastos_seccion_builder_1.escapar)((0, gastos_seccion_builder_1.fechaCorta)(f.fecha))}</td>
          <td>${(0, gastos_seccion_builder_1.escapar)(nombreVehiculo(f.vehiculo))}</td>
          <td>${(0, gastos_seccion_builder_1.escapar)(nombreChofer(f.chofer))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.tasa))}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(num(f.pagoContratadoUsd))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.pagoChoferBs))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.litros))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.gastoCombustibleBs))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.peajesBs))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(num(f.totalBsGastos))}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(num(f.totalUsdGastos))}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(num(f.pagoViajesUsd))}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(num(f.totalMenosGastos))}</td>
        </tr>`)
        .join('');
    const total = filas.length
        ? `
        <tr class="total">
          <td colspan="3">TOTAL</td>
          <td class="num"></td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoContratadoUsd)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoChoferBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(suma.litros)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(suma.gastoCombustibleBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(suma.peajesBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalBsGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalUsdGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoViajesUsd)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalMenosGastos)}</td>
        </tr>`
        : '';
    const vacio = filas.length
        ? ''
        : `<tr><td colspan="13" class="vacio">Sin servicios en este intervalo.</td></tr>`;
    const resumen = [
        ['SERVICIOS REALIZADOS', String(filas.length)],
        ['LITROS', (0, gastos_seccion_builder_1.formatearDinero)(suma.litros)],
        ['PAGO CONTRATADO $', `$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoContratadoUsd)}`],
        ['PAGO CHOFER Bs', `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoChoferBs)}`],
        ['GASTO COMBUSTIBLE Bs', `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(suma.gastoCombustibleBs)}`],
        ['PEAJES Bs', `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(suma.peajesBs)}`],
        ['TOTAL BS GASTOS', `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalBsGastos)}`],
        ['TOTAL $ GASTOS', `$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalUsdGastos)}`],
        ['PAGO VIAJES $', `$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.pagoViajesUsd)}`],
        ['TOTAL MENOS GASTOS $', `$ ${(0, gastos_seccion_builder_1.formatearDinero)(suma.totalMenosGastos)}`],
    ];
    const filasResumen = resumen
        .map(([etiqueta, valor], i) => `<tr class="${i % 2 ? 'par' : ''}"><td>${(0, gastos_seccion_builder_1.escapar)(etiqueta)}</td><td class="num">${(0, gastos_seccion_builder_1.escapar)(valor)}</td></tr>`)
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
          <h1>${(0, gastos_seccion_builder_1.escapar)(titulo)}</h1>
          <p class="rango">${(0, gastos_seccion_builder_1.escapar)(rango)}</p>
        </div>

        <div class="resumen">
          <span class="dato"><span class="k">PERIODO</span>${(0, gastos_seccion_builder_1.escapar)(rango)}</span>
          <span class="dato"><span class="k">REGISTROS</span>${filas.length}</span>
          <span class="dato"><span class="k">TASA</span>${(0, gastos_seccion_builder_1.formatearDinero)(tasa)}</span>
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
            <h1>${(0, gastos_seccion_builder_1.escapar)(titulo)} · Resumen</h1>
            <p class="rango">${(0, gastos_seccion_builder_1.escapar)(rango)}</p>
          </div>
          <div class="resumen">
            <span class="dato"><span class="k">SERVICIOS</span>${filas.length}</span>
            <span class="dato"><span class="k">TASA</span>${(0, gastos_seccion_builder_1.formatearDinero)(tasa)}</span>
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
//# sourceMappingURL=servicios-especiales.builder.js.map