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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportController = void 0;
const common_1 = require("@nestjs/common");
const export_service_1 = require("../service/export.service");
const reporte_empresa_service_1 = require("../service/reporte-empresa.service");
const gastos_varios_service_1 = require("../service/gastos-varios.service");
const gastos_impuestos_service_1 = require("../service/gastos-impuestos.service");
const gastos_gasoil_service_1 = require("../service/gastos-gasoil.service");
const gasoil_estacionario_service_1 = require("../service/gasoil-estacionario.service");
const ingresos_service_1 = require("../service/ingresos.service");
const servicios_especiales_service_1 = require("../service/servicios-especiales.service");
const inventario_pdf_service_1 = require("../service/inventario-pdf.service");
const etiqueta_pdf_service_1 = require("../service/etiqueta-pdf.service");
const inspeccion_pdf_service_1 = require("../service/inspeccion-pdf.service");
const servicios_service_1 = require("../service/servicios.service");
const nomina_service_1 = require("../service/nomina.service");
const relacion_reportes_service_1 = require("../service/relacion-reportes.service");
const empresa_repository_1 = require("../repo/empresa.repository");
const titulo_viaje_repository_1 = require("../repo/titulo-viaje.repository");
const api_exception_1 = require("./api-exception");
const COLOR_SEGURO = /^#[0-9a-fA-F]{6}$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
function colorDe(color, porDefecto) {
    return color && COLOR_SEGURO.test(color) ? color.toLowerCase() : porDefecto;
}
function slug(texto) {
    return String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase() || 'documento';
}
function fechaArchivo(valor, porDefecto) {
    return valor && FECHA.test(valor) ? valor : porDefecto;
}
let ExportController = class ExportController {
    servicio;
    reporteServicio;
    empresaRepo;
    tituloViajeRepo;
    gastosServicio;
    impuestosServicio;
    gasoilServicio;
    estacionarioServicio;
    ingresosServicio;
    relacionServicio;
    serviciosEspeciales;
    serviciosServicio;
    inventarioPdf;
    inspeccionPdf;
    etiquetaPdf;
    nominaServicio;
    constructor(servicio, reporteServicio, empresaRepo, tituloViajeRepo, gastosServicio, impuestosServicio, gasoilServicio, estacionarioServicio, ingresosServicio, relacionServicio, serviciosEspeciales, serviciosServicio, inventarioPdf, inspeccionPdf, etiquetaPdf, nominaServicio) {
        this.servicio = servicio;
        this.reporteServicio = reporteServicio;
        this.empresaRepo = empresaRepo;
        this.tituloViajeRepo = tituloViajeRepo;
        this.gastosServicio = gastosServicio;
        this.impuestosServicio = impuestosServicio;
        this.gasoilServicio = gasoilServicio;
        this.estacionarioServicio = estacionarioServicio;
        this.ingresosServicio = ingresosServicio;
        this.relacionServicio = relacionServicio;
        this.serviciosEspeciales = serviciosEspeciales;
        this.serviciosServicio = serviciosServicio;
        this.inventarioPdf = inventarioPdf;
        this.inspeccionPdf = inspeccionPdf;
        this.etiquetaPdf = etiquetaPdf;
        this.nominaServicio = nominaServicio;
    }
    async nombre(empresaId, prefijo, desde, hasta) {
        const empresa = empresaId != null ? await this.empresaRepo.findById(empresaId) : null;
        const empresaSlug = slug(empresa?.nombre ?? 'todas');
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        return `${prefijo}_${empresaSlug}_${d}_${h}`;
    }
    async xlsx(res, empresaId, vehiculoId, desde, hasta) {
        const idEmpresa = empresaId ? Number(empresaId) : null;
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.servicio.crearXlsx(idEmpresa, idVehiculo, desde, hasta);
        const nombre = await this.nombre(idEmpresa, 'viajes', desde, hasta);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.xlsx"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async pdf(res, empresaId, vehiculoId, desde, hasta, color) {
        const idEmpresa = empresaId ? Number(empresaId) : null;
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.servicio.crearPdf(idEmpresa, idVehiculo, desde, hasta, colorDe(color, '#26324a'));
        const nombre = await this.nombre(idEmpresa, 'viajes', desde, hasta);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async pdfPersonalizado(res, tituloViajeId, empresaId, vehiculoId, desde, hasta, color) {
        const idTitulo = Number(tituloViajeId);
        if (!Number.isFinite(idTitulo) || idTitulo <= 0) {
            throw new api_exception_1.ApiException(400, 'El título del viaje personalizado es obligatorio');
        }
        const titulo = await this.tituloViajeRepo.findById(idTitulo);
        if (!titulo)
            throw new api_exception_1.ApiException(404, 'Título de viaje no encontrado');
        const idEmpresa = empresaId ? Number(empresaId) : null;
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.servicio.crearPdfPersonalizado(idTitulo, idEmpresa, idVehiculo, desde, hasta, colorDe(color, '#26324a'));
        const base = await this.nombre(idEmpresa, 'viajes', desde, hasta);
        const nombre = `${base}_${slug(titulo.nombre)}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async reportePersonalizado(res, tituloViajeId, empresaId, vehiculoId, desde, hasta, conMonto, sinChofer, sinVehiculo, color) {
        const idTitulo = Number(tituloViajeId);
        if (!Number.isFinite(idTitulo) || idTitulo <= 0) {
            throw new api_exception_1.ApiException(400, 'El título del viaje personalizado es obligatorio');
        }
        const titulo = await this.tituloViajeRepo.findById(idTitulo);
        if (!titulo)
            throw new api_exception_1.ApiException(404, 'Título de viaje no encontrado');
        const idEmpresa = empresaId ? Number(empresaId) : 0;
        const buffer = await this.reporteServicio.generarPdf({
            empresaId: idEmpresa,
            vehiculoId: vehiculoId ? Number(vehiculoId) : null,
            desde,
            hasta,
            conMonto: conMonto !== 'false',
            sinChofer: sinChofer === 'true',
            sinVehiculo: sinVehiculo === 'true',
            color: colorDe(color, '#26324a'),
            tituloViajeIds: [idTitulo],
        });
        const base = await this.nombre(idEmpresa > 0 ? idEmpresa : null, 'reporte', desde, hasta);
        const nombre = `${base}_${slug(titulo.nombre)}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async fusionPersonalizados(res, tituloViajeIds, empresaId, vehiculoId, desde, hasta, conMonto, sinChofer, sinVehiculo, color) {
        const ids = (tituloViajeIds ?? '')
            .split(',')
            .map((valor) => Number(valor.trim()))
            .filter((id) => Number.isFinite(id) && id > 0);
        if (ids.length < 2) {
            throw new api_exception_1.ApiException(400, 'Seleccione al menos 2 títulos para fusionar el reporte');
        }
        for (const id of ids) {
            if (!(await this.tituloViajeRepo.findById(id))) {
                throw new api_exception_1.ApiException(404, `Título de viaje personalizado no encontrado: ${id}`);
            }
        }
        const idEmpresa = empresaId ? Number(empresaId) : 0;
        const buffer = await this.reporteServicio.generarPdf({
            empresaId: idEmpresa,
            vehiculoId: vehiculoId ? Number(vehiculoId) : null,
            desde,
            hasta,
            conMonto: conMonto !== 'false',
            sinChofer: sinChofer === 'true',
            sinVehiculo: sinVehiculo === 'true',
            color: colorDe(color, '#26324a'),
            tituloViajeIds: ids,
        });
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `reporte_personalizados_fusion_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async sumatoriaTipos(res, empresaId, desde, hasta, tituloViajeIds, desdeTitulos, hastaTitulos, titulo, color) {
        const ids = (tituloViajeIds ?? '')
            .split(',')
            .map((valor) => Number(valor.trim()))
            .filter((id) => Number.isFinite(id) && id > 0);
        if (ids.length < 2) {
            throw new api_exception_1.ApiException(400, 'Seleccione al menos 2 títulos para la sumatoria');
        }
        for (const id of ids) {
            if (!(await this.tituloViajeRepo.findById(id))) {
                throw new api_exception_1.ApiException(404, `Título de viaje personalizado no encontrado: ${id}`);
            }
        }
        const buffer = await this.reporteServicio.generarPdfSumatoria({
            empresaId: empresaId ? Number(empresaId) : 0,
            desde,
            hasta,
            tituloViajeIds: ids,
            desdeTitulos,
            hastaTitulos,
            titulo,
            color: colorDe(color, '#26324a'),
        });
        const nombre = `sumatoria_viajes_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async abonos(res, empresaId, desde, hasta) {
        const idEmpresa = Number(empresaId);
        if (!Number.isFinite(idEmpresa) || idEmpresa <= 0) {
            throw new api_exception_1.ApiException(400, 'Seleccione una empresa');
        }
        if (!desde || !hasta || !FECHA.test(desde) || !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Indique la fecha de inicio y la fecha de fin');
        }
        if (hasta < desde) {
            throw new api_exception_1.ApiException(400, 'La fecha de fin no puede ser anterior a la de inicio');
        }
        const buffer = await this.reporteServicio.generarPdfAbonos(idEmpresa, desde, hasta);
        const nombre = await this.nombre(idEmpresa, 'abonos', desde, hasta);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async plantillaInventario(res) {
        const buffer = await this.inventarioPdf.crearPdfPlantilla();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="plantilla_inventario.pdf"');
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async plantillaInspeccion(res) {
        const buffer = await this.inspeccionPdf.crearPdfPlantilla();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="plantilla_inspeccion_preoperacional.pdf"');
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async pdfEtiquetas(res) {
        const buffer = await this.etiquetaPdf.crearPdfTodas();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="etiquetas_mantenimiento.pdf"');
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async pdfEtiqueta(res, id) {
        const buffer = await this.etiquetaPdf.crearPdf(id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="etiqueta_${id}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async pdfInventario(res, id) {
        const buffer = await this.inventarioPdf.crearPdf(id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="inventario_${id}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async servicios(res, empresaId, desde, hasta, texto) {
        const idEmpresa = empresaId ? Number(empresaId) : null;
        const buffer = await this.serviciosServicio.crearPdf(idEmpresa, desde, hasta, texto);
        const nombre = await this.nombre(idEmpresa, 'servicios', desde, hasta);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async reportePrivados(res, empresaId, desde, hasta, conMonto, sinChofer, sinVehiculo, color) {
        const idEmpresa = empresaId ? Number(empresaId) : 0;
        const buffer = await this.reporteServicio.generarPdf({
            empresaId: idEmpresa,
            desde,
            hasta,
            conMonto: conMonto !== 'false',
            sinChofer: sinChofer === 'true',
            sinVehiculo: sinVehiculo === 'true',
            color: colorDe(color, '#26324a'),
            soloPrivados: true,
        });
        const nombre = await this.nombre(idEmpresa > 0 ? idEmpresa : null, 'reporte_privados', desde, hasta);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async reporte(res, empresaId, vehiculoId, desde, hasta, direccion, conMonto, sinChofer, sinVehiculo, color) {
        const idEmpresa = empresaId ? Number(empresaId) : 0;
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.reporteServicio.generarPdf({
            empresaId: idEmpresa,
            vehiculoId: idVehiculo,
            desde,
            hasta,
            direccion,
            conMonto: conMonto !== 'false',
            sinChofer: sinChofer === 'true',
            sinVehiculo: sinVehiculo === 'true',
            color: colorDe(color, '#8c3b87'),
        });
        const nombre = await this.nombre(idEmpresa > 0 ? idEmpresa : null, 'reporte', desde, hasta);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async nominaXlsx(res, desde, hasta, choferId) {
        if (desde && !FECHA.test(desde)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (hasta && !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (desde && hasta && desde > hasta) {
            throw new api_exception_1.ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
        }
        const idChofer = choferId ? Number(choferId) : null;
        const buffer = await this.nominaServicio.crearXlsx(desde, hasta, idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null);
        const nombre = `nomina_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.xlsx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async nominaResumen(res, desde, hasta, choferId) {
        if (desde && !FECHA.test(desde)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (hasta && !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (desde && hasta && desde > hasta) {
            throw new api_exception_1.ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
        }
        const idChofer = choferId ? Number(choferId) : null;
        const buffer = await this.nominaServicio.crearPdfResumen(desde, hasta, idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null);
        const nombre = `nomina_resumen_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async nomina(res, desde, hasta, choferId) {
        if (desde && !FECHA.test(desde)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (hasta && !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
        }
        if (desde && hasta && desde > hasta) {
            throw new api_exception_1.ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
        }
        const idChofer = choferId ? Number(choferId) : null;
        const buffer = await this.nominaServicio.crearPdf(desde, hasta, idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null);
        const nombre = `nomina_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async gastosVarios(res, desde, hasta, tituloId) {
        const idTitulo = tituloId ? Number(tituloId) : null;
        const buffer = await this.gastosServicio.crearPdf(desde, hasta, idTitulo);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `gastos_varios_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async gastosImpuestos(res, desde, hasta, tituloId) {
        const idTitulo = tituloId ? Number(tituloId) : null;
        const buffer = await this.impuestosServicio.crearPdf(desde, hasta, idTitulo);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `gastos_impuestos_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async gastosGasoil(res, desde, hasta, vehiculoId) {
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.gasoilServicio.crearPdf(desde, hasta, idVehiculo);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `gastos_gasoil_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async gasoilEstacionario(res, desde, hasta, vehiculoId) {
        const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
        const buffer = await this.estacionarioServicio.crearPdf(desde, hasta, idVehiculo);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `gasoil_estacionario_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async ingresos(res, desde, hasta, empresaId) {
        const idEmpresa = empresaId ? Number(empresaId) : null;
        const buffer = await this.ingresosServicio.crearPdf(desde, hasta, idEmpresa);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `ingresos_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async serviciosEspecialesPdf(res, tituloId, desde, hasta, color) {
        const idTitulo = Number(tituloId);
        const buffer = await this.serviciosEspeciales.crearPdf(idTitulo, desde, hasta, colorDe(color, '#26324a'));
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `servicios_especiales_${idTitulo}_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
    async relacion(res, tipo, desde, hasta) {
        const valido = relacion_reportes_service_1.TIPOS_RELACION.includes(tipo)
            ? tipo
            : null;
        if (!valido)
            throw new api_exception_1.ApiException(404, `Reporte desconocido: ${tipo}`);
        this.relacionServicio.validarRango(desde, hasta);
        const buffer = await this.relacionServicio.crearPdf(valido, desde, hasta);
        const d = fechaArchivo(desde, 'inicio');
        const h = fechaArchivo(hasta, 'hoy');
        const nombre = `relacion_${valido}_${d}_${h}`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
        res.setHeader('Content-Length', String(buffer.length));
        res.end(buffer);
    }
};
exports.ExportController = ExportController;
__decorate([
    (0, common_1.Get)('xlsx'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('vehiculoId')),
    __param(3, (0, common_1.Query)('desde')),
    __param(4, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "xlsx", null);
__decorate([
    (0, common_1.Get)('pdf'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('vehiculoId')),
    __param(3, (0, common_1.Query)('desde')),
    __param(4, (0, common_1.Query)('hasta')),
    __param(5, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "pdf", null);
__decorate([
    (0, common_1.Get)('personalizados/pdf'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('tituloViajeId')),
    __param(2, (0, common_1.Query)('empresaId')),
    __param(3, (0, common_1.Query)('vehiculoId')),
    __param(4, (0, common_1.Query)('desde')),
    __param(5, (0, common_1.Query)('hasta')),
    __param(6, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "pdfPersonalizado", null);
__decorate([
    (0, common_1.Get)('personalizados/reporte'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('tituloViajeId')),
    __param(2, (0, common_1.Query)('empresaId')),
    __param(3, (0, common_1.Query)('vehiculoId')),
    __param(4, (0, common_1.Query)('desde')),
    __param(5, (0, common_1.Query)('hasta')),
    __param(6, (0, common_1.Query)('conMonto')),
    __param(7, (0, common_1.Query)('sinChofer')),
    __param(8, (0, common_1.Query)('sinVehiculo')),
    __param(9, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "reportePersonalizado", null);
__decorate([
    (0, common_1.Get)('personalizados/fusion'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('tituloViajeIds')),
    __param(2, (0, common_1.Query)('empresaId')),
    __param(3, (0, common_1.Query)('vehiculoId')),
    __param(4, (0, common_1.Query)('desde')),
    __param(5, (0, common_1.Query)('hasta')),
    __param(6, (0, common_1.Query)('conMonto')),
    __param(7, (0, common_1.Query)('sinChofer')),
    __param(8, (0, common_1.Query)('sinVehiculo')),
    __param(9, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "fusionPersonalizados", null);
__decorate([
    (0, common_1.Get)('sumatoria-tipos'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __param(4, (0, common_1.Query)('tituloViajeIds')),
    __param(5, (0, common_1.Query)('desdeTitulos')),
    __param(6, (0, common_1.Query)('hastaTitulos')),
    __param(7, (0, common_1.Query)('titulo')),
    __param(8, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "sumatoriaTipos", null);
__decorate([
    (0, common_1.Get)('abonos'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "abonos", null);
__decorate([
    (0, common_1.Get)('inventarios/plantilla'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "plantillaInventario", null);
__decorate([
    (0, common_1.Get)('inventarios/inspeccion'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "plantillaInspeccion", null);
__decorate([
    (0, common_1.Get)('etiquetas'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "pdfEtiquetas", null);
__decorate([
    (0, common_1.Get)('etiquetas/:id'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "pdfEtiqueta", null);
__decorate([
    (0, common_1.Get)('inventarios/:id'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "pdfInventario", null);
__decorate([
    (0, common_1.Get)('servicios'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __param(4, (0, common_1.Query)('texto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "servicios", null);
__decorate([
    (0, common_1.Get)('privados/reporte'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __param(4, (0, common_1.Query)('conMonto')),
    __param(5, (0, common_1.Query)('sinChofer')),
    __param(6, (0, common_1.Query)('sinVehiculo')),
    __param(7, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "reportePrivados", null);
__decorate([
    (0, common_1.Get)('reporte'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('empresaId')),
    __param(2, (0, common_1.Query)('vehiculoId')),
    __param(3, (0, common_1.Query)('desde')),
    __param(4, (0, common_1.Query)('hasta')),
    __param(5, (0, common_1.Query)('direccion')),
    __param(6, (0, common_1.Query)('conMonto')),
    __param(7, (0, common_1.Query)('sinChofer')),
    __param(8, (0, common_1.Query)('sinVehiculo')),
    __param(9, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "reporte", null);
__decorate([
    (0, common_1.Get)('nomina/xlsx'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('choferId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "nominaXlsx", null);
__decorate([
    (0, common_1.Get)('nomina/resumen'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('choferId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "nominaResumen", null);
__decorate([
    (0, common_1.Get)('nomina'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('choferId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "nomina", null);
__decorate([
    (0, common_1.Get)('gastos-varios'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('tituloId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "gastosVarios", null);
__decorate([
    (0, common_1.Get)('gastos-impuestos'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('tituloId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "gastosImpuestos", null);
__decorate([
    (0, common_1.Get)('gastos-gasoil'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('vehiculoId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "gastosGasoil", null);
__decorate([
    (0, common_1.Get)('gasoil-estacionario'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('vehiculoId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "gasoilEstacionario", null);
__decorate([
    (0, common_1.Get)('ingresos'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('empresaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "ingresos", null);
__decorate([
    (0, common_1.Get)('servicios-especiales'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('tituloId')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __param(4, (0, common_1.Query)('color')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "serviciosEspecialesPdf", null);
__decorate([
    (0, common_1.Get)('relacion/:tipo'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Param)('tipo')),
    __param(2, (0, common_1.Query)('desde')),
    __param(3, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ExportController.prototype, "relacion", null);
exports.ExportController = ExportController = __decorate([
    (0, common_1.Controller)('api/export'),
    __metadata("design:paramtypes", [export_service_1.ExportService,
        reporte_empresa_service_1.ReporteEmpresaService,
        empresa_repository_1.EmpresaRepository,
        titulo_viaje_repository_1.TituloViajeRepository,
        gastos_varios_service_1.GastosVariosService,
        gastos_impuestos_service_1.GastosImpuestosService,
        gastos_gasoil_service_1.GastosGasoilService,
        gasoil_estacionario_service_1.GasoilEstacionarioService,
        ingresos_service_1.IngresosService,
        relacion_reportes_service_1.RelacionReportesService,
        servicios_especiales_service_1.ServiciosEspecialesService,
        servicios_service_1.ServiciosService,
        inventario_pdf_service_1.InventarioPdfService,
        inspeccion_pdf_service_1.InspeccionPdfService,
        etiqueta_pdf_service_1.EtiquetaPdfService,
        nomina_service_1.NominaService])
], ExportController);
//# sourceMappingURL=export.controller.js.map