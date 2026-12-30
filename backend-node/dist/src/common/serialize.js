"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choferJson = choferJson;
exports.empresaJson = empresaJson;
exports.puntoJson = puntoJson;
exports.recorridoJson = recorridoJson;
exports.vehiculoJson = vehiculoJson;
exports.tasaJson = tasaJson;
exports.gastoJson = gastoJson;
exports.tituloGastoJson = tituloGastoJson;
exports.gastoVarioJson = gastoVarioJson;
exports.tituloImpuestoJson = tituloImpuestoJson;
exports.tituloViajeJson = tituloViajeJson;
exports.tituloServicioJson = tituloServicioJson;
exports.servicioEspecialJson = servicioEspecialJson;
exports.gastoImpuestoJson = gastoImpuestoJson;
exports.gastoGasoilJson = gastoGasoilJson;
exports.gasoilEstacionarioJson = gasoilEstacionarioJson;
exports.servicioJson = servicioJson;
exports.abonoJson = abonoJson;
exports.ingresoJson = ingresoJson;
exports.etiquetaJson = etiquetaJson;
exports.inventarioCampoJson = inventarioCampoJson;
exports.inventarioJson = inventarioJson;
exports.nominaConceptoJson = nominaConceptoJson;
exports.viajeJson = viajeJson;
const dates_1 = require("./dates");
const num = (value) => value == null ? undefined : Number(value);
const text = (value) => value == null ? undefined : value;
function choferJson(c) {
    return {
        id: c.id,
        nombre: text(c.nombre),
        apellido: text(c.apellido),
        cedula: text(c.cedula),
    };
}
function empresaJson(e) {
    return { id: e.id, nombre: text(e.nombre), direccion: text(e.direccion) };
}
function puntoJson(p) {
    return { id: p.id, nombre: text(p.nombre) };
}
function recorridoJson(r) {
    return { id: r.id, nombre: text(r.nombre) };
}
function vehiculoJson(v) {
    return {
        id: v.id,
        marca: text(v.marca),
        modelo: text(v.modelo),
        tipo: text(v.tipo),
        placa: text(v.placa),
        privado: Boolean(v.privado),
    };
}
function tasaJson(t) {
    return {
        id: t.id,
        valor: num(t.valor),
        fecha: t.fecha == null ? undefined : (0, dates_1.toIsoDateTime)(t.fecha),
        origen: text(t.origen),
    };
}
function gastoJson(g) {
    return {
        id: g.id,
        monto: num(g.monto),
        descripcion: text(g.descripcion),
    };
}
function tituloGastoJson(t) {
    return { id: t.id, nombre: text(t.nombre) };
}
function gastoVarioJson(g) {
    return {
        id: g.id,
        tituloGasto: g.tituloGasto ? tituloGastoJson(g.tituloGasto) : undefined,
        fecha: g.fecha == null ? undefined : (0, dates_1.toIsoDate)(g.fecha),
        numero: text(g.numero),
        motivo: text(g.motivo),
        montoUsd: num(g.montoUsd),
        montoBs: num(g.montoBs),
        tasa: num(g.tasa),
        porcentajeDb: num(g.porcentajeDb),
        referencia: text(g.referencia),
    };
}
function tituloImpuestoJson(t) {
    return { id: t.id, nombre: text(t.nombre) };
}
function tituloViajeJson(t) {
    return { id: t.id, nombre: text(t.nombre) };
}
function tituloServicioJson(t) {
    return { id: t.id, nombre: text(t.nombre) };
}
function servicioEspecialJson(s) {
    return {
        id: s.id,
        tituloServicio: s.tituloServicio ? tituloServicioJson(s.tituloServicio) : undefined,
        fecha: s.fecha == null ? undefined : (0, dates_1.toIsoDate)(s.fecha),
        vehiculo: s.vehiculo ? vehiculoJson(s.vehiculo) : undefined,
        chofer: s.chofer ? choferJson(s.chofer) : undefined,
        tasa: num(s.tasa),
        pagoContratadoUsd: num(s.pagoContratadoUsd),
        pagoChoferBs: num(s.pagoChoferBs),
        pagoChoferPorcentaje: num(s.pagoChoferPorcentaje),
        litros: num(s.litros),
        gastoCombustibleBs: num(s.gastoCombustibleBs),
        peajesBs: num(s.peajesBs),
        caleta: num(s.caleta),
        precioLitroGasoil: num(s.precioLitroGasoil),
        pagoViajesUsd: num(s.pagoViajesUsd),
        totalBsGastos: num(s.totalBsGastos),
        totalUsdGastos: num(s.totalUsdGastos),
        totalMenosGastos: num(s.totalMenosGastos),
    };
}
function gastoImpuestoJson(g) {
    return {
        id: g.id,
        tituloImpuesto: g.tituloImpuesto ? tituloImpuestoJson(g.tituloImpuesto) : undefined,
        fecha: g.fecha == null ? undefined : (0, dates_1.toIsoDate)(g.fecha),
        numero: text(g.numero),
        motivo: text(g.motivo),
        montoUsd: num(g.montoUsd),
        montoBs: num(g.montoBs),
        tasa: num(g.tasa),
        porcentajeDb: num(g.porcentajeDb),
        referencia: text(g.referencia),
    };
}
function gastoGasoilJson(g) {
    return {
        id: g.id,
        vehiculo: g.vehiculo ? vehiculoJson(g.vehiculo) : undefined,
        fecha: g.fecha == null ? undefined : (0, dates_1.toIsoDate)(g.fecha),
        estacion: text(g.estacion),
        litros: num(g.litros),
        precioLitro: num(g.precioLitro),
        montoUsd: num(g.montoUsd),
        montoBs: num(g.montoBs),
        tasa: num(g.tasa),
        referencia: text(g.referencia),
    };
}
function gasoilEstacionarioJson(g) {
    return {
        id: g.id,
        vehiculo: g.vehiculo ? vehiculoJson(g.vehiculo) : undefined,
        fecha: g.fecha == null ? undefined : (0, dates_1.toIsoDate)(g.fecha),
        litros: num(g.litros),
        referencia: text(g.referencia),
        motivo: text(g.motivo),
    };
}
function servicioJson(s) {
    const gastos = (s.gastos ?? []).slice().sort((a, b) => a.id - b.id);
    const totalGastosBs = (0, dates_1.round2)(gastos.reduce((t, g) => t + Number(g.monto || 0), 0));
    const tasa = Number(s.tasa || 0);
    return {
        id: s.id,
        empresa: s.empresa ? empresaJson(s.empresa) : undefined,
        fecha: s.fecha == null ? undefined : (0, dates_1.toIsoDate)(s.fecha),
        descripcion: text(s.descripcion),
        montoUsd: num(s.montoUsd),
        tasa: num(s.tasa),
        gastos: gastos.map((g) => ({
            id: g.id,
            monto: num(g.monto),
            descripcion: text(g.descripcion),
        })),
        totalGastosBs,
        totalGastosUsd: tasa > 0 ? (0, dates_1.round2)(totalGastosBs / tasa) : 0,
    };
}
function abonoJson(a) {
    return {
        id: a.id,
        fecha: a.fecha == null ? undefined : (0, dates_1.toIsoDate)(a.fecha),
        empresa: a.empresa ? empresaJson(a.empresa) : undefined,
        referencia: text(a.referencia),
        montoUsd: num(a.montoUsd),
    };
}
function ingresoJson(i) {
    return {
        id: i.id,
        fecha: i.fecha == null ? undefined : (0, dates_1.toIsoDate)(i.fecha),
        empresa: i.empresa ? empresaJson(i.empresa) : undefined,
        condicionesPago: text(i.condicionesPago),
        descripcion: text(i.descripcion),
        cantidad: num(i.cantidad),
        tasa: num(i.tasa),
        facturaNum: i.facturaNum == null ? null : Number(i.facturaNum),
        iva: num(i.iva),
        montoDivisa: num(i.montoDivisa),
        montoBs: num(i.montoBs),
    };
}
function etiquetaJson(e) {
    return {
        id: e.id,
        vehiculo: e.vehiculo ? vehiculoJson(e.vehiculo) : undefined,
        fecha: e.fecha == null ? undefined : (0, dates_1.toIsoDate)(e.fecha),
        kilometraje: num(e.kilometraje),
        proximoKm: num(e.proximoKm),
        aceiteMarca: text(e.aceiteMarca),
        filtroAceite: num(e.filtroAceite),
        filtroAire: num(e.filtroAire),
        filtroGasoil: num(e.filtroGasoil),
    };
}
function inventarioCampoJson(c) {
    return {
        id: c.id,
        titulo: text(c.titulo),
        descripcion: text(c.descripcion),
        orden: num(c.orden),
    };
}
function inventarioJson(i) {
    return {
        id: i.id,
        vehiculo: i.vehiculo ? vehiculoJson(i.vehiculo) : undefined,
        fecha: i.fecha == null ? undefined : (0, dates_1.toIsoDate)(i.fecha),
        kilometraje: num(i.kilometraje),
        cauchosPct: num(i.cauchosPct),
        cauchosObs: text(i.cauchosObs),
        bateriaPct: num(i.bateriaPct),
        bateriaObs: text(i.bateriaObs),
        lucesPct: num(i.lucesPct),
        lucesObs: text(i.lucesObs),
        airePct: num(i.airePct),
        aireObs: text(i.aireObs),
        gato: Boolean(i.gato),
        gatoObs: text(i.gatoObs),
        triangulo: Boolean(i.triangulo),
        trianguloObs: text(i.trianguloObs),
        papeles: Boolean(i.papeles),
        papelesObs: text(i.papelesObs),
        lona: Boolean(i.lona),
        lonaObs: text(i.lonaObs),
        extintor: Boolean(i.extintor),
        extintorObs: text(i.extintorObs),
        retrovisor: Boolean(i.retrovisor),
        retrovisorObs: text(i.retrovisorObs),
        cajaHerramientas: Boolean(i.cajaHerramientas),
        cajaHerramientasObs: text(i.cajaHerramientasObs),
        lucesDireccionales: Boolean(i.lucesDireccionales),
        lucesDireccionalesObs: text(i.lucesDireccionalesObs),
        faros: Boolean(i.faros),
        farosObs: text(i.farosObs),
        lucesTraseras: Boolean(i.lucesTraseras),
        lucesTraserasObs: text(i.lucesTraserasObs),
        aceiteFecha: i.aceiteFecha == null ? undefined : (0, dates_1.toIsoDate)(i.aceiteFecha),
        aceiteObs: text(i.aceiteObs),
        filtroFecha: i.filtroFecha == null ? undefined : (0, dates_1.toIsoDate)(i.filtroFecha),
        filtroObs: text(i.filtroObs),
        cintaAmarre: Boolean(i.cintaAmarre),
        cintaAmarreObs: text(i.cintaAmarreObs),
        cauchoRepuesto: Boolean(i.cauchoRepuesto),
        cauchoRepuestoObs: text(i.cauchoRepuestoObs),
        palancaRueda: Boolean(i.palancaRueda),
        palancaRuedaObs: text(i.palancaRuedaObs),
        lucesLaterales: Boolean(i.lucesLaterales),
        lucesLateralesObs: text(i.lucesLateralesObs),
        reproductor: Boolean(i.reproductor),
        reproductorObs: text(i.reproductorObs),
        lucesInternas: Boolean(i.lucesInternas),
        lucesInternasObs: text(i.lucesInternasObs),
        manillas: Boolean(i.manillas),
        manillasObs: text(i.manillasObs),
        elevavidrios: Boolean(i.elevavidrios),
        elevavidriosObs: text(i.elevavidriosObs),
        trampaAgua: Boolean(i.trampaAgua),
        trampaAguaObs: text(i.trampaAguaObs),
        observaciones: text(i.observaciones),
        campos: (i.campos ?? [])
            .slice()
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.id - b.id)
            .map(inventarioCampoJson),
    };
}
function nominaConceptoJson(c) {
    return {
        id: c.id,
        fecha: c.fecha == null ? undefined : (0, dates_1.toIsoDate)(c.fecha),
        tipo: text(c.tipo),
        chofer: c.chofer ? choferJson(c.chofer) : undefined,
        descripcion: text(c.descripcion),
        montoUsd: num(c.montoUsd),
    };
}
function viajeJson(v) {
    return {
        id: v.id,
        fechaInicio: v.fechaInicio == null ? undefined : (0, dates_1.toIsoDate)(v.fechaInicio),
        fechaFin: v.fechaFin == null ? undefined : (0, dates_1.toIsoDate)(v.fechaFin),
        chofer: v.chofer ? choferJson(v.chofer) : undefined,
        empresa: v.empresa ? empresaJson(v.empresa) : undefined,
        vehiculo: v.vehiculo ? vehiculoJson(v.vehiculo) : undefined,
        tituloViaje: v.tituloViaje ? tituloViajeJson(v.tituloViaje) : undefined,
        carga: text(v.carga),
        recorrido: text(v.recorrido),
        puntoSalida: v.puntoSalida ? puntoJson(v.puntoSalida) : undefined,
        puntoLlegada: v.puntoLlegada ? puntoJson(v.puntoLlegada) : undefined,
        montoViaje: num(v.montoViaje),
        combustible: num(v.combustible),
        viaticos: num(v.viaticos),
        peajes: num(v.peajes),
        caleta: num(v.caleta),
        precioLitroGasoil: num(v.precioLitroGasoil),
        pagoChofer: num(v.pagoChofer),
        pagoChoferPorcentaje: num(v.pagoChoferPorcentaje),
        litros: num(v.litros),
        refCombustible: text(v.refCombustible),
        refViaticos: text(v.refViaticos),
        refPeajes: text(v.refPeajes),
        refPagoChofer: text(v.refPagoChofer),
        gastos: (v.gastos ?? [])
            .slice()
            .sort((a, b) => a.id - b.id)
            .map(gastoJson),
        totalBs: num(v.totalBs),
        tasa: num(v.tasa),
        totalUsd: num(v.totalUsd),
    };
}
//# sourceMappingURL=serialize.js.map