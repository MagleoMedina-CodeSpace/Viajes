/** Utilidades del módulo de servicios especiales. */
import { hoy } from './client.js'

export const num = (v) => Number(String(v).replace(',', '.')) || 0
export const red2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100

/** Estado vacío del formulario (la fecha arranca en hoy). */
export function servicioVacio(tasa = '') {
  return {
    tituloServicioId: '',
    fecha: hoy(),
    vehiculoId: '',
    choferId: '',
    tasa: String(tasa),
    pagoContratadoUsd: '',
    pagoChoferBs: '',
    litros: '',
    gastoCombustibleBs: '',
    peajesBs: '',
    caleta: '',
    pagoViajesUsd: '',
  }
}

/** Totales calculados (misma regla que el backend). */
export function calcularTotales(form) {
  const totalBsGastos = red2(
    num(form.pagoChoferBs) + num(form.gastoCombustibleBs) + num(form.peajesBs) + num(form.caleta),
  )
  const tasa = num(form.tasa)
  const totalUsdGastos = red2(num(form.pagoContratadoUsd) + (tasa > 0 ? totalBsGastos / tasa : 0))
  return {
    totalBsGastos,
    totalUsdGastos,
    totalMenosGastos: red2(num(form.pagoViajesUsd) - totalUsdGastos),
  }
}

/** Convierte el formulario a payload numérico para la API. */
export function servicioPayload(form) {
  return {
    tituloServicioId: Number(form.tituloServicioId),
    fecha: form.fecha,
    vehiculoId: Number(form.vehiculoId),
    choferId: Number(form.choferId),
    tasa: num(form.tasa),
    pagoContratadoUsd: num(form.pagoContratadoUsd),
    pagoChoferBs: num(form.pagoChoferBs),
    litros: num(form.litros),
    gastoCombustibleBs: num(form.gastoCombustibleBs),
    peajesBs: num(form.peajesBs),
    caleta: num(form.caleta),
    pagoViajesUsd: num(form.pagoViajesUsd),
  }
}

/** Registro de la API -> estado del formulario (para editar). */
export function servicioAForm(servicio) {
  return {
    tituloServicioId: String(servicio.tituloServicio?.id ?? ''),
    fecha: servicio.fecha ?? hoy(),
    vehiculoId: String(servicio.vehiculo?.id ?? ''),
    choferId: String(servicio.chofer?.id ?? ''),
    tasa: String(servicio.tasa ?? ''),
    pagoContratadoUsd: String(servicio.pagoContratadoUsd ?? ''),
    pagoChoferBs: String(servicio.pagoChoferBs ?? ''),
    litros: String(servicio.litros ?? ''),
    gastoCombustibleBs: String(servicio.gastoCombustibleBs ?? ''),
    peajesBs: String(servicio.peajesBs ?? ''),
    caleta: String(servicio.caleta ?? ''),
    pagoViajesUsd: String(servicio.pagoViajesUsd ?? ''),
  }
}

/** Texto de un vehículo: "marca modelo (placa)". */
export function nombreVehiculo(v) {
  const texto = `${v?.marca ?? ''} ${v?.modelo ?? ''}`.trim()
  return v?.placa ? `${texto || 'Vehículo'} (${v.placa})` : texto || 'Vehículo'
}
