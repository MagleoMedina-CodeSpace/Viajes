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
exports.ServicioRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const servicio_entity_1 = require("../domain/servicio.entity");
const gasto_servicio_entity_1 = require("../domain/gasto-servicio.entity");
const dates_1 = require("../common/dates");
const RELATIONS = { empresa: true, gastos: true };
let ServicioRepository = class ServicioRepository {
    repo;
    gastos;
    constructor(repo, gastos) {
        this.repo = repo;
        this.gastos = gastos;
    }
    async buscar(empresaId, desde, hasta, texto) {
        const qb = this.repo
            .createQueryBuilder('s')
            .leftJoinAndSelect('s.empresa', 'empresa')
            .leftJoinAndSelect('s.gastos', 'gastos')
            .orderBy('s.fecha', 'DESC')
            .addOrderBy('s.id', 'DESC');
        if (empresaId != null && Number.isFinite(empresaId) && empresaId > 0) {
            qb.andWhere('s.empresa_id = :empresaId', { empresaId });
        }
        if (desde && hasta) {
            qb.andWhere('s.fecha BETWEEN :desde AND :hasta', {
                desde: (0, dates_1.dateOnlyToMillis)(desde),
                hasta: (0, dates_1.dateOnlyToMillis)(hasta),
            });
        }
        if (texto && texto.trim()) {
            qb.andWhere('s.descripcion LIKE :texto', { texto: `%${texto.trim()}%` });
        }
        return qb.getMany();
    }
    findById(id) {
        return this.repo.findOne({ where: { id }, relations: RELATIONS });
    }
    existsById(id) {
        return this.repo
            .createQueryBuilder('s')
            .where('id = :id', { id })
            .getExists();
    }
    save(servicio) {
        return this.repo.save(servicio);
    }
    async reemplazarGastos(servicio, plan) {
        await this.gastos
            .createQueryBuilder()
            .delete()
            .where('servicio_id = :id', { id: servicio.id })
            .execute();
        for (const g of plan) {
            const gasto = new gasto_servicio_entity_1.GastoServicio();
            gasto.servicio = servicio;
            gasto.monto = g.monto;
            gasto.descripcion = g.descripcion;
            await this.gastos.insert(gasto);
        }
    }
    async deleteById(id) {
        await this.gastos
            .createQueryBuilder()
            .delete()
            .where('servicio_id = :id', { id })
            .execute();
        await this.repo.delete(id);
    }
};
exports.ServicioRepository = ServicioRepository;
exports.ServicioRepository = ServicioRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(servicio_entity_1.Servicio)),
    __param(1, (0, typeorm_1.InjectRepository)(gasto_servicio_entity_1.GastoServicio)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ServicioRepository);
//# sourceMappingURL=servicio.repository.js.map