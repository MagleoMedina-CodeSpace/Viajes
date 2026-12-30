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
exports.NominaConcepto = void 0;
const typeorm_1 = require("typeorm");
const chofer_entity_1 = require("./chofer.entity");
const epoch_transformer_1 = require("../common/epoch.transformer");
let NominaConcepto = class NominaConcepto {
    id;
    chofer;
    fecha;
    tipo;
    descripcion;
    montoUsd;
};
exports.NominaConcepto = NominaConcepto;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], NominaConcepto.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => chofer_entity_1.Chofer, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'chofer_id' }),
    __metadata("design:type", Object)
], NominaConcepto.prototype, "chofer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', transformer: epoch_transformer_1.epochMs }),
    __metadata("design:type", Date)
], NominaConcepto.prototype, "fecha", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, default: 'extra' }),
    __metadata("design:type", String)
], NominaConcepto.prototype, "tipo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, default: '' }),
    __metadata("design:type", String)
], NominaConcepto.prototype, "descripcion", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'monto_usd', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], NominaConcepto.prototype, "montoUsd", void 0);
exports.NominaConcepto = NominaConcepto = __decorate([
    (0, typeorm_1.Entity)('nomina_conceptos')
], NominaConcepto);
//# sourceMappingURL=nomina-concepto.entity.js.map