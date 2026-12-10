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
exports.EtiquetaMantenimiento = void 0;
const typeorm_1 = require("typeorm");
const vehiculo_entity_1 = require("./vehiculo.entity");
const epoch_transformer_1 = require("../common/epoch.transformer");
let EtiquetaMantenimiento = class EtiquetaMantenimiento {
    id;
    vehiculo;
    fecha;
    kilometraje;
    proximoKm;
    aceiteMarca;
    filtroAceite;
    filtroAire;
    filtroGasoil;
};
exports.EtiquetaMantenimiento = EtiquetaMantenimiento;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vehiculo_entity_1.Vehiculo, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'vehiculo_id' }),
    __metadata("design:type", vehiculo_entity_1.Vehiculo)
], EtiquetaMantenimiento.prototype, "vehiculo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Date)
], EtiquetaMantenimiento.prototype, "fecha", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', default: 0 }),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "kilometraje", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'proximo_km', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "proximoKm", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'aceite_marca', type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", Object)
], EtiquetaMantenimiento.prototype, "aceiteMarca", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'filtro_aceite', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "filtroAceite", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'filtro_aire', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "filtroAire", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'filtro_gasoil', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], EtiquetaMantenimiento.prototype, "filtroGasoil", void 0);
exports.EtiquetaMantenimiento = EtiquetaMantenimiento = __decorate([
    (0, typeorm_1.Entity)('etiquetas_mantenimiento')
], EtiquetaMantenimiento);
//# sourceMappingURL=etiqueta-mantenimiento.entity.js.map