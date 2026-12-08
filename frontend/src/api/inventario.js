/** Utilidades del módulo Inventariado. */
import { hoy } from './client.js'

export const PORCENTAJES = [100, 75, 50, 25, 0]

export const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0

/** Estado vacío del formulario de inventario. */
export function inventarioVacio() {
  return {
    vehiculoId: '',
    fecha: hoy(),
    kilometraje: '',
    cauchosPct: '100',
    cauchosObs: '',
    bateriaPct: '100',
    bateriaObs: '',
    lucesPct: '100',
    lucesObs: '',
    airePct: '100',
    aireObs: '',
    gato: false,
    gatoObs: '',
    triangulo: false,
    trianguloObs: '',
    papeles: false,
    papelesObs: '',
    lona: false,
    lonaObs: '',
    extintor: false,
    extintorObs: '',
    aceiteFecha: '',
    aceiteObs: '',
    filtroFecha: '',
    filtroObs: '',
    observaciones: '',
    campos: [],
  }
}

/** Formulario -> payload numérico/booleano para la API. */
export function inventarioPayload(form) {
  const texto = (v) => String(v ?? '').trim()
  return {
    vehiculoId: Number(form.vehiculoId),
    fecha: form.fecha,
    kilometraje: num(form.kilometraje),
    cauchosPct: Number(form.cauchosPct),
    cauchosObs: texto(form.cauchosObs),
    bateriaPct: Number(form.bateriaPct),
    bateriaObs: texto(form.bateriaObs),
    lucesPct: Number(form.lucesPct),
    lucesObs: texto(form.lucesObs),
    airePct: Number(form.airePct),
    aireObs: texto(form.aireObs),
    gato: Boolean(form.gato),
    gatoObs: texto(form.gatoObs),
    triangulo: Boolean(form.triangulo),
    trianguloObs: texto(form.trianguloObs),
    papeles: Boolean(form.papeles),
    papelesObs: texto(form.papelesObs),
    lona: Boolean(form.lona),
    lonaObs: texto(form.lonaObs),
    extintor: Boolean(form.extintor),
    extintorObs: texto(form.extintorObs),
    aceiteFecha: form.aceiteFecha || undefined,
    aceiteObs: texto(form.aceiteObs),
    filtroFecha: form.filtroFecha || undefined,
    filtroObs: texto(form.filtroObs),
    observaciones: texto(form.observaciones),
    campos: (form.campos ?? [])
      .filter((c) => texto(c.titulo))
      .map((c) => ({ titulo: texto(c.titulo), descripcion: texto(c.descripcion) })),
  }
}

/** Registro de la API -> estado del formulario (para editar). */
export function inventarioAForm(inventario) {
  const vacio = inventarioVacio()
  const fecha = (v) => v ?? ''
  return {
    ...vacio,
    vehiculoId: String(inventario.vehiculo?.id ?? ''),
    fecha: inventario.fecha ?? vacio.fecha,
    kilometraje: inventario.kilometraje == null ? '' : String(inventario.kilometraje),
    cauchosPct: String(inventario.cauchosPct ?? 0),
    cauchosObs: inventario.cauchosObs ?? '',
    bateriaPct: String(inventario.bateriaPct ?? 0),
    bateriaObs: inventario.bateriaObs ?? '',
    lucesPct: String(inventario.lucesPct ?? 0),
    lucesObs: inventario.lucesObs ?? '',
    airePct: String(inventario.airePct ?? 0),
    aireObs: inventario.aireObs ?? '',
    gato: Boolean(inventario.gato),
    gatoObs: inventario.gatoObs ?? '',
    triangulo: Boolean(inventario.triangulo),
    trianguloObs: inventario.trianguloObs ?? '',
    papeles: Boolean(inventario.papeles),
    papelesObs: inventario.papelesObs ?? '',
    lona: Boolean(inventario.lona),
    lonaObs: inventario.lonaObs ?? '',
    extintor: Boolean(inventario.extintor),
    extintorObs: inventario.extintorObs ?? '',
    aceiteFecha: fecha(inventario.aceiteFecha),
    aceiteObs: inventario.aceiteObs ?? '',
    filtroFecha: fecha(inventario.filtroFecha),
    filtroObs: inventario.filtroObs ?? '',
    observaciones: inventario.observaciones ?? '',
    campos: (inventario.campos ?? []).map((c) => ({
      titulo: c.titulo ?? '',
      descripcion: c.descripcion ?? '',
    })),
  }
}

/** "marca modelo (placa)" del vehículo. */
export function nombreVehiculo(v) {
  const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim()
  return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || 'Vehículo'
}
