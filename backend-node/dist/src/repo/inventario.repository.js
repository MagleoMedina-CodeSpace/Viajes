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
exports.InventarioRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const inventario_entity_1 = require("../domain/inventario.entity");
const inventario_campo_entity_1 = require("../domain/inventario-campo.entity");
const dates_1 = require("../common/dates");
let InventarioRepository = class InventarioRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    buscar(vehiculoId, desde, hasta) {
        const qb = this.repo
            .createQueryBuilder('i')
            .leftJoinAndSelect('i.vehiculo', 'vehiculo')
            .leftJoinAndSelect('i.campos', 'campos')
            .orderBy('i.fecha', 'DESC')
            .addOrderBy('i.id', 'DESC');
        if (vehiculoId != null && Number.isFinite(vehiculoId) && vehiculoId > 0) {
            qb.andWhere('i.vehiculo_id = :vehiculoId', { vehiculoId });
        }
        if (desde && hasta) {
            qb.andWhere('i.fecha BETWEEN :desde AND :hasta', {
                desde: (0, dates_1.dateOnlyToMillis)(desde),
                hasta: (0, dates_1.dateOnlyToMillis)(hasta),
            });
        }
        return qb.getMany();
    }
    findById(id) {
        return this.repo.findOne({
            where: { id },
            relations: { vehiculo: true, campos: true },
        });
    }
    existsById(id) {
        return this.repo.createQueryBuilder('i').where('id = :id', { id }).getExists();
    }
    async guardar(inventario, campos) {
        const base = await this.repo.save(inventario);
        await this.repo.manager
            .createQueryBuilder()
            .delete()
            .from(inventario_campo_entity_1.InventarioCampo)
            .where('inventario_id = :id', { id: base.id })
            .execute();
        if (campos.length) {
            const filas = campos.map((c, indice) => {
                const fila = new inventario_campo_entity_1.InventarioCampo();
                fila.inventario = base;
                fila.titulo = c.titulo;
                fila.descripcion = c.descripcion ?? null;
                fila.orden = c.orden ?? indice;
                return fila;
            });
            await this.repo.manager.save(filas);
        }
        return (await this.findById(base.id));
    }
    async deleteById(id) {
        await this.repo.manager
            .createQueryBuilder()
            .delete()
            .from(inventario_campo_entity_1.InventarioCampo)
            .where('inventario_id = :id', { id })
            .execute();
        await this.repo.delete(id);
    }
};
exports.InventarioRepository = InventarioRepository;
exports.InventarioRepository = InventarioRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(inventario_entity_1.Inventario)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InventarioRepository);
//# sourceMappingURL=inventario.repository.js.map