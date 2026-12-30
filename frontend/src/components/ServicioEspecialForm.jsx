import { FiCheck, FiX } from 'react-icons/fi'
import { calcularTotales, nombreVehiculo, num } from '../api/servicios.js'
import { money } from '../api/client.js'
import PagoChoferPorcentaje from './PagoChoferPorcentaje.jsx'

/** Formulario de un servicio especial (alta y edición). */
export default function ServicioEspecialForm({
  form,
  cambiar,
  titulos,
  vehiculos,
  choferes,
  onSubmit,
  etiqueta,
  onCancelar,
}) {
  const totales = calcularTotales(form)
  const porcentajeActivo = num(form.pagoChoferPorcentaje) > 0
  const vehiculosOrdenados = [...vehiculos].sort((a, b) =>
    nombreVehiculo(a).localeCompare(nombreVehiculo(b), 'es', {
      sensitivity: 'base',
      numeric: true,
    }),
  )
  const litrosGasoil =
    num(form.tasa) > 0 && num(form.precioLitroGasoil) > 0
      ? num(form.gastoCombustibleBs) / num(form.tasa) / num(form.precioLitroGasoil)
      : null

  return (
    <form onSubmit={onSubmit} className="form">
      <div className="campos-4">
        <label>
          Fecha
          <input
            type="date"
            value={form.fecha}
            onChange={(e) => cambiar('fecha', e.target.value)}
            required
          />
        </label>
        <label>
          Título
          <select
            value={form.tituloServicioId}
            onChange={(e) => cambiar('tituloServicioId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {titulos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Vehículo
          <select
            value={form.vehiculoId}
            onChange={(e) => cambiar('vehiculoId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {vehiculosOrdenados.map((v) => (
              <option key={v.id} value={v.id}>
                {nombreVehiculo(v)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Chofer
          <select
            value={form.choferId}
            onChange={(e) => cambiar('choferId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {choferes.map((c) => (
              <option key={c.id} value={c.id}>
                {`${c.nombre ?? ''} ${c.apellido ?? ''}`.trim()}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tasa
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.tasa}
            onChange={(e) => cambiar('tasa', e.target.value)}
          />
        </label>
        <label>
          Pago contratado $
          <input
            type="number"
            step="0.01"
            value={form.pagoContratadoUsd}
            onChange={(e) => cambiar('pagoContratadoUsd', e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label>
          Pago chofer nuestro Bs
          {porcentajeActivo ? (
            <input type="text" readOnly value={money(totales.pagoChofer)} />
          ) : (
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.pagoChoferBs}
              onChange={(e) => cambiar('pagoChoferBs', e.target.value)}
              placeholder="0.00"
            />
          )}
        </label>
        <label>
          Litros
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.litros}
            onChange={(e) => cambiar('litros', e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label>
          Gastos combustible Bs
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.gastoCombustibleBs}
            onChange={(e) => cambiar('gastoCombustibleBs', e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label>
          Precio litro gasoil ($/L)
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.precioLitroGasoil}
            onChange={(e) => cambiar('precioLitroGasoil', e.target.value)}
            placeholder="1.00"
          />
        </label>
        <label>
          Peajes Bs
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.peajesBs}
            onChange={(e) => cambiar('peajesBs', e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label>
          Pago viajes $
          <input
            type="number"
            step="0.01"
            value={form.pagoViajesUsd}
            onChange={(e) => cambiar('pagoViajesUsd', e.target.value)}
            placeholder="0.00"
          />
        </label>
      </div>

      <div className="pago-porcentaje-bloque">
        <PagoChoferPorcentaje
          activo={porcentajeActivo}
          valor={form.pagoChoferPorcentaje}
          onAplicar={(pct) => cambiar('pagoChoferPorcentaje', String(pct))}
          onDesactivar={() => cambiar('pagoChoferPorcentaje', '0')}
        />
      </div>

      <p className="gas-litro-resultado">
        Litros equivalentes de gasoil:{' '}
        <strong>{litrosGasoil == null ? '—' : `${money(litrosGasoil)} L`}</strong>
      </p>

      <p className="resumen-total">
        <span>Total Bs gastos: {money(totales.totalBsGastos)}</span>
        <span>Total $ gastos: {money(totales.totalUsdGastos)}</span>
        <span>Total menos gastos: $ {money(totales.totalMenosGastos)}</span>
      </p>

      <div className="acciones">
        <button type="submit" className="btn primario">
          <FiCheck aria-hidden="true" /> {etiqueta}
        </button>
        {onCancelar && (
          <button type="button" className="btn" onClick={onCancelar}>
            <FiX aria-hidden="true" /> Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
