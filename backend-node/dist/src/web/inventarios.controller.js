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
exports.InventariosController = exports.InventarioRequest = exports.InventarioCampoRequest = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const inventario_entity_1 = require("../domain/inventario.entity");
const inventario_repository_1 = require("../repo/inventario.repository");
const vehiculo_repository_1 = require("../repo/vehiculo.repository");
const serialize_1 = require("../common/serialize");
const dates_1 = require("../common/dates");
const api_exception_1 = require("./api-exception");
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PORCENTAJES = new Set([0, 25, 50, 75, 100]);
class InventarioCampoRequest {
    titulo;
    descripcion;
}
exports.InventarioCampoRequest = InventarioCampoRequest;
__decorate([
    (0, class_validator_1.IsString)({ message: 'El título del campo es obligatorio' }),
    (0, class_validator_1.MaxLength)(100, { message: 'El título admite hasta 100 caracteres' }),
    __metadata("design:type", String)
], InventarioCampoRequest.prototype, "titulo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La descripción admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioCampoRequest.prototype, "descripcion", void 0);
class InventarioRequest {
    vehiculoId;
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
}
exports.InventarioRequest = InventarioRequest;
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'El vehículo es obligatorio' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "vehiculoId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La fecha es obligatoria' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "fecha", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El kilometraje debe ser numérico' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "kilometraje", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El estado de los cauchos debe ser numérico' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "cauchosPct", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "cauchosObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El estado de la batería debe ser numérico' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "bateriaPct", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "bateriaObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El estado de las luces debe ser numérico' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "lucesPct", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lucesObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'El estado del aire debe ser numérico' }),
    __metadata("design:type", Number)
], InventarioRequest.prototype, "airePct", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "aireObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "gato", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "gatoObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "triangulo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "trianguloObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "papeles", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "papelesObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "lona", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lonaObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "extintor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "extintorObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "retrovisor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "retrovisorObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "cajaHerramientas", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "cajaHerramientasObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "lucesDireccionales", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lucesDireccionalesObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "faros", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "farosObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "lucesTraseras", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lucesTraserasObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], InventarioRequest.prototype, "aceiteFecha", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "aceiteObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], InventarioRequest.prototype, "filtroFecha", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "filtroObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "cintaAmarre", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "cintaAmarreObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "cauchoRepuesto", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "cauchoRepuestoObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "palancaRueda", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "palancaRuedaObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "lucesLaterales", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lucesLateralesObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "reproductor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "reproductorObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "lucesInternas", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "lucesInternasObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "manillas", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "manillasObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "elevavidrios", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "elevavidriosObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], InventarioRequest.prototype, "trampaAgua", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300, { message: 'La observación admite hasta 300 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "trampaAguaObs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(1000, { message: 'Las observaciones admiten hasta 1000 caracteres' }),
    __metadata("design:type", String)
], InventarioRequest.prototype, "observaciones", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], InventarioRequest.prototype, "campos", void 0);
let InventariosController = class InventariosController {
    repo;
    vehiculos;
    constructor(repo, vehiculos) {
        this.repo = repo;
        this.vehiculos = vehiculos;
    }
    listar(vehiculoId, desde, hasta) {
        this.validarRango(desde, hasta);
        const id = vehiculoId ? Number(vehiculoId) : null;
        return this.repo
            .buscar(id, desde, hasta)
            .then((lista) => lista.map(serialize_1.inventarioJson));
    }
    async detalle(id) {
        const inventario = await this.repo.findById(id);
        if (!inventario)
            throw new api_exception_1.ApiException(404, 'Inventario no encontrado');
        return (0, serialize_1.inventarioJson)(inventario);
    }
    crear(req) {
        return this.guardar(new inventario_entity_1.Inventario(), req);
    }
    async actualizar(id, req) {
        const inventario = await this.repo.findById(id);
        if (!inventario)
            throw new api_exception_1.ApiException(404, 'Inventario no encontrado');
        return this.guardar(inventario, req);
    }
    async eliminar(id) {
        if (!(await this.repo.existsById(id))) {
            throw new api_exception_1.ApiException(404, 'Inventario no encontrado');
        }
        await this.repo.deleteById(id);
    }
    async guardar(inventario, req) {
        this.validarFecha(req.fecha, 'fecha');
        const idVehiculo = Number(req.vehiculoId);
        if (!Number.isFinite(idVehiculo) || idVehiculo <= 0) {
            throw new api_exception_1.ApiValidationException({ vehiculoId: 'Seleccione un vehículo' });
        }
        const vehiculo = await this.vehiculos.findById(idVehiculo);
        if (!vehiculo)
            throw new api_exception_1.ApiException(404, 'Vehículo no encontrado');
        inventario.vehiculo = vehiculo;
        inventario.fecha = new Date((0, dates_1.dateOnlyToMillis)(req.fecha));
        if (req.kilometraje !== undefined) {
            const km = Number(req.kilometraje);
            if (!Number.isFinite(km) || km < 0) {
                throw new api_exception_1.ApiValidationException({ kilometraje: 'El kilometraje debe ser mayor o igual a 0' });
            }
            inventario.kilometraje = km;
        }
        inventario.cauchosPct = this.porcentaje(req.cauchosPct, 'cauchosPct');
        inventario.bateriaPct = this.porcentaje(req.bateriaPct, 'bateriaPct');
        inventario.lucesPct = this.porcentaje(req.lucesPct, 'lucesPct');
        inventario.airePct = this.porcentaje(req.airePct, 'airePct');
        inventario.cauchosObs = this.texto(req.cauchosObs);
        inventario.bateriaObs = this.texto(req.bateriaObs);
        inventario.lucesObs = this.texto(req.lucesObs);
        inventario.aireObs = this.texto(req.aireObs);
        inventario.gato = Boolean(req.gato);
        inventario.triangulo = Boolean(req.triangulo);
        inventario.papeles = Boolean(req.papeles);
        inventario.lona = Boolean(req.lona);
        inventario.extintor = Boolean(req.extintor);
        inventario.gatoObs = this.texto(req.gatoObs);
        inventario.trianguloObs = this.texto(req.trianguloObs);
        inventario.papelesObs = this.texto(req.papelesObs);
        inventario.lonaObs = this.texto(req.lonaObs);
        inventario.extintorObs = this.texto(req.extintorObs);
        inventario.retrovisor = Boolean(req.retrovisor);
        inventario.cajaHerramientas = Boolean(req.cajaHerramientas);
        inventario.lucesDireccionales = Boolean(req.lucesDireccionales);
        inventario.faros = Boolean(req.faros);
        inventario.lucesTraseras = Boolean(req.lucesTraseras);
        inventario.retrovisorObs = this.texto(req.retrovisorObs);
        inventario.cajaHerramientasObs = this.texto(req.cajaHerramientasObs);
        inventario.lucesDireccionalesObs = this.texto(req.lucesDireccionalesObs);
        inventario.farosObs = this.texto(req.farosObs);
        inventario.lucesTraserasObs = this.texto(req.lucesTraserasObs);
        inventario.aceiteFecha = this.fechaOpcional(req.aceiteFecha, 'aceiteFecha');
        inventario.filtroFecha = this.fechaOpcional(req.filtroFecha, 'filtroFecha');
        inventario.aceiteObs = this.texto(req.aceiteObs);
        inventario.filtroObs = this.texto(req.filtroObs);
        inventario.cintaAmarre = Boolean(req.cintaAmarre);
        inventario.cauchoRepuesto = Boolean(req.cauchoRepuesto);
        inventario.palancaRueda = Boolean(req.palancaRueda);
        inventario.lucesLaterales = Boolean(req.lucesLaterales);
        inventario.reproductor = Boolean(req.reproductor);
        inventario.lucesInternas = Boolean(req.lucesInternas);
        inventario.manillas = Boolean(req.manillas);
        inventario.elevavidrios = Boolean(req.elevavidrios);
        inventario.trampaAgua = Boolean(req.trampaAgua);
        inventario.cintaAmarreObs = this.texto(req.cintaAmarreObs);
        inventario.cauchoRepuestoObs = this.texto(req.cauchoRepuestoObs);
        inventario.palancaRuedaObs = this.texto(req.palancaRuedaObs);
        inventario.lucesLateralesObs = this.texto(req.lucesLateralesObs);
        inventario.reproductorObs = this.texto(req.reproductorObs);
        inventario.lucesInternasObs = this.texto(req.lucesInternasObs);
        inventario.manillasObs = this.texto(req.manillasObs);
        inventario.elevavidriosObs = this.texto(req.elevavidriosObs);
        inventario.trampaAguaObs = this.texto(req.trampaAguaObs);
        inventario.observaciones = this.texto(req.observaciones);
        const campos = this.campos(req.campos);
        const guardado = await this.repo.guardar(inventario, campos);
        return (0, serialize_1.inventarioJson)(guardado);
    }
    porcentaje(valor, campo) {
        if (valor === undefined || valor === null)
            return 0;
        const numero = Number(valor);
        if (!PORCENTAJES.has(numero)) {
            throw new api_exception_1.ApiValidationException({ [campo]: 'Use 0, 25, 50, 75 o 100' });
        }
        return numero;
    }
    texto(valor) {
        const limpio = String(valor ?? '').trim();
        return limpio || null;
    }
    fechaOpcional(valor, campo) {
        if (!valor)
            return null;
        this.validarFecha(valor, campo);
        return new Date((0, dates_1.dateOnlyToMillis)(valor));
    }
    campos(lista) {
        const filas = lista ?? [];
        return filas.map((c, indice) => {
            const titulo = String(c?.titulo ?? '').trim();
            if (!titulo) {
                throw new api_exception_1.ApiValidationException({
                    [`campos.${indice}.titulo`]: 'El título del campo es obligatorio',
                });
            }
            return {
                titulo,
                descripcion: this.texto(c?.descripcion),
                orden: indice,
            };
        });
    }
    validarFecha(fecha, campo) {
        if (!fecha || !FECHA.test(fecha)) {
            throw new api_exception_1.ApiValidationException({ [campo]: 'Formato de fecha inválido (AAAA-MM-DD)' });
        }
    }
    validarRango(desde, hasta) {
        if (desde && !FECHA.test(desde)) {
            throw new api_exception_1.ApiValidationException({ desde: 'Formato de fecha inválido (AAAA-MM-DD)' });
        }
        if (hasta && !FECHA.test(hasta)) {
            throw new api_exception_1.ApiValidationException({ hasta: 'Formato de fecha inválido (AAAA-MM-DD)' });
        }
        if (desde && hasta && hasta < desde) {
            throw new api_exception_1.ApiValidationException({ hasta: 'La fecha fin no puede ser anterior a la de inicio' });
        }
    }
};
exports.InventariosController = InventariosController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('vehiculoId')),
    __param(1, (0, common_1.Query)('desde')),
    __param(2, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], InventariosController.prototype, "listar", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], InventariosController.prototype, "detalle", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [InventarioRequest]),
    __metadata("design:returntype", void 0)
], InventariosController.prototype, "crear", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, InventarioRequest]),
    __metadata("design:returntype", Promise)
], InventariosController.prototype, "actualizar", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], InventariosController.prototype, "eliminar", null);
exports.InventariosController = InventariosController = __decorate([
    (0, common_1.Controller)('api/inventarios'),
    __metadata("design:paramtypes", [inventario_repository_1.InventarioRepository,
        vehiculo_repository_1.VehiculoRepository])
], InventariosController);
//# sourceMappingURL=inventarios.controller.js.map