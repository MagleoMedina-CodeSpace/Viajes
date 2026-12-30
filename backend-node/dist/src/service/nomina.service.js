"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NominaService = void 0;
exports.resumirNomina = resumirNomina;
exports.htmlNomina = htmlNomina;
const common_1 = require("@nestjs/common");
const ExcelJS = __importStar(require("exceljs"));
const fs_1 = require("fs");
const path_1 = require("path");
const chromium_1 = require("../common/chromium");
const dates_1 = require("../common/dates");
const viaje_repository_1 = require("../repo/viaje.repository");
const servicio_especial_repository_1 = require("../repo/servicio-especial.repository");
const tasa_repository_1 = require("../repo/tasa.repository");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const num = (v) => Number(v) || 0;
const isoDe = (v) => {
    if (v == null)
        return undefined;
    if (typeof v === 'string')
        return v.slice(0, 10);
    return (0, dates_1.toIsoDate)(v);
};
const nombreChofer = (c) => {
    const nombre = [c?.nombre, c?.apellido].filter((x) => x && x.trim()).join(' ').trim();
    return nombre || (c?.id != null ? `Chofer #${c.id}` : 'SIN CHOFER');
};
const etiquetaVehiculo = (v) => {
    const tipo = v?.tipo?.trim();
    if (tipo)
        return tipo;
    const marcaModelo = [v?.marca, v?.modelo]
        .filter((x) => x && x.trim())
        .join(' ')
        .trim();
    return marcaModelo || v?.placa?.trim() || 'SIN VEHÍCULO';
};
const acumulador = (choferId, chofer) => ({
    choferId,
    chofer,
    vehiculos: new Set(),
    recorridos: new Set(),
    detalle: [],
    fechaInicio: undefined,
    fechaFin: undefined,
    viajes: 0,
    viaticosBs: 0,
    viaticosUsd: 0,
    peajesBs: 0,
    peajesUsd: 0,
    gasoilLitros: 0,
    gasoilBs: 0,
    gasoilUsd: 0,
    gastosVariosBs: 0,
    gastosVariosUsd: 0,
    caletaBs: 0,
    caletaUsd: 0,
    totalGastosBs: 0,
    totalGastosUsd: 0,
    pagoChoferBs: 0,
    pagoChoferUsd: 0,
    totalGastosViajesBs: 0,
    totalGastosViajesUsd: 0,
});
const agregarFechas = (g, inicio, fin) => {
    if (inicio) {
        if (!g.fechaInicio || inicio < g.fechaInicio)
            g.fechaInicio = inicio;
        if (!g.fechaFin || inicio > g.fechaFin)
            g.fechaFin = inicio;
    }
    if (fin && (!g.fechaFin || fin > g.fechaFin))
        g.fechaFin = fin;
};
const detalleNomina = (datos) => {
    const tasa = num(datos.tasa);
    const tasaReferencial = num(datos.tasaReferencial);
    const viaticosBs = (0, dates_1.round2)(num(datos.viaticosBs));
    const peajesBs = (0, dates_1.round2)(num(datos.peajesBs));
    const gasoilBs = (0, dates_1.round2)(num(datos.gasoilBs));
    const precioLitroGasoil = num(datos.precioLitroGasoil) || 1;
    const litros = (0, dates_1.round2)(num(datos.litros));
    const litrosCalculados = tasa > 0 ? (0, dates_1.round2)(gasoilBs / tasa / precioLitroGasoil) : 0;
    const gastosVariosBs = (0, dates_1.round2)(num(datos.gastosVariosBs));
    const caletaBs = (0, dates_1.round2)(num(datos.caletaBs));
    const pagoChoferRegistradoBs = (0, dates_1.round2)(num(datos.pagoChoferBs));
    const aUsd = (bs) => (tasa > 0 ? (0, dates_1.round2)(bs / tasa) : 0);
    const viaticosUsd = aUsd(viaticosBs);
    const peajesUsd = aUsd(peajesBs);
    const gasoilUsd = aUsd(gasoilBs);
    const gastosVariosUsd = aUsd(gastosVariosBs);
    const caletaUsd = aUsd(caletaBs);
    const pagoChoferUsd = aUsd(pagoChoferRegistradoBs);
    const pagoChoferBs = tasaReferencial > 0
        ? (0, dates_1.round2)(pagoChoferUsd * tasaReferencial)
        : pagoChoferRegistradoBs;
    const totalGastosBs = (0, dates_1.round2)(viaticosBs + peajesBs + gasoilBs + gastosVariosBs);
    const totalGastosUsd = (0, dates_1.round2)(viaticosUsd + peajesUsd + gasoilUsd + gastosVariosUsd);
    return {
        id: datos.id,
        origen: datos.origen,
        titulo: datos.titulo?.trim() ?? '',
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
        vehiculo: datos.vehiculo,
        recorrido: datos.recorrido,
        gastosVarios: datos.gastosVarios?.trim() ?? '',
        gastosVariosBs,
        gastosVariosUsd,
        litros,
        litrosCalculados,
        viaticosBs,
        viaticosUsd,
        peajesBs,
        peajesUsd,
        gasoilBs,
        gasoilUsd,
        caletaBs,
        caletaUsd,
        pagoChoferBs,
        pagoChoferUsd,
        tasa,
        totalGastosBs,
        totalGastosUsd,
        totalGastosViajesBs: (0, dates_1.round2)(totalGastosBs + pagoChoferBs),
        totalGastosViajesUsd: (0, dates_1.round2)(totalGastosUsd + pagoChoferUsd),
    };
};
const sumarDetalle = (g, d) => {
    g.detalle.push(d);
    g.viajes += 1;
    agregarFechas(g, d.fechaInicio, d.fechaFin);
    g.vehiculos.add(d.vehiculo);
    g.recorridos.add(d.recorrido);
    g.viaticosBs += d.viaticosBs;
    g.viaticosUsd += d.viaticosUsd;
    g.peajesBs += d.peajesBs;
    g.peajesUsd += d.peajesUsd;
    g.gasoilLitros += d.litros;
    g.gasoilBs += d.gasoilBs;
    g.gasoilUsd += d.gasoilUsd;
    g.gastosVariosBs += d.gastosVariosBs;
    g.gastosVariosUsd += d.gastosVariosUsd;
    g.caletaBs += d.caletaBs;
    g.caletaUsd += d.caletaUsd;
    g.pagoChoferBs += d.pagoChoferBs;
    g.pagoChoferUsd += d.pagoChoferUsd;
};
function resumirNomina(viajes, servicios, tasaReferencial = 0) {
    const grupos = new Map();
    const obtener = (chofer) => {
        const id = chofer?.id ?? null;
        const clave = id != null ? String(id) : `nombre:${nombreChofer(chofer)}`;
        let g = grupos.get(clave);
        if (!g) {
            g = acumulador(id, nombreChofer(chofer));
            grupos.set(clave, g);
        }
        return g;
    };
    for (const v of viajes) {
        const g = obtener(v.chofer);
        const recorrido = v.recorrido?.trim() || v.tituloViaje?.nombre?.trim() || '—';
        sumarDetalle(g, detalleNomina({
            id: v.id,
            origen: v.tituloViaje ? 'PERSONALIZADO' : 'NORMAL',
            titulo: v.tituloViaje?.nombre ?? '',
            fechaInicio: isoDe(v.fechaInicio),
            fechaFin: isoDe(v.fechaFin),
            vehiculo: etiquetaVehiculo(v.vehiculo),
            recorrido,
            gastosVarios: (v.gastos ?? [])
                .slice()
                .sort((a, b) => a.id - b.id)
                .map((g) => g.descripcion?.trim())
                .filter(Boolean)
                .join(' · '),
            gastosVariosBs: (v.gastos ?? []).reduce((s, g) => s + num(g.monto), 0),
            litros: num(v.litros),
            viaticosBs: num(v.viaticos),
            peajesBs: num(v.peajes),
            gasoilBs: num(v.combustible),
            precioLitroGasoil: num(v.precioLitroGasoil),
            caletaBs: num(v.caleta),
            pagoChoferBs: num(v.pagoChofer),
            tasa: num(v.tasa),
            tasaReferencial,
        }));
    }
    for (const s of servicios) {
        const g = obtener(s.chofer);
        sumarDetalle(g, detalleNomina({
            id: s.id,
            origen: 'SERVICIO ESPECIAL',
            titulo: s.tituloServicio?.nombre ?? '',
            fechaInicio: isoDe(s.fecha),
            fechaFin: isoDe(s.fecha),
            vehiculo: etiquetaVehiculo(s.vehiculo),
            recorrido: s.tituloServicio?.nombre?.trim() || '—',
            litros: num(s.litros),
            peajesBs: num(s.peajesBs),
            gasoilBs: num(s.gastoCombustibleBs),
            precioLitroGasoil: num(s.precioLitroGasoil),
            caletaBs: num(s.caleta),
            pagoChoferBs: num(s.pagoChoferBs),
            tasa: num(s.tasa),
            tasaReferencial,
        }));
    }
    return [...grupos.values()]
        .map((g) => {
        const totalGastosBs = (0, dates_1.round2)(g.viaticosBs + g.peajesBs + g.gasoilBs + g.gastosVariosBs);
        const totalGastosUsd = (0, dates_1.round2)(g.viaticosUsd + g.peajesUsd + g.gasoilUsd + g.gastosVariosUsd);
        const pagoChoferBs = (0, dates_1.round2)(g.pagoChoferBs);
        const pagoChoferUsd = (0, dates_1.round2)(g.pagoChoferUsd);
        return {
            choferId: g.choferId,
            chofer: g.chofer,
            vehiculos: [...g.vehiculos],
            recorridos: [...g.recorridos],
            detalle: g.detalle
                .slice()
                .sort((a, b) => String(a.fechaInicio ?? '').localeCompare(String(b.fechaInicio ?? '')) ||
                a.origen.localeCompare(b.origen) ||
                a.id - b.id),
            fechaInicio: g.fechaInicio,
            fechaFin: g.fechaFin,
            viajes: g.viajes,
            viaticosBs: (0, dates_1.round2)(g.viaticosBs),
            viaticosUsd: (0, dates_1.round2)(g.viaticosUsd),
            peajesBs: (0, dates_1.round2)(g.peajesBs),
            peajesUsd: (0, dates_1.round2)(g.peajesUsd),
            gasoilLitros: (0, dates_1.round2)(g.gasoilLitros),
            gasoilBs: (0, dates_1.round2)(g.gasoilBs),
            gasoilUsd: (0, dates_1.round2)(g.gasoilUsd),
            gastosVariosBs: (0, dates_1.round2)(g.gastosVariosBs),
            gastosVariosUsd: (0, dates_1.round2)(g.gastosVariosUsd),
            caletaBs: (0, dates_1.round2)(g.caletaBs),
            caletaUsd: (0, dates_1.round2)(g.caletaUsd),
            totalGastosBs,
            totalGastosUsd,
            pagoChoferBs,
            pagoChoferUsd,
            totalGastosViajesBs: (0, dates_1.round2)(totalGastosBs + pagoChoferBs),
            totalGastosViajesUsd: (0, dates_1.round2)(totalGastosUsd + pagoChoferUsd),
        };
    })
        .sort((a, b) => a.chofer.localeCompare(b.chofer, 'es', { sensitivity: 'base' }));
}
const celda = (valor) => valor ? (0, gastos_seccion_builder_1.formatearDinero)(valor) : '-';
const fecha = (valor) => (valor ? (0, gastos_seccion_builder_1.fechaCorta)(valor) : '-');
function htmlNomina(filas, rango, logoUri = '', tasaReferencial = 0) {
    const cabecera = `
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <h1>Nómina</h1>
          <p class="rango">${(0, gastos_seccion_builder_1.escapar)(rango)}</p>
          <p class="tasa">TASA REFERENCIAL: ${tasaReferencial > 0
        ? `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(tasaReferencial)} / $`
        : '—'}</p>
        </div>`;
    const itemDetalle = (d) => {
        const fechas = d.fechaInicio && d.fechaFin && d.fechaFin !== d.fechaInicio
            ? `${fecha(d.fechaInicio)} al ${fecha(d.fechaFin)}`
            : fecha(d.fechaInicio);
        const titulo = d.titulo?.trim();
        return `<li><strong>${fechas}</strong>${titulo ? ` · ${(0, gastos_seccion_builder_1.escapar)(titulo)}` : ''} · ${(0, gastos_seccion_builder_1.escapar)(d.vehiculo)} · ${(0, gastos_seccion_builder_1.escapar)(d.recorrido)}</li>`;
    };
    const bloques = filas
        .map((f, indice) => `
      <section class="nomina-bloque${indice > 0 ? ' nueva-hoja' : ''}">
        ${cabecera}
        <div class="chofer">${(0, gastos_seccion_builder_1.escapar)(f.chofer)}</div>

        <div class="meta">
          <div><span>FECHA INICIO</span><strong>${fecha(f.fechaInicio)}</strong></div>
          <div><span>FECHA TERMINO</span><strong>${fecha(f.fechaFin)}</strong></div>
          <div><span>VIAJES</span><strong>${f.viajes}</strong></div>
        </div>

        <div class="detalle-titulo">Detalle de viajes</div>
        <ul class="detalle-viajes">
          ${f.detalle.map(itemDetalle).join('')}
        </ul>

        <table>
          <thead>
            <tr>
              <th>GASTOS VIAJES</th>
              <th class="num">LITROS</th>
              <th class="num">DOLAR</th>
              <th class="num">BOLIVARES</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>VIATICOS</td><td></td><td class="num">${celda(f.viaticosUsd)}</td><td class="num">${celda(f.viaticosBs)}</td></tr>
            <tr><td>PEAJES</td><td></td><td class="num">${celda(f.peajesUsd)}</td><td class="num">${celda(f.peajesBs)}</td></tr>
            <tr><td>GASOIL</td><td class="num">${celda(f.gasoilLitros)}</td><td class="num">${celda(f.gasoilUsd)}</td><td class="num">${celda(f.gasoilBs)}</td></tr>
            ${f.gastosVariosBs || f.gastosVariosUsd
        ? `<tr><td>GASTOS VARIOS</td><td></td><td class="num">${celda(f.gastosVariosUsd)}</td><td class="num">${celda(f.gastosVariosBs)}</td></tr>`
        : ''}
            <tr class="total"><td>TOTAL GASTOS</td><td></td><td class="num">${celda(f.totalGastosUsd)}</td><td class="num">${celda(f.totalGastosBs)}</td></tr>
            <tr class="total pago-chofer"><td>PAGO CHOFER</td><td></td><td class="num">${celda(f.pagoChoferUsd)}</td><td class="num">${celda(f.pagoChoferBs)}</td></tr>
            <tr class="total"><td>TOTAL GTS VIAJES</td><td></td><td class="num">${celda(f.totalGastosViajesUsd)}</td><td class="num">${celda(f.totalGastosViajesBs)}</td></tr>
          </tbody>
        </table>

        <div class="pago-final">
          <span>PAGO CHOFER</span>
          <strong>${f.pagoChoferBs ? `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(f.pagoChoferBs)}` : '-'}</strong>
        </div>
      </section>`)
        .join('');
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter portrait; margin: 11mm 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .cab {
            text-align: center; margin-bottom: 12px;
            padding-bottom: 8px; border-bottom: 2px solid #c9a227;
          }
          .logo { max-width: 150px; height: auto; margin-bottom: 4px; }
          h1 {
            font-size: 15px; font-weight: 800; color: #17212f;
            letter-spacing: 0.6px; margin: 0 0 2px; text-transform: uppercase;
          }
          .rango { font-size: 10px; color: #4b5563; margin: 0; }
          .tasa {
            font-size: 9px; color: #1f2937; font-weight: 700;
            margin: 3px 0 0;
          }
          .nomina-bloque { page-break-inside: avoid; }
          .nomina-bloque.nueva-hoja { page-break-before: always; }
          .chofer {
            color: #000000; font-size: 16px; font-weight: 800;
            text-transform: uppercase; margin: 0 0 2px;
          }
          .detalle-titulo {
            margin: 8px 0 4px; font-size: 10px; font-weight: 800;
            color: #17212f; text-transform: uppercase; letter-spacing: 0.4px;
          }
          .detalle-viajes {
            margin: 0 0 10px; padding: 0 0 0 16px;
            font-size: 8.5px; line-height: 1.35; color: #1f2937;
          }
          .detalle-viajes li { margin: 0 0 4px; page-break-inside: avoid; }
          .detalle-viajes li::marker { color: #c9a227; }
          .detalle-viajes strong { color: #1f2937; }
          .sub {
            color: #1f5f3d; font-size: 10.5px; font-weight: 700;
            text-transform: uppercase; margin: 0 0 2px;
            overflow-wrap: anywhere;
          }
          .meta {
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 0; margin: 12px 0 8px; border: 1px solid #cbd5e1;
            border-radius: 4px; overflow: hidden;
          }
          .meta div {
            padding: 6px 8px; border-right: 1px solid #cbd5e1;
            font-size: 9px; background: #f8fafc;
          }
          .meta div:last-child { border-right: none; }
          .meta span { display: block; font-weight: 700; color: #475569; }
          .meta strong { display: block; font-size: 11px; margin-top: 2px; color: #17212f; }
          table {
            width: 100%; border-collapse: collapse; table-layout: fixed;
            border: 1px solid #cbd5e1; margin-bottom: 10px;
          }
          th, td {
            border: 1px solid #cbd5e1; padding: 5px 7px;
            font-size: 9.5px; text-align: center;
            overflow-wrap: anywhere; word-break: break-word;
          }
          th {
            font-size: 8.5px; font-weight: 800; color: #ffffff;
            background: #1f2937; text-transform: uppercase;
          }
          th:first-child, td:first-child { width: 42%; text-align: left; }
          th:nth-child(2), td:nth-child(2) { width: 16%; }
          th:nth-child(3), td:nth-child(3) { width: 20%; }
          th:nth-child(4), td:nth-child(4) { width: 22%; }
          th.num, td.num { text-align: right; white-space: nowrap; }
          tbody tr:nth-child(even) td { background: #f8fafc; }
          tr.total td {
            font-weight: 800; color: #1f2937; background: #e5e7eb !important;
          }
          tr.pago-chofer td {
            background: #334155 !important;
            color: #ffffff !important;
            font-weight: 800;
          }
          .pago-final {
            display: flex; justify-content: space-between; align-items: baseline;
            gap: 10px; color: #ffffff; background: #334155;
            padding: 7px 10px; border-radius: 4px;
            font-size: 12px; font-weight: 800;
            text-transform: uppercase; margin-top: 4px;
          }
          .pago-final strong { font-size: 14px; white-space: nowrap; }
          .vacio { text-align: center; color: #6b7280; font-style: italic; padding: 20px; }
        </style>
      </head>
      <body>
        ${bloques ||
        `${cabecera}<p class="vacio">Sin viajes ni servicios en este intervalo.</p>`}
      </body>
      </html>
    `;
}
let NominaService = class NominaService {
    viajes;
    servicios;
    tasaRepo;
    constructor(viajes, servicios, tasaRepo) {
        this.viajes = viajes;
        this.servicios = servicios;
        this.tasaRepo = tasaRepo;
    }
    async tasaReferencial() {
        const tasa = await this.tasaRepo.findTopByOrderByIdDesc();
        const valor = Number(tasa?.valor);
        return Number.isFinite(valor) && valor > 0 ? valor : 0;
    }
    async consultarConTasa(desde, hasta, choferId, tasaReferencial) {
        const [viajes, servicios, tasa] = await Promise.all([
            this.viajes.buscarNomina(desde, hasta, choferId),
            this.servicios.buscarNomina(desde, hasta, choferId),
            tasaReferencial == null ? this.tasaReferencial() : Promise.resolve(tasaReferencial),
        ]);
        return resumirNomina(viajes, servicios, tasa);
    }
    async consultar(desde, hasta, choferId) {
        return this.consultarConTasa(desde, hasta, choferId);
    }
    async crearXlsx(desde, hasta, choferId) {
        const filas = await this.consultar(desde, hasta, choferId);
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('Nómina');
        let r = 1;
        const borde = (cell) => {
            cell.border = {
                top: { style: 'thin' },
                bottom: { style: 'thin' },
                left: { style: 'thin' },
                right: { style: 'thin' },
            };
        };
        const fila = (valores, opciones = {}) => {
            const row = ws.getRow(r);
            valores.forEach((v, i) => {
                const cell = row.getCell(i + 1);
                cell.value = v;
                if (typeof v === 'number')
                    cell.numFmt = '#,##0.00';
                borde(cell);
                if (opciones.header) {
                    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FF26324A' },
                    };
                }
                if (opciones.total) {
                    cell.font = { bold: true };
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFDDE6F5' },
                    };
                }
            });
            r += 1;
        };
        for (const f of filas) {
            const titulo = ws.getCell(r, 1);
            titulo.value = f.chofer;
            titulo.font = { bold: true, size: 14, color: { argb: 'FF1F7A4D' } };
            r += 1;
            ws.getCell(r, 1).value = f.vehiculos.join(' · ') || 'SIN VEHÍCULO';
            ws.getCell(r, 1).font = { bold: true, color: { argb: 'FF1F7A4D' } };
            r += 1;
            ws.getCell(r, 1).value = f.recorridos.join(' · ') || '—';
            ws.getCell(r, 1).font = { bold: true, color: { argb: 'FF1F7A4D' } };
            r += 1;
            fila([
                'FECHA INICIO',
                (0, gastos_seccion_builder_1.fechaCorta)(f.fechaInicio),
                'FECHA TERMINO',
                (0, gastos_seccion_builder_1.fechaCorta)(f.fechaFin),
                'VIAJES',
                f.viajes,
            ]);
            r += 1;
            const detalle = ws.getCell(r, 1);
            detalle.value = 'DETALLE DE VIAJES';
            detalle.font = { bold: true, size: 11 };
            r += 1;
            fila([
                'ORIGEN',
                'TÍTULO',
                'FECHA INICIO',
                'FECHA FIN',
                'VEHÍCULO',
                'RECORRIDO',
                'GASTOS VARIOS',
                'LITROS',
                'VIÁTICOS BS',
                'PEAJES BS',
                'GASOIL BS/LTS',
                'PAGO CHOFER',
                'TASA',
                'TOTAL GASTOS SIN PAGO CHOFER',
                'TOTAL GTS',
            ], { header: true });
            const dualExcel = (bs, usd) => bs || usd ? `Bs ${(0, gastos_seccion_builder_1.formatearDinero)(bs)} / $ ${(0, gastos_seccion_builder_1.formatearDinero)(usd)}` : '-';
            const litrosCorto = (v) => Number(v || 0).toLocaleString('es-VE', { maximumFractionDigits: 2 });
            for (const d of f.detalle) {
                const gasoilBsLts = d.gasoilBs
                    ? `${(0, gastos_seccion_builder_1.formatearDinero)(d.gasoilBs)}/${litrosCorto(d.litrosCalculados)} lts`
                    : '-';
                fila([
                    d.origen,
                    d.titulo || '—',
                    (0, gastos_seccion_builder_1.fechaCorta)(d.fechaInicio),
                    (0, gastos_seccion_builder_1.fechaCorta)(d.fechaFin),
                    d.vehiculo,
                    d.recorrido,
                    d.gastosVarios || '',
                    d.litros,
                    d.viaticosBs,
                    d.peajesBs,
                    gasoilBsLts,
                    dualExcel(d.pagoChoferBs, d.pagoChoferUsd),
                    d.tasa,
                    dualExcel(d.totalGastosBs, d.totalGastosUsd),
                    dualExcel(d.totalGastosViajesBs, d.totalGastosViajesUsd),
                ]);
            }
            r += 1;
            fila(['GASTOS VIAJES', 'LITROS', 'DOLAR', 'BOLIVARES'], { header: true });
            fila([
                'VIATICOS',
                '',
                f.viaticosUsd,
                f.viaticosBs,
            ]);
            fila(['PEAJES', '', f.peajesUsd, f.peajesBs]);
            fila(['GASOIL', f.gasoilLitros, f.gasoilUsd, f.gasoilBs]);
            if (f.gastosVariosBs || f.gastosVariosUsd) {
                fila(['GASTOS VARIOS', '', f.gastosVariosUsd, f.gastosVariosBs]);
            }
            fila(['TOTAL GASTOS', '', f.totalGastosUsd, f.totalGastosBs], {
                total: true,
            });
            fila(['PAGO CHOFER', '', f.pagoChoferUsd, f.pagoChoferBs], {
                total: true,
            });
            fila([
                'TOTAL GTS VIAJES',
                '',
                f.totalGastosViajesUsd,
                f.totalGastosViajesBs,
            ], { total: true });
            const pago = ws.getCell(r, 1);
            pago.value = `PAGO CHOFER: Bs ${(0, gastos_seccion_builder_1.formatearDinero)(f.pagoChoferBs)}`;
            pago.font = { bold: true, size: 12, color: { argb: 'FF1F7A4D' } };
            r += 2;
        }
        if (!filas.length) {
            ws.getCell(1, 1).value = 'Sin viajes ni servicios en este intervalo.';
        }
        const anchos = [
            16, 22, 13, 13, 20, 35, 24, 10, 14, 14, 20, 24, 10, 30, 24,
        ];
        anchos.forEach((w, i) => {
            ws.getColumn(i + 1).width = w;
        });
        return Buffer.from(await wb.xlsx.writeBuffer());
    }
    async crearPdf(desde, hasta, choferId) {
        const tasaReferencial = await this.tasaReferencial();
        const filas = await this.consultarConTasa(desde, hasta, choferId, tasaReferencial);
        const html = htmlNomina(filas, (0, gastos_seccion_builder_1.rangoFechas)(desde, hasta), this.logoDataUri(), tasaReferencial);
        const browser = await (0, chromium_1.lanzarChrome)();
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const pdfUint8 = await page.pdf({
                printBackground: true,
                preferCSSPageSize: true,
            });
            return Buffer.from(pdfUint8);
        }
        finally {
            await browser.close();
        }
    }
    logoDataUri() {
        const logoPath = (0, path_1.join)(process.cwd(), 'assets', 'logo.jpg');
        if ((0, fs_1.existsSync)(logoPath)) {
            return `data:image/jpeg;base64,${(0, fs_1.readFileSync)(logoPath).toString('base64')}`;
        }
        return '';
    }
};
exports.NominaService = NominaService;
exports.NominaService = NominaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [viaje_repository_1.ViajeRepository,
        servicio_especial_repository_1.ServicioEspecialRepository,
        tasa_repository_1.TasaRepository])
], NominaService);
//# sourceMappingURL=nomina.service.js.map