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
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventarioPdfService = void 0;
exports.htmlInventario = htmlInventario;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const chromium_1 = require("../common/chromium");
const inventario_entity_1 = require("../domain/inventario.entity");
const inventario_repository_1 = require("../repo/inventario.repository");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const dates_1 = require("../common/dates");
const api_exception_1 = require("../web/api-exception");
const fecha = (valor) => (valor ? (0, gastos_seccion_builder_1.fechaCorta)((0, dates_1.toIsoDate)(valor)) : '—');
const nombreVehiculo = (i) => {
    const v = i.vehiculo;
    const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
    return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || 'Vehículo';
};
const siNo = (valor) => (valor ? 'Sí' : 'No');
const CASILLAS = '<span class="box"></span> Sí &nbsp;&nbsp; <span class="box"></span> No';
function htmlInventario(inventario, logoUri = '', plantilla = false) {
    const i = inventario;
    const par = (indice) => (indice % 2 ? ' class="par"' : '');
    const obs = (valor) => plantilla ? '' : (0, gastos_seccion_builder_1.escapar)(valor?.trim() || '—');
    const dato = (valor) => plantilla ? '________________' : (0, gastos_seccion_builder_1.escapar)(valor || '—');
    const estados = [
        ['Cauchos', i.cauchosPct, i.cauchosObs],
        ['Batería', i.bateriaPct, i.bateriaObs],
        ['Luces', i.lucesPct, i.lucesObs],
        ['Aire acondicionado', i.airePct, i.aireObs],
    ]
        .map(([nombre, pct, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td class="num">${plantilla ? '' : `${Number(pct ?? 0)} %`}</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const seguridad = [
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
    ]
        .map(([nombre, valor, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td${plantilla ? '' : ' class="num"'}>${plantilla ? CASILLAS : siNo(valor)}</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const itemsMantenimiento = [
        ['Cinta de amarre', i.cintaAmarre, i.cintaAmarreObs],
        ['Caucho de repuesto', i.cauchoRepuesto, i.cauchoRepuestoObs],
        ['Palanca de rueda', i.palancaRueda, i.palancaRuedaObs],
        ['Luces laterales', i.lucesLaterales, i.lucesLateralesObs],
        ['Reproductor', i.reproductor, i.reproductorObs],
        ['Luces internas', i.lucesInternas, i.lucesInternasObs],
        ['Manillas', i.manillas, i.manillasObs],
        ['Elevavidrios', i.elevavidrios, i.elevavidriosObs],
        ['Trampa de agua', i.trampaAgua, i.trampaAguaObs],
    ].map(([nombre, valor, observacion]) => [nombre, plantilla ? CASILLAS : siNo(valor), observacion ?? '']);
    const mantenimiento = [
        [
            'Kilometraje',
            plantilla ? '' : i.kilometraje == null ? '—' : (0, gastos_seccion_builder_1.formatearDinero)(i.kilometraje),
            '',
        ],
        ['Último cambio de aceite', plantilla ? '' : fecha(i.aceiteFecha), i.aceiteObs ?? ''],
        ['Último cambio de filtro', plantilla ? '' : fecha(i.filtroFecha), i.filtroObs ?? ''],
        ...itemsMantenimiento,
    ]
        .map(([nombre, valor, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td${plantilla ? '' : ' class="num"'}>${valor}</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const campos = (i.campos ?? [])
        .slice()
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.id - b.id)
        .map((c, indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(c.titulo ?? '')}</td>` +
        `<td>${obs(c.descripcion)}</td></tr>`)
        .join('');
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
    const seccionObservaciones = plantilla || i.observaciones?.trim()
        ? `
        <h2>Observaciones generales</h2>
        <div class="observaciones">${plantilla ? '&nbsp;' : (0, gastos_seccion_builder_1.escapar)(i.observaciones.trim())}</div>`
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
            ${plantilla
        ? 'Vehículo: ____________________________ · Fecha: ____/____/______'
        : `${(0, gastos_seccion_builder_1.escapar)(nombreVehiculo(i))} · ${fecha(i.fecha)}`}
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
let InventarioPdfService = class InventarioPdfService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async crearPdf(id) {
        const inventario = await this.repo.findById(id);
        if (!inventario)
            throw new api_exception_1.ApiException(404, 'Inventario no encontrado');
        return this.renderHtml(htmlInventario(inventario, this.logoDataUri()));
    }
    crearPdfPlantilla() {
        return this.renderHtml(htmlInventario(new inventario_entity_1.Inventario(), this.logoDataUri(), true));
    }
    async renderHtml(html) {
        const browser = await (0, chromium_1.lanzarChrome)();
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const pdfUint8 = await page.pdf({ printBackground: true, preferCSSPageSize: true });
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
exports.InventarioPdfService = InventarioPdfService;
exports.InventarioPdfService = InventarioPdfService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [inventario_repository_1.InventarioRepository])
], InventarioPdfService);
//# sourceMappingURL=inventario-pdf.service.js.map