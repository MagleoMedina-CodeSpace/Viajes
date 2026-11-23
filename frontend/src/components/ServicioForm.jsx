import { FiPlus, FiX } from 'react-icons/fi'
import { money } from '../api/client.js'

const numero = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

/**
 * Formulario de un servicio: datos generales + gastos varios en Bs (control
 * interno), con la misma estructura de filas que Crear viaje.
 */
export default function ServicioForm({
  form,
  cambiar,
  empresas,
  onSubmit,
  etiqueta,
  onCancelar,
}) {
  function agregarGasto() {
    cambiar('gastos', [...form.gastos, { monto: '', descripcion: '' }])
  }

  function quitarGasto(indice) {
    cambiar(
      'gastos',
      form.gastos.filter((_, i) => i !== indice),
    )
  }

  function editarGasto(indice, campo, valor) {
    cambiar(
      'gastos',
      form.gastos.map((g, i) => (i === indice ? { ...g, [campo]: valor } : g)),
    )
  }

  const totalGastos = form.gastos.reduce((s, g) => s + numero(g.monto), 0)

  return (
    <form onSubmit={onSubmit} className="form">
      <div className="campos-4">
        <label>
          Empresa
          <select
            value={form.empresaId}
            onChange={(e) => cambiar('empresaId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {empresas.map((em) => (
              <option key={em.id} value={em.id}>
                {em.nombre}
              </option>
            ))}
          </select>
        </label>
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
          Monto $ (suma a la deuda)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.montoUsd}
            onChange={(e) => cambiar('montoUsd', e.target.value)}
            required
          />
        </label>
        <label>
          Tasa
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.tasa}
            onChange={(e) => cambiar('tasa', e.target.value)}
          />
        </label>
      </div>

      <label>
        Descripción del servicio
        <input
          type="text"
          maxLength={200}
          value={form.descripcion}
          onChange={(e) => cambiar('descripcion', e.target.value)}
          required
        />
      </label>

      <div className="gastos-varios">
        <div className="gastos-cab">
          <h3>Gastos varios (Bs)</h3>
          <button type="button" className="btn pequeno" onClick={agregarGasto}>
            <FiPlus aria-hidden="true" /> Agregar gasto
          </button>
        </div>
        <p className="ayuda">Control interno: no se descuentan de la deuda.</p>
        {form.gastos.length === 0 ? (
          <p className="ayuda">
            Sin gastos varios. El monto y la descripción se agregan uno por uno.
          </p>
        ) : (
          <ul className="gastos-lista">
            {form.gastos.map((g, i) => (
              <li key={i} className="gastos-fila">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Monto (Bs)"
                  value={g.monto}
                  onChange={(e) => editarGasto(i, 'monto', e.target.value)}
                  required
                />
                <input
                  type="text"
                  maxLength={200}
                  placeholder="Descripción del gasto"
                  value={g.descripcion}
                  onChange={(e) => editarGasto(i, 'descripcion', e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn pequeno peligro"
                  onClick={() => quitarGasto(i)}
                  aria-label="Quitar gasto"
                >
                  <FiX aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {form.gastos.length > 0 && (
          <p className="gastos-total">Suma de gastos varios: Bs {money(totalGastos)}</p>
        )}
      </div>

      <div className="acciones">
        <button type="submit" className="btn primario">
          {etiqueta}
        </button>
        {onCancelar && (
          <button type="button" className="btn" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
