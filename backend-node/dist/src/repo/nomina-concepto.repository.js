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
exports.NominaConceptoRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nomina_concepto_entity_1 = require("../domain/nomina-concepto.entity");
const dates_1 = require("../common/dates");
let NominaConceptoRepository = class NominaConceptoRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    buscar(desde, hasta) {
        const qb = this.repo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.chofer', 'chofer')
            .orderBy('c.fecha', 'ASC')
            .addOrderBy('c.id', 'ASC');
        if (desde)
            qb.andWhere('c.fecha >= :desde', { desde: (0, dates_1.dateOnlyToMillis)(desde) });
        if (hasta)
            qb.andWhere('c.fecha <= :hasta', { hasta: (0, dates_1.dateOnlyToMillis)(hasta) });
        return qb.getMany();
    }
    findById(id) {
        return this.repo.findOne({ where: { id }, relations: { chofer: true } });
    }
    existsById(id) {
        return this.repo.createQueryBuilder('c').where('id = :id', { id }).getExists();
    }
    save(concepto) {
        return this.repo.save(concepto);
    }
    deleteById(id) {
        return this.repo.delete(id).then(() => undefined);
    }
};
exports.NominaConceptoRepository = NominaConceptoRepository;
exports.NominaConceptoRepository = NominaConceptoRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(nomina_concepto_entity_1.NominaConcepto)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NominaConceptoRepository);
//# sourceMappingURL=nomina-concepto.repository.js.map