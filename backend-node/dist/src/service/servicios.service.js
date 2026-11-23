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
exports.ServiciosService = void 0;
const common_1 = require("@nestjs/common");
const chromium_1 = require("../common/chromium");
const fs_1 = require("fs");
const path_1 = require("path");
const dates_1 = require("../common/dates");
const serialize_1 = require("../common/serialize");
const servicio_repository_1 = require("../repo/servicio.repository");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
let ServiciosService = class ServiciosService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async crearPdf(empresaId, desde, hasta, texto) {
        const registros = await this.repo.buscar(empresaId, desde, hasta, texto);
        const filas = registros.map((s) => {
            const json = (0, serialize_1.servicioJson)(s);
            return { ...json, montoUsd: json.montoUsd ?? 0, montoBs: json.totalGastosBs ?? 0 };
        });
        const bloques = (0, gastos_seccion_builder_1.agruparPor)(filas, (f) => f.empresa?.nombre ?? 'SIN EMPRESA');
        const totalUsd = (0, dates_1.round2)(bloques.reduce((s, b) => s + b.sumaUsd, 0));
        const totalBs = (0, dates_1.round2)(bloques.reduce((s, b) => s + b.sumaBs, 0));
        const html = (0, gastos_seccion_builder_1.htmlGastosSeccion)({
            titulo: 'Servicios',
            rango: (0, gastos_seccion_builder_1.rangoFechas)(desde, hasta),
            columnas: [
                { clave: 'fecha', encabezado: 'FECHA', celda: (f) => (0, gastos_seccion_builder_1.fechaCorta)(f.fecha) },
                {
                    clave: 'descripcion',
                    encabezado: 'DESCRIPCIÓN',
                    celda: (f) => (0, gastos_seccion_builder_1.escapar)(f.descripcion ?? ''),
                },
                {
                    clave: 'usd',
                    encabezado: 'MONTO $',
                    num: true,
                    celda: (f) => (0, gastos_seccion_builder_1.formatearDinero)(f.montoUsd),
                },
                {
                    clave: 'bs',
                    encabezado: 'GASTOS BS',
                    num: true,
                    celda: (f) => (0, gastos_seccion_builder_1.formatearDinero)(f.montoBs),
                },
            ],
            bloques,
            totalUsd,
            totalBs,
            cantidad: filas.length,
            color: '#26324a',
            logoUri: this.logoDataUri(),
            mensajeVacio: 'Sin servicios en este intervalo.',
        });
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
exports.ServiciosService = ServiciosService;
exports.ServiciosService = ServiciosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [servicio_repository_1.ServicioRepository])
], ServiciosService);
//# sourceMappingURL=servicios.service.js.map