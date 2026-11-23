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
exports.AbonosController = void 0;
const common_1 = require("@nestjs/common");
const empresa_repository_1 = require("../repo/empresa.repository");
const viaje_repository_1 = require("../repo/viaje.repository");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
let AbonosController = class AbonosController {
    viajeRepo;
    empresaRepo;
    constructor(viajeRepo, empresaRepo) {
        this.viajeRepo = viajeRepo;
        this.empresaRepo = empresaRepo;
    }
    async resumen(empresaId, desde, hasta) {
        const id = Number(empresaId);
        if (!Number.isFinite(id) || id <= 0) {
            throw new api_exception_1.ApiException(400, 'Seleccione una empresa');
        }
        if (!desde || !hasta || !FECHA.test(desde) || !FECHA.test(hasta)) {
            throw new api_exception_1.ApiException(400, 'Indique la fecha de inicio y la fecha de fin');
        }
        if (hasta < desde) {
            throw new api_exception_1.ApiException(400, 'La fecha de fin no puede ser anterior a la de inicio');
        }
        const empresa = await this.empresaRepo.findById(id);
        if (!empresa)
            throw new api_exception_1.ApiException(404, 'Empresa no encontrada');
        const { totalUsd, cantidad, cantidadPersonalizados } = await this.viajeRepo.resumenDeuda(id, desde, hasta);
        return {
            empresaId: id,
            empresa: empresa.nombre,
            desde,
            hasta,
            cantidad,
            cantidadNormales: cantidad - cantidadPersonalizados,
            cantidadPersonalizados,
            totalUsd,
        };
    }
};
exports.AbonosController = AbonosController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('empresaId')),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AbonosController.prototype, "resumen", null);
exports.AbonosController = AbonosController = __decorate([
    (0, common_1.Controller)('api/abonos'),
    __metadata("design:paramtypes", [viaje_repository_1.ViajeRepository,
        empresa_repository_1.EmpresaRepository])
], AbonosController);
//# sourceMappingURL=abonos.controller.js.map