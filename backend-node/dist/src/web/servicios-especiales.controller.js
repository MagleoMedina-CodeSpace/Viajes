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
exports.ServicioEspecialController = exports.ServicioEspecialRequest = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const servicio_especial_entity_1 = require("../domain/servicio-especial.entity");
const servicio_especial_repository_1 = require("../repo/servicio-especial.repository");
const titulo_servicio_repository_1 = require("../repo/titulo-servicio.repository");
const vehiculo_repository_1 = require("../repo/vehiculo.repository");
const chofer_repository_1 = require("../repo/chofer.repository");
const serialize_1 = require("../common/serialize");
const dates_1 = require("../common/dates");
const servicios_especiales_builder_1 = require("../service/servicios-especiales.builder");
const api_exception_1 = require("./api-exception");
const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
class ServicioEspecialRequest {
    tituloServicioId;
    vehiculoId;
    choferId;
    fecha;
    tasa;
    pagoContratadoUsd;
    pagoChoferBs;
    pagoChoferPorcentaje;
    litros;
    gastoCombustibleBs;
    peajesBs;
    caleta;
    precioLitroGasoil;
    pagoViajesUsd;
}
exports.ServicioEspecialRequest = ServicioEspecialRequest;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)({ message: 'El título del servicio es obligatorio' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "tituloServicioId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)({ message: 'El vehículo es obligatorio' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "vehiculoId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)({ message: 'El chofer es obligatorio' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "choferId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La fecha es obligatoria' }),
    __metadata("design:type", String)
], ServicioEspecialRequest.prototype, "fecha", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'La tasa debe ser numérica' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "tasa", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El pago contratado debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "pagoContratadoUsd", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El pago al chofer debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "pagoChoferBs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El porcentaje de pago chofer debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "pagoChoferPorcentaje", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'Los litros deben ser numéricos' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "litros", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El gasto de combustible debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "gastoCombustibleBs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'Los peajes deben ser numéricos' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "peajesBs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'La caleta debe ser numérica' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "caleta", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El precio por litro de gasoil debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "precioLitroGasoil", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El pago de viajes debe ser numérico' }),
    __metadata("design:type", Number)
], ServicioEspecialRequest.prototype, "pagoViajesUsd", void 0);
let ServicioEspecialController = class ServicioEspecialController {
    repo;
    titulos;
    vehiculos;
    choferes;
    constructor(repo, titulos, vehiculos, choferes) {
        this.repo = repo;
        this.titulos = titulos;
        this.vehiculos = vehiculos;
        this.choferes = choferes;
    }
    buscar(tituloId, desde, hasta) {
        const id = tituloId ? Number(tituloId) : null;
        return this.repo.buscar(id, desde, hasta).then((lista) => lista.map(serialize_1.servicioEspecialJson));
    }
    async detalle(id) {
        const servicio = await this.repo.findById(id);
        if (!servicio)
            throw new api_exception_1.ApiException(404, 'Servicio especial no encontrado');
        return (0, serialize_1.servicioEspecialJson)(servicio);
    }
    async crear(req) {
        const campos = {};
        if (req.tituloServicioId == null)
            campos.tituloServicioId = 'El título del servicio es obligatorio';
        if (req.vehiculoId == null)
            campos.vehiculoId = 'El vehículo es obligatorio';
        if (req.choferId == null)
            campos.choferId = 'El chofer es obligatorio';
        if (Object.keys(campos).length)
            throw new api_exception_1.ApiValidationException(campos);
        this.validarFecha(req.fecha);
        const servicio = new servicio_especial_entity_1.ServicioEspecial();
        await this.asignarRelaciones(servicio, req);
        this.aplicar(servicio, req);
        return this.repo.save(servicio).then(serialize_1.servicioEspecialJson);
    }
    async actualizar(id, req) {
        const servicio = await this.repo.findById(id);
        if (!servicio)
            throw new api_exception_1.ApiException(404, 'Servicio especial no encontrado');
        this.validarFecha(req.fecha);
        await this.asignarRelaciones(servicio, req);
        this.aplicar(servicio, req);
        return this.repo.save(servicio).then(serialize_1.servicioEspecialJson);
    }
    async eliminar(id) {
        if (!(await this.repo.findById(id))) {
            throw new api_exception_1.ApiException(404, 'Servicio especial no encontrado');
        }
        await this.repo.deleteById(id);
    }
    async asignarRelaciones(servicio, req) {
        if (req.tituloServicioId != null) {
            const titulo = await this.titulos.findById(req.tituloServicioId);
            if (!titulo)
                throw new api_exception_1.ApiException(404, 'Título de servicio especial no encontrado');
            servicio.tituloServicio = titulo;
        }
        if (req.vehiculoId != null) {
            const vehiculo = await this.vehiculos.findById(req.vehiculoId);
            if (!vehiculo)
                throw new api_exception_1.ApiException(404, 'Vehículo no encontrado');
            servicio.vehiculo = vehiculo;
        }
        if (req.choferId != null) {
            const chofer = await this.choferes.findById(req.choferId);
            if (!chofer)
                throw new api_exception_1.ApiException(404, 'Chofer no encontrado');
            servicio.chofer = chofer;
        }
    }
    aplicar(servicio, req) {
        servicio.fecha = new Date((0, dates_1.dateOnlyToMillis)(req.fecha));
        if (req.tasa !== undefined)
            servicio.tasa = Number(req.tasa) || 0;
        if (req.pagoContratadoUsd !== undefined) {
            servicio.pagoContratadoUsd = Number(req.pagoContratadoUsd) || 0;
        }
        if (req.pagoChoferBs !== undefined)
            servicio.pagoChoferBs = Number(req.pagoChoferBs) || 0;
        if (req.pagoChoferPorcentaje !== undefined) {
            const pct = Number(req.pagoChoferPorcentaje);
            if (pct !== 0 && (!Number.isFinite(pct) || pct < 1 || pct > 100)) {
                throw new api_exception_1.ApiValidationException({
                    pagoChoferPorcentaje: 'El porcentaje debe estar entre 1 y 100',
                });
            }
            servicio.pagoChoferPorcentaje = pct === 0 ? 0 : Math.round((pct + Number.EPSILON) * 100) / 100;
        }
        if (req.litros !== undefined)
            servicio.litros = Number(req.litros) || 0;
        if (req.gastoCombustibleBs !== undefined) {
            servicio.gastoCombustibleBs = Number(req.gastoCombustibleBs) || 0;
        }
        if (req.peajesBs !== undefined)
            servicio.peajesBs = Number(req.peajesBs) || 0;
        if (req.caleta !== undefined)
            servicio.caleta = Number(req.caleta) || 0;
        if (req.precioLitroGasoil !== undefined) {
            servicio.precioLitroGasoil = Number(req.precioLitroGasoil) || 0;
        }
        if (req.pagoViajesUsd !== undefined) {
            servicio.pagoViajesUsd = Number(req.pagoViajesUsd) || 0;
        }
        if ((servicio.pagoChoferPorcentaje ?? 0) > 0) {
            const tasa = servicio.tasa ?? 0;
            const baseBs = servicio.pagoViajesUsd * tasa -
                servicio.pagoContratadoUsd * tasa -
                servicio.gastoCombustibleBs -
                servicio.peajesBs -
                (servicio.caleta ?? 0);
            servicio.pagoChoferBs = (0, dates_1.round2)((baseBs * servicio.pagoChoferPorcentaje) / 100);
        }
        const totales = (0, servicios_especiales_builder_1.calcularTotales)(servicio);
        servicio.totalBsGastos = totales.totalBsGastos;
        servicio.totalUsdGastos = totales.totalUsdGastos;
        servicio.totalMenosGastos = totales.totalMenosGastos;
    }
    validarFecha(fecha) {
        if (!fecha || !FECHA_ISO.test(fecha)) {
            throw new api_exception_1.ApiValidationException({ fecha: 'Formato de fecha inválido (AAAA-MM-DD)' });
        }
    }
};
exports.ServicioEspecialController = ServicioEspecialController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('tituloId')),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ServicioEspecialController.prototype, "buscar", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ServicioEspecialController.prototype, "detalle", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ServicioEspecialRequest]),
    __metadata("design:returntype", Promise)
], ServicioEspecialController.prototype, "crear", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ServicioEspecialRequest]),
    __metadata("design:returntype", Promise)
], ServicioEspecialController.prototype, "actualizar", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ServicioEspecialController.prototype, "eliminar", null);
exports.ServicioEspecialController = ServicioEspecialController = __decorate([
    (0, common_1.Controller)('api/servicios-especiales'),
    __metadata("design:paramtypes", [servicio_especial_repository_1.ServicioEspecialRepository,
        titulo_servicio_repository_1.TituloServicioRepository,
        vehiculo_repository_1.VehiculoRepository,
        chofer_repository_1.ChoferRepository])
], ServicioEspecialController);
//# sourceMappingURL=servicios-especiales.controller.js.map