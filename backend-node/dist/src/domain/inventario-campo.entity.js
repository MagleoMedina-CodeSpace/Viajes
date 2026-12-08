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
exports.InventarioCampo = void 0;
const typeorm_1 = require("typeorm");
const inventario_entity_1 = require("./inventario.entity");
let InventarioCampo = class InventarioCampo {
    id;
    inventario;
    titulo;
    descripcion;
    orden;
};
exports.InventarioCampo = InventarioCampo;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], InventarioCampo.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => inventario_entity_1.Inventario, (inventario) => inventario.campos, {
        nullable: false,
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'inventario_id' }),
    __metadata("design:type", inventario_entity_1.Inventario)
], InventarioCampo.prototype, "inventario", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], InventarioCampo.prototype, "titulo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], InventarioCampo.prototype, "descripcion", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], InventarioCampo.prototype, "orden", void 0);
exports.InventarioCampo = InventarioCampo = __decorate([
    (0, typeorm_1.Entity)('inventario_campos')
], InventarioCampo);
//# sourceMappingURL=inventario-campo.entity.js.map