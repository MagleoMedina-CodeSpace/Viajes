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
    retrovisor;
    retrovisorObs;
    cajaHerramientas;
    cajaHerramientasObs;
    lucesDireccionales;
    lucesDireccionalesObs;
    faros;
    farosObs;
    lucesTraseras;
    lucesTraserasObs;
    aceiteFecha;
    aceiteObs;
    filtroFecha;
    filtroObs;
    cintaAmarre;
    cintaAmarreObs;
    cauchoRepuesto;
    cauchoRepuestoObs;
    palancaRueda;
    palancaRuedaObs;
    lucesLaterales;
    lucesLateralesObs;
    reproductor;
    reproductorObs;
    lucesInternas;
    lucesInternasObs;
    manillas;
    manillasObs;
    elevavidrios;
    elevavidriosObs;
    trampaAgua;
    trampaAguaObs;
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
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "retrovisor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'retrovisor_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "retrovisorObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'caja_herramientas', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "cajaHerramientas", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'caja_herramientas_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "cajaHerramientasObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_direccionales', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "lucesDireccionales", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_direccionales_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lucesDireccionalesObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "faros", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'faros_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "farosObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_traseras', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "lucesTraseras", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_traseras_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lucesTraserasObs", void 0);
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
    (0, typeorm_1.Column)({ name: 'cinta_amarre', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "cintaAmarre", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cinta_amarre_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "cintaAmarreObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'caucho_repuesto', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "cauchoRepuesto", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'caucho_repuesto_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "cauchoRepuestoObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'palanca_rueda', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "palancaRueda", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'palanca_rueda_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "palancaRuedaObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_laterales', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "lucesLaterales", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_laterales_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lucesLateralesObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "reproductor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reproductor_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "reproductorObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_internas', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "lucesInternas", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'luces_internas_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "lucesInternasObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "manillas", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'manillas_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "manillasObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "elevavidrios", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'elevavidrios_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "elevavidriosObs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'trampa_agua', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Inventario.prototype, "trampaAgua", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'trampa_agua_obs', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], Inventario.prototype, "trampaAguaObs", void 0);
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