import { Chofer } from '../domain/chofer.entity';
import { NominaConcepto } from '../domain/nomina-concepto.entity';
import { Empresa } from '../domain/empresa.entity';
import { Abono } from '../domain/abono.entity';
import { Servicio } from '../domain/servicio.entity';
import { Gasto } from '../domain/gasto.entity';
import { GastoGasoil } from '../domain/gasto-gasoil.entity';
import { GasoilEstacionario } from '../domain/gasoil-estacionario.entity';
import { GastoImpuesto } from '../domain/gasto-impuesto.entity';
import { GastoVario } from '../domain/gasto-vario.entity';
import { Ingreso } from '../domain/ingreso.entity';
import { Punto } from '../domain/punto.entity';
import { Recorrido } from '../domain/recorrido.entity';
import { Tasa } from '../domain/tasa.entity';
import { TituloGasto } from '../domain/titulo-gasto.entity';
import { TituloImpuesto } from '../domain/titulo-impuesto.entity';
import { TituloViaje } from '../domain/titulo-viaje.entity';
import { TituloServicio } from '../domain/titulo-servicio.entity';
import { ServicioEspecial } from '../domain/servicio-especial.entity';
import { Inventario } from '../domain/inventario.entity';
import { InventarioCampo } from '../domain/inventario-campo.entity';
import { EtiquetaMantenimiento } from '../domain/etiqueta-mantenimiento.entity';
import { Vehiculo } from '../domain/vehiculo.entity';
import { Viaje } from '../domain/viaje.entity';
import { toIsoDate, toIsoDateTime, round2 } from './dates';

const num = (value: any): number | undefined =>
  value == null ? undefined : Number(value);
const text = (value: any): string | undefined =>
  value == null ? undefined : value;

export function choferJson(c: Chofer) {
  return {
    id: c.id,
    nombre: text(c.nombre),
    apellido: text(c.apellido),
    cedula: text(c.cedula),
  };
}

export function empresaJson(e: Empresa) {
  return { id: e.id, nombre: text(e.nombre), direccion: text(e.direccion) };
}

export function puntoJson(p: Punto) {
  return { id: p.id, nombre: text(p.nombre) };
}

export function recorridoJson(r: Recorrido) {
  return { id: r.id, nombre: text(r.nombre) };
}

export function vehiculoJson(v: Vehiculo) {
  return {
    id: v.id,
    marca: text(v.marca),
    modelo: text(v.modelo),
    tipo: text(v.tipo),
    placa: text(v.placa),
    privado: Boolean(v.privado),
  };
}

export function tasaJson(t: Tasa) {
  return {
    id: t.id,
    valor: num(t.valor),
    fecha: t.fecha == null ? undefined : toIsoDateTime(t.fecha),
    origen: text(t.origen),
  };
}

export function gastoJson(g: Gasto) {
  return {
    id: g.id,
    monto: num(g.monto),
    descripcion: text(g.descripcion),
  };
}

export function tituloGastoJson(t: TituloGasto) {
  return { id: t.id, nombre: text(t.nombre) };
}

export function gastoVarioJson(g: GastoVario) {
  return {
    id: g.id,
    tituloGasto: g.tituloGasto ? tituloGastoJson(g.tituloGasto) : undefined,
    fecha: g.fecha == null ? undefined : toIsoDate(g.fecha),
    numero: text(g.numero),
    motivo: text(g.motivo),
    montoUsd: num(g.montoUsd),
    montoBs: num(g.montoBs),
    tasa: num(g.tasa),
    porcentajeDb: num(g.porcentajeDb),
    referencia: text(g.referencia),
  };
}

export function tituloImpuestoJson(t: TituloImpuesto) {
  return { id: t.id, nombre: text(t.nombre) };
}

export function tituloViajeJson(t: TituloViaje) {
  return { id: t.id, nombre: text(t.nombre) };
}

export function tituloServicioJson(t: TituloServicio) {
  return { id: t.id, nombre: text(t.nombre) };
}

