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
exports.EtiquetaPdfService = void 0;
exports.contenidoEtiqueta = contenidoEtiqueta;
exports.htmlEtiqueta = htmlEtiqueta;
exports.htmlHojaEtiquetas = htmlHojaEtiquetas;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const chromium_1 = require("../common/chromium");
const etiqueta_mantenimiento_repository_1 = require("../repo/etiqueta-mantenimiento.repository");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const dates_1 = require("../common/dates");
const api_exception_1 = require("../web/api-exception");
const fecha = (valor) => (valor ? (0, gastos_seccion_builder_1.fechaCorta)((0, dates_1.toIsoDate)(valor)) : '—');
const texto = (valor) => (0, gastos_seccion_builder_1.escapar)(valor?.trim() || '—');
const km = (valor) => Number(valor || 0).toLocaleString('de-DE', { maximumFractionDigits: 0 });
const conKm = (valor) => {
    if (valor == null || String(valor).trim() === '')
        return '—';
    const numero = Number(valor);
    if (Number.isFinite(numero))
        return `${km(numero)} km`;
    return (0, gastos_seccion_builder_1.escapar)(String(valor));
};
const vehiculoTexto = (e) => {
    const v = e.vehiculo;
    const base = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim();
    return `${base || 'Vehículo'}${v?.placa ? ` · ${v.placa}` : ''}`;
};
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
function contenidoEtiqueta(etiqueta, logoUri = '') {
    const logo = logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : '';
    return `
        <div class="et">
          <div class="cab1">
            ${logo}
            <div class="veh1">${(0, gastos_seccion_builder_1.escapar)(vehiculoTexto(etiqueta))}</div>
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
function htmlEtiqueta(etiqueta, logoUri = '') {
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
function htmlHojaEtiquetas(etiquetas, logoUri = '') {
    const POR_HOJA = 4;
    const paginas = [];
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
let EtiquetaPdfService = class EtiquetaPdfService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async crearPdf(id) {
        const etiqueta = await this.repo.findById(id);
        if (!etiqueta)
            throw new api_exception_1.ApiException(404, 'Etiqueta no encontrada');
        return this.render(htmlEtiqueta(etiqueta, this.logoDataUri()));
    }
    async crearPdfTodas() {
        const etiquetas = await this.repo.buscar();
        if (!etiquetas.length) {
            throw new api_exception_1.ApiException(400, 'No hay etiquetas para imprimir');
        }
        return this.render(htmlHojaEtiquetas(etiquetas, this.logoDataUri()));
    }
    async render(html) {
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
exports.EtiquetaPdfService = EtiquetaPdfService;
exports.EtiquetaPdfService = EtiquetaPdfService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [etiqueta_mantenimiento_repository_1.EtiquetaMantenimientoRepository])
], EtiquetaPdfService);
//# sourceMappingURL=etiqueta-pdf.service.js.map