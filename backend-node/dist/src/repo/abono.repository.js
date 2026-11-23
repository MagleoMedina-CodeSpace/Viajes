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
exports.AbonoRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const abono_entity_1 = require("../domain/abono.entity");
const dates_1 = require("../common/dates");
let AbonoRepository = class AbonoRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    buscar(empresaId, desde, hasta) {
        return this.repo.find({
            where: {
                empresa: { id: empresaId },
                fecha: (0, typeorm_2.Between)(new Date((0, dates_1.dateOnlyToMillis)(desde)), new Date((0, dates_1.dateOnlyToMillis)(hasta))),
            },
            relations: { empresa: true },
            order: { fecha: 'ASC', id: 'ASC' },
        });
    }
    existsById(id) {
        return this.repo.createQueryBuilder('a').where('id = :id', { id }).getExists();
    }
    save(abono) {
        return this.repo.save(abono);
    }
    deleteById(id) {
        return this.repo.delete(id).then(() => undefined);
    }
};
exports.AbonoRepository = AbonoRepository;
exports.AbonoRepository = AbonoRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(abono_entity_1.Abono)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AbonoRepository);
//# sourceMappingURL=abono.repository.js.map