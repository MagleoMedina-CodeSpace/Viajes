/** Utilidades del módulo Etiquetas de mantenimiento. */
import { hoy } from './client.js'

const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0

export function etiquetaVacia() {
  return {
    vehiculoId: '',
    fecha: hoy(),
    kilometraje: '',
    proximoKm: '',
    aceiteMarca: '',
    filtroAceite: '',
    filtroAire: '',
    filtroGasoil: '',
  }
}

export function etiquetaPayload(form) {
  const texto = (v) => String(v ?? '').trim()
  return {
    vehiculoId: Number(form.vehiculoId),
    fecha: form.fecha,
    kilometraje: num(form.kilometraje),
    proximoKm: num(form.proximoKm),
    aceiteMarca: texto(form.aceiteMarca),
    filtroAceite: num(form.filtroAceite),
    filtroAire: num(form.filtroAire),
    filtroGasoil: num(form.filtroGasoil),
  }
}

export function etiquetaAForm(e) {
  return {
    vehiculoId: String(e.vehiculo?.id ?? ''),
    fecha: e.fecha ?? hoy(),
    kilometraje: e.kilometraje == null ? '' : String(e.kilometraje),
    proximoKm: e.proximoKm == null ? '' : String(e.proximoKm),
    aceiteMarca: e.aceiteMarca ?? '',
    filtroAceite: e.filtroAceite == null ? '' : String(e.filtroAceite),
    filtroAire: e.filtroAire == null ? '' : String(e.filtroAire),
    filtroGasoil: e.filtroGasoil == null ? '' : String(e.filtroGasoil),
  }
}
