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
exports.ServiciosController = exports.ServicioRequest = exports.GastoServicioRequest = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const servicio_entity_1 = require("../domain/servicio.entity");
const servicio_repository_1 = require("../repo/servicio.repository");
const empresa_repository_1 = require("../repo/empresa.repository");
const serialize_1 = require("../common/serialize");
const dates_1 = require("../common/dates");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
class GastoServicioRequest {
    monto;
    descripcion;
}
exports.GastoServicioRequest = GastoServicioRequest;
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'El monto del gasto debe ser numérico' }),
    __metadata("design:type", Number)
], GastoServicioRequest.prototype, "monto", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(200, { message: 'La descripción del gasto admite hasta 200 caracteres' }),
    __metadata("design:type", String)
], GastoServicioRequest.prototype, "descripcion", void 0);
class ServicioRequest {
    empresaId;
    fecha;
    descripcion;
    montoUsd;
    tasa;
    gastos;
}
exports.ServicioRequest = ServicioRequest;
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'La empresa es obligatoria' }),
    __metadata("design:type", Number)
], ServicioRequest.prototype, "empresaId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La fecha es obligatoria' }),
    __metadata("design:type", String)
], ServicioRequest.prototype, "fecha", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La descripción es obligatoria' }),
    (0, class_validator_1.MaxLength)(200, { message: 'La descripción admite hasta 200 caracteres' }),
    __metadata("design:type", String)
], ServicioRequest.prototype, "descripcion", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'El monto debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioRequest.prototype, "montoUsd", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'La tasa debe ser numérica' }),
    __metadata("design:type", Number)
], ServicioRequest.prototype, "tasa", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ServicioRequest.prototype, "gastos", void 0);
let ServiciosController = class ServiciosController {
    repo;
    empresaRepo;
    constructor(repo, empresaRepo) {
        this.repo = repo;
        this.empresaRepo = empresaRepo;
    }
    listar(empresaId, desde, hasta, texto) {
        this.validarFechas(desde, hasta);
        const id = empresaId ? Number(empresaId) : null;
        return this.repo.buscar(id, desde, hasta, texto).then((lista) => lista.map(serialize_1.servicioJson));
    }
    crear(req) {
        return this.guardar(new servicio_entity_1.Servicio(), req).then(serialize_1.servicioJson);
    }
    actualizar(id, req) {
        return this.repo.findById(id).then((servicio) => {
            if (!servicio)
                throw new api_exception_1.ApiException(404, 'Servicio no encontrado');
            return this.guardar(servicio, req).then(serialize_1.servicioJson);
        });
    }
    async eliminar(id) {
        if (!(await this.repo.existsById(id))) {
            throw new api_exception_1.ApiException(404, 'Servicio no encontrado');
        }
        await this.repo.deleteById(id);
    }
    async guardar(servicio, req) {
        this.validarFecha(req.fecha);
        const descripcion = String(req.descripcion ?? '').trim();
        if (!descripcion) {
            throw new api_exception_1.ApiValidationException({ descripcion: 'La descripción es obligatoria' });
        }
        const monto = Number(req.montoUsd);
        if (!Number.isFinite(monto) || monto <= 0) {
            throw new api_exception_1.ApiValidationException({ montoUsd: 'El monto debe ser mayor que 0' });
        }
        const empresa = await this.empresa(req.empresaId);
        const plan = [];
        for (const g of req.gastos ?? []) {
            const gastoMonto = Number(g?.monto);
            if (!Number.isFinite(gastoMonto) || gastoMonto <= 0) {
                throw new api_exception_1.ApiValidationException({
                    gastos: 'Cada gasto necesita un monto mayor que 0',
                });
            }
            const desc = String(g.descripcion ?? '').trim();
            if (!desc) {
                throw new api_exception_1.ApiValidationException({ gastos: 'Cada gasto necesita una descripción' });
            }
            plan.push({ monto: (0, dates_1.round2)(gastoMonto), descripcion: desc });
        }
        servicio.empresa = empresa;
        servicio.fecha = new Date((0, dates_1.dateOnlyToMillis)(req.fecha));
        servicio.descripcion = descripcion;
        servicio.montoUsd = (0, dates_1.round2)(monto);
        servicio.tasa = Number(req.tasa) || 0;
        const guardado = await this.repo.save(servicio);
        await this.repo.reemplazarGastos(guardado, plan);
        return (await this.repo.findById(guardado.id));
    }
    validarFechas(desde, hasta) {
        for (const f of [desde, hasta]) {
            if (f && !FECHA.test(f)) {
                throw new api_exception_1.ApiException(400, 'Fecha invalida: se espera YYYY-MM-DD');
            }
        }
    }
    validarFecha(fecha) {
        if (!fecha || !FECHA.test(fecha)) {
            throw new api_exception_1.ApiValidationException({
                fecha: 'Formato de fecha inválido (AAAA-MM-DD)',
            });
        }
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
};
exports.ServiciosController = ServiciosController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('empresaId')),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __param(3, (0, common_1.Query)('texto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], ServiciosController.prototype, "listar", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ServicioRequest]),
    __metadata("design:returntype", void 0)
], ServiciosController.prototype, "crear", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ServicioRequest]),
    __metadata("design:returntype", void 0)
], ServiciosController.prototype, "actualizar", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ServiciosController.prototype, "eliminar", null);
exports.ServiciosController = ServiciosController = __decorate([
    (0, common_1.Controller)('api/servicios'),
    __metadata("design:paramtypes", [servicio_repository_1.ServicioRepository,
        empresa_repository_1.EmpresaRepository])
], ServiciosController);
//# sourceMappingURL=servicios.controller.js.map