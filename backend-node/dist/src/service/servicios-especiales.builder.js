"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcularTotales = calcularTotales;
exports.agruparPorVehiculo = agruparPorVehiculo;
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
function agruparPorVehiculo(filas) {
    const grupos = new Map();
    for (const f of filas) {
        const clave = nombreVehiculo(f.vehiculo);
        const grupo = grupos.get(clave) ?? {
            vehiculo: clave,
            pagoContratadoUsd: 0,
            pagoChoferBs: 0,
            litros: 0,
            gastoCombustibleBs: 0,
            peajesBs: 0,
            totalBsGastos: 0,
            totalUsdGastos: 0,
            pagoViajesUsd: 0,
            totalMenosGastos: 0,
            gastosUsd: 0,
        };
        const totalBsFila = num(f.totalBsGastos);
        const tasaFila = num(f.tasa);
        grupo.pagoContratadoUsd += num(f.pagoContratadoUsd);
        grupo.pagoChoferBs += num(f.pagoChoferBs);
        grupo.litros += num(f.litros);
        grupo.gastoCombustibleBs += num(f.gastoCombustibleBs);
        grupo.peajesBs += num(f.peajesBs);
        grupo.totalBsGastos += totalBsFila;
        grupo.gastosUsd += tasaFila > 0 ? totalBsFila / tasaFila : 0;
        grupo.pagoViajesUsd += num(f.pagoViajesUsd);
        grupos.set(clave, grupo);
    }
    return [...grupos.values()]
        .map(({ gastosUsd, ...g }) => {
        const totalUsdGastos = (0, dates_1.round2)(g.pagoContratadoUsd + gastosUsd);
        return {
            vehiculo: g.vehiculo,
            pagoContratadoUsd: (0, dates_1.round2)(g.pagoContratadoUsd),
            pagoChoferBs: (0, dates_1.round2)(g.pagoChoferBs),
            litros: (0, dates_1.round2)(g.litros),
            gastoCombustibleBs: (0, dates_1.round2)(g.gastoCombustibleBs),
            peajesBs: (0, dates_1.round2)(g.peajesBs),
            totalBsGastos: (0, dates_1.round2)(g.totalBsGastos),
            totalUsdGastos,
            pagoViajesUsd: (0, dates_1.round2)(g.pagoViajesUsd),
            totalMenosGastos: (0, dates_1.round2)(g.pagoViajesUsd - totalUsdGastos),
        };
    })
        .sort((a, b) => a.vehiculo.localeCompare(b.vehiculo));
}
function htmlServiciosEspeciales(params) {
    const { titulo, rango, filas, color, logoUri } = params;
    const grupos = agruparPorVehiculo(filas);
    const cuerpo = grupos
        .map((g, i) => `
        <tr class="${i % 2 ? 'par' : ''}">
          <td>${(0, gastos_seccion_builder_1.escapar)(g.vehiculo)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(g.pagoContratadoUsd)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(g.pagoChoferBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(g.litros)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(g.gastoCombustibleBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(g.peajesBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(g.totalBsGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(g.totalUsdGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(g.pagoViajesUsd)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(g.totalMenosGastos)}</td>
        </tr>`)
        .join('');
    const vacio = grupos.length
        ? ''
        : `<tr><td colspan="10" class="vacio">Sin servicios en este intervalo.</td></tr>`;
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
          .logo { max-width: 200px; height: auto; margin-bottom: 0; }
          .slogan {
            font-size: 10px;
            color: #111827;
            font-weight: 500;
            margin-bottom: 7px;
          }
          h1 {
            font-size: 15px;
            font-weight: 800;
            color: ${color ?? '#26324a'};
            letter-spacing: 0.5px;
            margin: 0 0 4px;
            text-transform: uppercase;
          }
          .rango { font-size: 16px; line-height: 1.2; color: #4b5563; margin: 0; }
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
          td.vacio { text-align: center; color: #6b7280; font-style: italic; padding: 14px; }
        </style>
      </head>
      <body>
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <h1>${(0, gastos_seccion_builder_1.escapar)(titulo)}</h1>
          <p class="rango">${(0, gastos_seccion_builder_1.escapar)(rango)}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>VEHÍCULO</th>
              <th class="num">PAGO CONTRATADO $</th>
              <th class="num">PAGO CHOFER NUESTRO Bs</th>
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
          </tbody>
        </table>
      </body>
      </html>
    `;
}
//# sourceMappingURL=servicios-especiales.builder.js.map