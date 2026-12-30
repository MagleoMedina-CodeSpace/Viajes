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
exports.ServicioEspecial = void 0;
const typeorm_1 = require("typeorm");
const chofer_entity_1 = require("./chofer.entity");
const titulo_servicio_entity_1 = require("./titulo-servicio.entity");
const vehiculo_entity_1 = require("./vehiculo.entity");
const epoch_transformer_1 = require("../common/epoch.transformer");
let ServicioEspecial = class ServicioEspecial {
    id;
    tituloServicio;
    fecha;
    vehiculo;
    chofer;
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
    totalBsGastos;
    totalUsdGastos;
    totalMenosGastos;
};
exports.ServicioEspecial = ServicioEspecial;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => titulo_servicio_entity_1.TituloServicio, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'titulo_servicio_id' }),
    __metadata("design:type", titulo_servicio_entity_1.TituloServicio)
], ServicioEspecial.prototype, "tituloServicio", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Date)
], ServicioEspecial.prototype, "fecha", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vehiculo_entity_1.Vehiculo, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'vehiculo_id' }),
    __metadata("design:type", vehiculo_entity_1.Vehiculo)
], ServicioEspecial.prototype, "vehiculo", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => chofer_entity_1.Chofer, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'chofer_id' }),
    __metadata("design:type", chofer_entity_1.Chofer)
], ServicioEspecial.prototype, "chofer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "tasa", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pago_contratado_usd', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "pagoContratadoUsd", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pago_chofer_bs', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "pagoChoferBs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pago_chofer_porcentaje', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "pagoChoferPorcentaje", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "litros", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'gasto_combustible_bs', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "gastoCombustibleBs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'peajes_bs', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "peajesBs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "caleta", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'precio_litro_gasoil', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "precioLitroGasoil", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pago_viajes_usd', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "pagoViajesUsd", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_bs_gastos', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "totalBsGastos", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_usd_gastos', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "totalUsdGastos", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_menos_gastos', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], ServicioEspecial.prototype, "totalMenosGastos", void 0);
exports.ServicioEspecial = ServicioEspecial = __decorate([
    (0, typeorm_1.Entity)('servicios_especiales')
], ServicioEspecial);
//# sourceMappingURL=servicio-especial.entity.js.map