export function servicioEspecialJson(s: ServicioEspecial) {
  return {
    id: s.id,
    tituloServicio: s.tituloServicio ? tituloServicioJson(s.tituloServicio) : undefined,
    fecha: s.fecha == null ? undefined : toIsoDate(s.fecha),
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

export function gastoImpuestoJson(g: GastoImpuesto) {
  return {
    id: g.id,
    tituloImpuesto: g.tituloImpuesto ? tituloImpuestoJson(g.tituloImpuesto) : undefined,
    fecha: g.fecha == null ? undefined : toIsoDate(g.fecha),
    numero: text(g.numero),
    motivo: text(g.motivo),
    montoUsd: num(g.montoUsd),
    montoBs: num(g.montoBs),
    tasa: num(g.tasa),
    porcentajeDb: num(g.porcentajeDb),
    referencia: text(g.referencia),
  };
}

export function gastoGasoilJson(g: GastoGasoil) {
  return {
    id: g.id,
    vehiculo: g.vehiculo ? vehiculoJson(g.vehiculo) : undefined,
    fecha: g.fecha == null ? undefined : toIsoDate(g.fecha),
    estacion: text(g.estacion),
    litros: num(g.litros),
    precioLitro: num(g.precioLitro),
    montoUsd: num(g.montoUsd),
    montoBs: num(g.montoBs),
    tasa: num(g.tasa),
    referencia: text(g.referencia),
  };
}

export function gasoilEstacionarioJson(g: GasoilEstacionario) {
  return {
    id: g.id,
    vehiculo: g.vehiculo ? vehiculoJson(g.vehiculo) : undefined,
    fecha: g.fecha == null ? undefined : toIsoDate(g.fecha),
    litros: num(g.litros),
    referencia: text(g.referencia),
    motivo: text(g.motivo),
  };
}

export function servicioJson(s: Servicio) {
  const gastos = (s.gastos ?? []).slice().sort((a, b) => a.id - b.id);
  const totalGastosBs = round2(gastos.reduce((t, g) => t + Number(g.monto || 0), 0));
  const tasa = Number(s.tasa || 0);
  return {
    id: s.id,
    empresa: s.empresa ? empresaJson(s.empresa) : undefined,
    fecha: s.fecha == null ? undefined : toIsoDate(s.fecha),
    descripcion: text(s.descripcion),
    montoUsd: num(s.montoUsd),
    tasa: num(s.tasa),
    gastos: gastos.map((g) => ({
      id: g.id,
      monto: num(g.monto),
      descripcion: text(g.descripcion),
    })),
    totalGastosBs,
    totalGastosUsd: tasa > 0 ? round2(totalGastosBs / tasa) : 0,
  };
}

export function abonoJson(a: Abono) {
  return {
    id: a.id,
    fecha: a.fecha == null ? undefined : toIsoDate(a.fecha),
    empresa: a.empresa ? empresaJson(a.empresa) : undefined,
    referencia: text(a.referencia),
    montoUsd: num(a.montoUsd),
  };
}

export function ingresoJson(i: Ingreso) {
  return {
    id: i.id,
    fecha: i.fecha == null ? undefined : toIsoDate(i.fecha),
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

export function etiquetaJson(e: EtiquetaMantenimiento) {
  return {
    id: e.id,
    vehiculo: e.vehiculo ? vehiculoJson(e.vehiculo) : undefined,
    fecha: e.fecha == null ? undefined : toIsoDate(e.fecha),
    kilometraje: num(e.kilometraje),
    proximoKm: num(e.proximoKm),
    aceiteMarca: text(e.aceiteMarca),
    filtroAceite: num(e.filtroAceite),
    filtroAire: num(e.filtroAire),
    filtroGasoil: num(e.filtroGasoil),
  };
}

export function inventarioCampoJson(c: InventarioCampo) {
  return {
    id: c.id,
    titulo: text(c.titulo),
    descripcion: text(c.descripcion),
    orden: num(c.orden),
  };
}

export function inventarioJson(i: Inventario) {
  return {
    id: i.id,
    vehiculo: i.vehiculo ? vehiculoJson(i.vehiculo) : undefined,
    fecha: i.fecha == null ? undefined : toIsoDate(i.fecha),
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
    aceiteFecha: i.aceiteFecha == null ? undefined : toIsoDate(i.aceiteFecha),
    aceiteObs: text(i.aceiteObs),
    filtroFecha: i.filtroFecha == null ? undefined : toIsoDate(i.filtroFecha),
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

export function nominaConceptoJson(c: NominaConcepto) {
  return {
    id: c.id,
    fecha: c.fecha == null ? undefined : toIsoDate(c.fecha),
    tipo: text(c.tipo),
    chofer: c.chofer ? choferJson(c.chofer) : undefined,
    descripcion: text(c.descripcion),
    montoUsd: num(c.montoUsd),
  };
}

export function viajeJson(v: Viaje) {
  return {
    id: v.id,
    fechaInicio: v.fechaInicio == null ? undefined : toIsoDate(v.fechaInicio),
    fechaFin: v.fechaFin == null ? undefined : toIsoDate(v.fechaFin),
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
