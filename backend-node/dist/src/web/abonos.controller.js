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
exports.AbonosController = exports.AbonoRequest = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const abono_entity_1 = require("../domain/abono.entity");
const abono_repository_1 = require("../repo/abono.repository");
const empresa_repository_1 = require("../repo/empresa.repository");
const servicio_repository_1 = require("../repo/servicio.repository");
const viaje_repository_1 = require("../repo/viaje.repository");
const serialize_1 = require("../common/serialize");
const dates_1 = require("../common/dates");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
class AbonoRequest {
    empresaId;
    fecha;
    referencia;
    montoUsd;
}
exports.AbonoRequest = AbonoRequest;
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'La empresa es obligatoria' }),
    __metadata("design:type", Number)
], AbonoRequest.prototype, "empresaId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La fecha es obligatoria' }),
    __metadata("design:type", String)
], AbonoRequest.prototype, "fecha", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La referencia bancaria es obligatoria' }),
    (0, class_validator_1.MaxLength)(100, { message: 'La referencia admite hasta 100 caracteres' }),
    __metadata("design:type", String)
], AbonoRequest.prototype, "referencia", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'El monto debe ser numérico' }),
    __metadata("design:type", Number)
], AbonoRequest.prototype, "montoUsd", void 0);
let AbonosController = class AbonosController {
    viajeRepo;
    empresaRepo;
    abonoRepo;
    servicioRepo;
    constructor(viajeRepo, empresaRepo, abonoRepo, servicioRepo) {
        this.viajeRepo = viajeRepo;
        this.empresaRepo = empresaRepo;
        this.abonoRepo = abonoRepo;
        this.servicioRepo = servicioRepo;
    }
    async resumen(empresaId, desde, hasta) {
        const id = Number(empresaId);
        if (!Number.isFinite(id) || id <= 0) {
            throw new api_exception_1.ApiException(400, 'Seleccione una empresa');
        }
        if (!desde || !hasta || !FECHA.test(desde) || !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Indique la fecha de inicio y la fecha de fin');
        }
        if (hasta < desde) {
            throw new api_exception_1.ApiException(400, 'La fecha de fin no puede ser anterior a la de inicio');
        }
        const empresa = await this.empresaRepo.findById(id);
        if (!empresa)
            throw new api_exception_1.ApiException(404, 'Empresa no encontrada');
        const [deuda, abonos, origenes, servicios] = await Promise.all([
            this.viajeRepo.resumenDeuda(id, desde, hasta),
            this.abonoRepo.buscar(id, desde, hasta),
            this.viajeRepo.titulosDelRango(id, desde, hasta),
            this.servicioRepo.buscar(id, desde, hasta),
        ]);
        const totalAbonos = (0, dates_1.round2)(abonos.reduce((s, a) => s + Number(a.montoUsd ?? 0), 0));
        const totalServicios = (0, dates_1.round2)(servicios.reduce((s, x) => s + Number(x.montoUsd ?? 0), 0));
        const deudaUsd = (0, dates_1.round2)(deuda.totalUsd + totalServicios);
        return {
            empresaId: id,
            empresa: empresa.nombre,
            desde,
            hasta,
            cantidad: deuda.cantidad,
            cantidadNormales: deuda.cantidad - deuda.cantidadPersonalizados,
            cantidadPersonalizados: deuda.cantidadPersonalizados,
            totalUsd: deuda.totalUsd,
            totalServicios,
            deudaUsd,
            totalAbonos,
            saldoUsd: (0, dates_1.round2)(deudaUsd - totalAbonos),
            porTipo: deuda.porTipo,
            servicios: servicios.map((s) => ({
                id: s.id,
                fecha: s.fecha == null ? undefined : (0, dates_1.toIsoDate)(s.fecha),
                descripcion: s.descripcion,
                montoUsd: Number(s.montoUsd ?? 0),
            })),
            abonos: abonos.map(serialize_1.abonoJson),
            origenes,
        };
    }
    async registrar(req) {
        const empresa = await this.empresa(req.empresaId);
        this.validarFecha(req.fecha);
        const referencia = String(req.referencia ?? '').trim();
        if (!referencia) {
            throw new api_exception_1.ApiValidationException({
                referencia: 'La referencia bancaria es obligatoria',
            });
        }
        const monto = Number(req.montoUsd);
        if (!Number.isFinite(monto) || monto <= 0) {
            throw new api_exception_1.ApiValidationException({ montoUsd: 'El monto debe ser mayor que 0' });
        }
        const abono = new abono_entity_1.Abono();
        abono.empresa = empresa;
        abono.fecha = new Date((0, dates_1.dateOnlyToMillis)(req.fecha));
        abono.referencia = referencia;
        abono.montoUsd = (0, dates_1.round2)(monto);
        return (0, serialize_1.abonoJson)(await this.abonoRepo.save(abono));
    }
    async eliminar(id) {
        if (!(await this.abonoRepo.existsById(id))) {
            throw new api_exception_1.ApiException(404, 'Abono no encontrado');
        }
        await this.abonoRepo.deleteById(id);
    }
    async empresa(id) {
        if (!Number.isFinite(id) || id <= 0) {
            throw new api_exception_1.ApiValidationException({ empresaId: 'Seleccione una empresa' });
        }
        const empresa = await this.empresaRepo.findById(id);
        if (!empresa)
            throw new api_exception_1.ApiException(404, 'Empresa no encontrada');
        return empresa;
    }
    validarFecha(fecha) {
        if (!fecha || !FECHA.test(fecha)) {
            throw new api_exception_1.ApiValidationException({
                fecha: 'Formato de fecha inválido (AAAA-MM-DD)',
            });
        }
    }
};
exports.AbonosController = AbonosController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('empresaId')),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AbonosController.prototype, "resumen", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AbonoRequest]),
    __metadata("design:returntype", Promise)
], AbonosController.prototype, "registrar", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AbonosController.prototype, "eliminar", null);
exports.AbonosController = AbonosController = __decorate([
    (0, common_1.Controller)('api/abonos'),
    __metadata("design:paramtypes", [viaje_repository_1.ViajeRepository,
        empresa_repository_1.EmpresaRepository,
        abono_repository_1.AbonoRepository,
        servicio_repository_1.ServicioRepository])
], AbonosController);
//# sourceMappingURL=abonos.controller.js.map