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
function htmlInventario(inventario, logoUri = '') {
    const i = inventario;
    const par = (indice) => (indice % 2 ? ' class="par"' : '');
    const obs = (valor) => (0, gastos_seccion_builder_1.escapar)(valor?.trim() || '—');
    const estados = [
        ['Cauchos', i.cauchosPct, i.cauchosObs],
        ['Batería', i.bateriaPct, i.bateriaObs],
        ['Luces', i.lucesPct, i.lucesObs],
        ['Aire acondicionado', i.airePct, i.aireObs],
    ]
        .map(([nombre, pct, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td class="num">${Number(pct ?? 0)} %</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const seguridad = [
        ['Posee gato', i.gato, i.gatoObs],
        ['Posee triángulo de seguridad', i.triangulo, i.trianguloObs],
        ['Papeles al día', i.papeles, i.papelesObs],
        ['Posee lona', i.lona, i.lonaObs],
        ['Posee extintor', i.extintor, i.extintorObs],
    ]
        .map(([nombre, valor, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td class="num">${siNo(valor)}</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const mantenimiento = [
        [
            'Kilometraje',
            i.kilometraje == null ? '—' : (0, gastos_seccion_builder_1.formatearDinero)(i.kilometraje),
            '',
        ],
        [
            'Último cambio de aceite',
            fecha(i.aceiteFecha),
            i.aceiteObs ?? '',
        ],
        [
            'Último cambio de filtro',
            fecha(i.filtroFecha),
            i.filtroObs ?? '',
        ],
    ]
        .map(([nombre, valor, observacion], indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(nombre)}</td>` +
        `<td class="num">${(0, gastos_seccion_builder_1.escapar)(valor)}</td>` +
        `<td>${obs(observacion)}</td></tr>`)
        .join('');
    const campos = (i.campos ?? [])
        .slice()
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.id - b.id)
        .map((c, indice) => `<tr${par(indice)}><td>${(0, gastos_seccion_builder_1.escapar)(c.titulo ?? '')}</td>` +
        `<td>${obs(c.descripcion)}</td></tr>`)
        .join('');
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
        </style>
      </head>
      <body>
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <h1>Inventario de vehículo</h1>
          <p class="rango">
            ${(0, gastos_seccion_builder_1.escapar)(nombreVehiculo(i))} · ${fecha(i.fecha)}
          </p>
        </div>

        <div class="ficha">
          <span><strong>Marca:</strong> ${(0, gastos_seccion_builder_1.escapar)(i.vehiculo?.marca || '—')}</span>
          <span><strong>Modelo:</strong> ${(0, gastos_seccion_builder_1.escapar)(i.vehiculo?.modelo || '—')}</span>
          <span><strong>Placa:</strong> ${(0, gastos_seccion_builder_1.escapar)(i.vehiculo?.placa || '—')}</span>
          <span><strong>Tipo:</strong> ${(0, gastos_seccion_builder_1.escapar)(i.vehiculo?.tipo || '—')}</span>
          <span><strong>Privado:</strong> ${siNo(i.vehiculo?.privado)}</span>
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

        <h2>Campos adicionales</h2>
        <table>
          <thead>
            <tr><th>Título</th><th>Descripción</th></tr>
          </thead>
          <tbody>
            ${campos || '<tr><td colspan="2" class="vacio">Sin campos adicionales.</td></tr>'}
          </tbody>
        </table>

        <h2>Observaciones generales</h2>
        <div class="observaciones">${(0, gastos_seccion_builder_1.escapar)(i.observaciones?.trim() || 'Sin observaciones.')}</div>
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
        const html = htmlInventario(inventario, this.logoDataUri());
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