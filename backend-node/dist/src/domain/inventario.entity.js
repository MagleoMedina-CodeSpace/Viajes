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
exports.Inventario = void 0;
const typeorm_1 = require("typeorm");
const vehiculo_entity_1 = require("./vehiculo.entity");
const inventario_campo_entity_1 = require("./inventario-campo.entity");
const epoch_transformer_1 = require("../common/epoch.transformer");
let Inventario = class Inventario {
    id;
    vehiculo;
    fecha;
    kilometraje;
    cauchosPct;
    cauchosObs;
    bateriaPct;
    bateriaObs;
    lucesPct;
    lucesObs;
    airePct;
    aireObs;
    gato;
    gatoObs;
    triangulo;
    trianguloObs;
    papeles;
    papelesObs;
    lona;
    lonaObs;
    extintor;
    extintorObs;
    aceiteFecha;
    aceiteObs;
    filtroFecha;
    filtroObs;
    observaciones;
    campos;
};
exports.Inventario = Inventario;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Inventario.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vehiculo_entity_1.Vehiculo, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'vehiculo_id' }),
    __metadata("design:type", vehiculo_entity_1.Vehiculo)
], Inventario.prototype, "vehiculo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Date)
], Inventario.prototype, "fecha", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: true }),
    __metadata("design:type", Number)
], Inventario.prototype, "kilometraje", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cauchos_pct', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Inventario.prototype, "cauchosPct", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cauchos_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "cauchosObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'bateria_pct', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Inventario.prototype, "bateriaPct", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'bateria_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "bateriaObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_pct', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Inventario.prototype, "lucesPct", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lucesObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'aire_pct', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Inventario.prototype, "airePct", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'aire_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "aireObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "gato", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'gato_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "gatoObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "triangulo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'triangulo_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "trianguloObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "papeles", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'papeles_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "papelesObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "lona", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lona_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lonaObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "extintor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'extintor_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "extintorObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'aceite_fecha', type: 'integer', nullable: true, transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Object)
], Inventario.prototype, "aceiteFecha", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'aceite_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "aceiteObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'filtro_fecha', type: 'integer', nullable: true, transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Object)
], Inventario.prototype, "filtroFecha", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'filtro_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "filtroObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "observaciones", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => inventario_campo_entity_1.InventarioCampo, (campo) => campo.inventario),
    __metadata("design:type", Array)
], Inventario.prototype, "campos", void 0);
exports.Inventario = Inventario = __decorate([
    (0, typeorm_1.Entity)('inventarios')
], Inventario);
//# sourceMappingURL=inventario.entity.js.map