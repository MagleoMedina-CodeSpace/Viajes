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
    pagoChoferPorcentaje: '0',
    litros: '',
    precioLitroGasoil: '1',
    gastoCombustibleBs: '',
    peajesBs: '',
    caleta: '',
    pagoViajesUsd: '',
  }
}

/** Pago chofer efectivo: porcentaje si está activo; si no, el valor manual. */
export function pagoChoferServicio(form) {
  const pct = num(form.pagoChoferPorcentaje)
  if (pct <= 0) return num(form.pagoChoferBs)
  const tasa = num(form.tasa)
  const base =
    num(form.pagoViajesUsd) * tasa -
    num(form.pagoContratadoUsd) * tasa -
    num(form.gastoCombustibleBs) -
    num(form.peajesBs) -
    num(form.caleta)
  return red2((base * pct) / 100)
}

/** Totales calculados (misma regla que el backend). */
export function calcularTotales(form) {
  const pagoChofer = pagoChoferServicio(form)
  const totalBsGastos = red2(
    pagoChofer + num(form.gastoCombustibleBs) + num(form.peajesBs) + num(form.caleta),
  )
  const tasa = num(form.tasa)
  const totalUsdGastos = red2(num(form.pagoContratadoUsd) + (tasa > 0 ? totalBsGastos / tasa : 0))
  return {
    pagoChofer,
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
    pagoChoferBs: pagoChoferServicio(form),
    pagoChoferPorcentaje: num(form.pagoChoferPorcentaje),
    litros: num(form.litros),
    precioLitroGasoil: num(form.precioLitroGasoil),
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
    pagoChoferPorcentaje: String(servicio.pagoChoferPorcentaje || 0),
    litros: String(servicio.litros ?? ''),
    precioLitroGasoil: String(servicio.precioLitroGasoil || 1),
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
