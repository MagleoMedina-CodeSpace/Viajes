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
exports.NominaController = void 0;
const common_1 = require("@nestjs/common");
const nomina_service_1 = require("../service/nomina.service");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
function validarFechas(desde, hasta) {
    if (desde && !FECHA.test(desde)) {
        throw new api_exception_1.ApiValidationException({ desde: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
    if (hasta && !FECHA.test(hasta)) {
        throw new api_exception_1.ApiValidationException({ hasta: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
    if (desde && hasta && desde > hasta) {
        throw new api_exception_1.ApiValidationException({
            hasta: 'La fecha hasta no puede ser anterior a la fecha desde',
        });
    }
}
let NominaController = class NominaController {
    nomina;
    constructor(nomina) {
        this.nomina = nomina;
    }
    consultar(desde, hasta, choferId) {
        validarFechas(desde, hasta);
        const id = choferId ? Number(choferId) : null;
        return this.nomina.consultar(desde, hasta, id != null && Number.isFinite(id) && id > 0 ? id : null);
    }
    resumen(desde, hasta, choferId) {
        validarFechas(desde, hasta);
        const id = choferId ? Number(choferId) : null;
        return this.nomina.consultarResumen(desde, hasta, id != null && Number.isFinite(id) && id > 0 ? id : null);
    }
    crearConcepto(req) {
        return this.nomina.crearConcepto(req ?? {});
    }
    actualizarConcepto(id, req) {
        return this.nomina.actualizarConcepto(id, req ?? {});
    }
    async eliminarConcepto(id) {
        await this.nomina.eliminarConcepto(id);
    }
};
exports.NominaController = NominaController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('desde')),
    __param(1, (0, common_1.Query)('hasta')),
    __param(2, (0, common_1.Query)('choferId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], NominaController.prototype, "consultar", null);
__decorate([
    (0, common_1.Get)('resumen'),
    __param(0, (0, common_1.Query)('desde')),
    __param(1, (0, common_1.Query)('hasta')),
    __param(2, (0, common_1.Query)('choferId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], NominaController.prototype, "resumen", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('conceptos'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], NominaController.prototype, "crearConcepto", null);
__decorate([
    (0, common_1.Put)('conceptos/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], NominaController.prototype, "actualizarConcepto", null);
__decorate([
    (0, common_1.Delete)('conceptos/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], NominaController.prototype, "eliminarConcepto", null);
exports.NominaController = NominaController = __decorate([
    (0, common_1.Controller)('api/nomina'),
    __metadata("design:paramtypes", [nomina_service_1.NominaService])
], NominaController);
//# sourceMappingURL=nomina.controller.js.map