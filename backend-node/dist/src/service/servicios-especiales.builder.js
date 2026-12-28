"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcularTotales = calcularTotales;
exports.agruparPorVehiculo = agruparPorVehiculo;
exports.htmlServiciosEspeciales = htmlServiciosEspeciales;
const dates_1 = require("../common/dates");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const num = (v) => Number(v || 0);
function calcularTotales(datos) {
    const totalBsGastos = (0, dates_1.round2)(num(datos.pagoChoferBs) +
        num(datos.gastoCombustibleBs) +
        num(datos.peajesBs) +
        num(datos.caleta));
    const tasa = num(datos.tasa);
    const totalUsdGastos = (0, dates_1.round2)(num(datos.pagoContratadoUsd) + (tasa > 0 ? totalBsGastos / tasa : 0));
    return {
        totalBsGastos,
        totalUsdGastos,
        totalMenosGastos: (0, dates_1.round2)(num(datos.pagoViajesUsd) - totalUsdGastos),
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
            cantidad: 0,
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
        grupo.cantidad += 1;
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
            cantidad: g.cantidad,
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
const nombreChofer = (c) => {
    const texto = `${c?.nombre ?? ''} ${c?.apellido ?? ''}`.trim();
    return texto || '—';
};
function htmlServiciosEspeciales(params) {
    const { titulo, rango, filas, color, logoUri } = params;
    const grupos = agruparPorVehiculo(filas);
    const detalle = filas
        .map((f, i) => `
        <tr class="${i % 2 ? 'par' : ''}">
          <td>${(0, gastos_seccion_builder_1.escapar)((0, gastos_seccion_builder_1.fechaCorta)(f.fecha))}</td>
          <td>${(0, gastos_seccion_builder_1.escapar)(nombreVehiculo(f.vehiculo))}</td>
          <td>${(0, gastos_seccion_builder_1.escapar)(nombreChofer(f.chofer))}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.tasa)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(f.pagoContratadoUsd)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.pagoChoferBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.litros)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.gastoCombustibleBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.peajesBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(f.totalBsGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(f.totalUsdGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(f.pagoViajesUsd)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(f.totalMenosGastos)}</td>
        </tr>`)
        .join('');
    const detalleVacio = filas.length
        ? ''
        : `<tr><td colspan="13" class="vacio">Sin servicios en este intervalo.</td></tr>`;
    const resumen = grupos
        .map((g, i) => `
        <tr class="${i % 2 ? 'par' : ''}">
          <td>${(0, gastos_seccion_builder_1.escapar)(g.vehiculo)}</td>
          <td class="num">${g.cantidad}</td>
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
    const totalGeneral = grupos.reduce((t, g) => ({
        cantidad: t.cantidad + g.cantidad,
        pagoContratadoUsd: t.pagoContratadoUsd + g.pagoContratadoUsd,
        pagoChoferBs: t.pagoChoferBs + g.pagoChoferBs,
        litros: t.litros + g.litros,
        gastoCombustibleBs: t.gastoCombustibleBs + g.gastoCombustibleBs,
        peajesBs: t.peajesBs + g.peajesBs,
        totalBsGastos: t.totalBsGastos + g.totalBsGastos,
        totalUsdGastos: t.totalUsdGastos + g.totalUsdGastos,
        pagoViajesUsd: t.pagoViajesUsd + g.pagoViajesUsd,
        totalMenosGastos: t.totalMenosGastos + g.totalMenosGastos,
    }), {
        cantidad: 0,
        pagoContratadoUsd: 0,
        pagoChoferBs: 0,
        litros: 0,
        gastoCombustibleBs: 0,
        peajesBs: 0,
        totalBsGastos: 0,
        totalUsdGastos: 0,
        pagoViajesUsd: 0,
        totalMenosGastos: 0,
    });
    const filaTotal = grupos.length
        ? `
        <tr class="total">
          <td>TOTAL GENERAL</td>
          <td class="num">${totalGeneral.cantidad}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.pagoContratadoUsd)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.pagoChoferBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.litros)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.gastoCombustibleBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.peajesBs)}</td>
          <td class="num">${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.totalBsGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.totalUsdGastos)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.pagoViajesUsd)}</td>
          <td class="num">$ ${(0, gastos_seccion_builder_1.formatearDinero)(totalGeneral.totalMenosGastos)}</td>
        </tr>`
        : '';
    const resumenVacio = grupos.length
        ? ''
        : `<tr><td colspan="11" class="vacio">Sin servicios en este intervalo.</td></tr>`;
    const cabecera = `
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <h1>${(0, gastos_seccion_builder_1.escapar)(titulo)}</h1>
          <p class="rango">${(0, gastos_seccion_builder_1.escapar)(rango)}</p>
        </div>`;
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
          h2 {
            font-size: 12px;
            font-weight: 800;
            color: ${color ?? '#26324a'};
            letter-spacing: 0.5px;
            margin: 0 0 8px;
            text-transform: uppercase;
          }
          /* Hoja final del resumen: empieza en página nueva. */
          .hoja { page-break-before: always; }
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
          tbody tr.total td {
            background-color: #e8edf5;
            font-weight: bold;
          }
          td.vacio { text-align: center; color: #6b7280; font-style: italic; padding: 14px; }
        </style>
      </head>
      <body>
        ${cabecera}

        <table>
          <thead>
            <tr>
              <th>FECHA</th>
              <th>VEHÍCULO</th>
              <th>CHOFER</th>
              <th class="num">TASA</th>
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
            ${detalle}
            ${detalleVacio}
          </tbody>
        </table>

        <div class="hoja">
          ${cabecera}
          <h2>Resumen por vehículo</h2>
          <table>
            <thead>
              <tr>
                <th>VEHÍCULO</th>
                <th class="num">CANTIDAD DE VIAJES</th>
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
              ${resumen}
              ${resumenVacio}
              ${filaTotal}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;
}
//# sourceMappingURL=servicios-especiales.builder.js.map