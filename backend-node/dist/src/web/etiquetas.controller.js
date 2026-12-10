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
exports.EtiquetasController = exports.EtiquetaRequest = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const etiqueta_mantenimiento_entity_1 = require("../domain/etiqueta-mantenimiento.entity");
const etiqueta_mantenimiento_repository_1 = require("../repo/etiqueta-mantenimiento.repository");
const vehiculo_repository_1 = require("../repo/vehiculo.repository");
const serialize_1 = require("../common/serialize");
const dates_1 = require("../common/dates");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
class EtiquetaRequest {
    vehiculoId;
    fecha;
    kilometraje;
    proximoKm;
    aceiteMarca;
    filtroAceite;
    filtroAire;
    filtroGasoil;
}
exports.EtiquetaRequest = EtiquetaRequest;
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'El vehículo es obligatorio' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "vehiculoId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La fecha es obligatoria' }),
    __metadata("design:type", String)
], EtiquetaRequest.prototype, "fecha", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El kilometraje debe ser numérico' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "kilometraje", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El próximo cambio debe ser numérico' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "proximoKm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100, { message: 'La marca del aceite admite hasta 100 caracteres' }),
    __metadata("design:type", String)
], EtiquetaRequest.prototype, "aceiteMarca", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El km del filtro de aceite debe ser numérico' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "filtroAceite", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El km del filtro de aire debe ser numérico' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "filtroAire", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El km del filtro de gasoil debe ser numérico' }),
    __metadata("design:type", Number)
], EtiquetaRequest.prototype, "filtroGasoil", void 0);
let EtiquetasController = class EtiquetasController {
    repo;
    vehiculos;
    constructor(repo, vehiculos) {
        this.repo = repo;
        this.vehiculos = vehiculos;
    }
    listar(vehiculoId) {
        const id = vehiculoId ? Number(vehiculoId) : null;
        return this.repo.buscar(id).then((lista) => lista.map(serialize_1.etiquetaJson));
    }
    async detalle(id) {
        const etiqueta = await this.repo.findById(id);
        if (!etiqueta)
            throw new api_exception_1.ApiException(404, 'Etiqueta no encontrada');
        return (0, serialize_1.etiquetaJson)(etiqueta);
    }
    crear(req) {
        return this.guardar(new etiqueta_mantenimiento_entity_1.EtiquetaMantenimiento(), req);
    }
    async actualizar(id, req) {
        const etiqueta = await this.repo.findById(id);
        if (!etiqueta)
            throw new api_exception_1.ApiException(404, 'Etiqueta no encontrada');
        return this.guardar(etiqueta, req);
    }
    async eliminar(id) {
        if (!(await this.repo.existsById(id))) {
            throw new api_exception_1.ApiException(404, 'Etiqueta no encontrada');
        }
        await this.repo.deleteById(id);
    }
    async guardar(etiqueta, req) {
        if (!req.fecha || !FECHA.test(req.fecha)) {
            throw new api_exception_1.ApiValidationException({ fecha: 'Formato de fecha inválido (AAAA-MM-DD)' });
        }
        const idVehiculo = Number(req.vehiculoId);
        if (!Number.isFinite(idVehiculo) || idVehiculo <= 0) {
            throw new api_exception_1.ApiValidationException({ vehiculoId: 'Seleccione un vehículo' });
        }
        const vehiculo = await this.vehiculos.findById(idVehiculo);
        if (!vehiculo)
            throw new api_exception_1.ApiException(404, 'Vehículo no encontrado');
        etiqueta.vehiculo = vehiculo;
        etiqueta.fecha = new Date((0, dates_1.dateOnlyToMillis)(req.fecha));
        etiqueta.kilometraje = this.numero(req.kilometraje, 'kilometraje');
        etiqueta.proximoKm = this.numero(req.proximoKm, 'proximoKm');
        etiqueta.aceiteMarca = this.texto(req.aceiteMarca);
        etiqueta.filtroAceite = this.numero(req.filtroAceite, 'filtroAceite');
        etiqueta.filtroAire = this.numero(req.filtroAire, 'filtroAire');
        etiqueta.filtroGasoil = this.numero(req.filtroGasoil, 'filtroGasoil');
        return this.repo.save(etiqueta).then(serialize_1.etiquetaJson);
    }
    numero(valor, campo) {
        const numero = Number(valor ?? 0);
        if (!Number.isFinite(numero) || numero < 0) {
            throw new api_exception_1.ApiValidationException({ [campo]: 'Debe ser un número mayor o igual a 0' });
        }
        return numero;
    }
    texto(valor) {
        const limpio = String(valor ?? '').trim();
        return limpio || null;
    }
};
exports.EtiquetasController = EtiquetasController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('vehiculoId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EtiquetasController.prototype, "listar", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EtiquetasController.prototype, "detalle", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [EtiquetaRequest]),
    __metadata("design:returntype", void 0)
], EtiquetasController.prototype, "crear", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, EtiquetaRequest]),
    __metadata("design:returntype", Promise)
], EtiquetasController.prototype, "actualizar", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EtiquetasController.prototype, "eliminar", null);
exports.EtiquetasController = EtiquetasController = __decorate([
    (0, common_1.Controller)('api/etiquetas'),
    __metadata("design:paramtypes", [etiqueta_mantenimiento_repository_1.EtiquetaMantenimientoRepository,
        vehiculo_repository_1.VehiculoRepository])
], EtiquetasController);
//# sourceMappingURL=etiquetas.controller.js.map