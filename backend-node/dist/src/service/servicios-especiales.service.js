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
exports.ServiciosEspecialesService = void 0;
const common_1 = require("@nestjs/common");
const chromium_1 = require("../common/chromium");
const fs_1 = require("fs");
const path_1 = require("path");
const servicio_especial_repository_1 = require("../repo/servicio-especial.repository");
const tasa_repository_1 = require("../repo/tasa.repository");
const titulo_servicio_repository_1 = require("../repo/titulo-servicio.repository");
const serialize_1 = require("../common/serialize");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const servicios_especiales_builder_1 = require("./servicios-especiales.builder");
const api_exception_1 = require("../web/api-exception");
let ServiciosEspecialesService = class ServiciosEspecialesService {
    repo;
    titulos;
    tasaRepo;
    constructor(repo, titulos, tasaRepo) {
        this.repo = repo;
        this.titulos = titulos;
        this.tasaRepo = tasaRepo;
    }
    async crearPdf(tituloId, desde, hasta, color = '#26324a') {
        if (!Number.isFinite(tituloId) || tituloId <= 0) {
            throw new api_exception_1.ApiException(400, 'El título del servicio especial es obligatorio');
        }
        const titulo = await this.titulos.findById(tituloId);
        if (!titulo)
            throw new api_exception_1.ApiException(404, 'Título de servicio especial no encontrado');
        const servicios = await this.repo.buscar(tituloId, desde, hasta);
        const ultimaTasa = await this.tasaRepo.findTopByOrderByIdDesc();
        const html = (0, servicios_especiales_builder_1.htmlServiciosEspeciales)({
            titulo: titulo.nombre,
            rango: (0, gastos_seccion_builder_1.rangoFechas)(desde, hasta),
            filas: servicios.map(serialize_1.servicioEspecialJson),
            tasa: Number(ultimaTasa?.valor ?? 0),
            color,
            logoUri: this.logoDataUri(),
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
exports.ServiciosEspecialesService = ServiciosEspecialesService;
exports.ServiciosEspecialesService = ServiciosEspecialesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [servicio_especial_repository_1.ServicioEspecialRepository,
        titulo_servicio_repository_1.TituloServicioRepository,
        tasa_repository_1.TasaRepository])
], ServiciosEspecialesService);
//# sourceMappingURL=servicios-especiales.service.js.map