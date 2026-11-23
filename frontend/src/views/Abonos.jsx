import { useEffect, useState } from 'react'
import { FiDollarSign } from 'react-icons/fi'
import { api, money } from '../api/client.js'

/**
 * Abonos: deuda acumulada de una empresa en un intervalo de fechas. La deuda
 * es la suma de los viajes normales y de los viajes personalizados.
 */
export default function Abonos() {
  const [empresas, setEmpresas] = useState([])
  const [empresaId, setEmpresaId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [error, setError] = useState('')
  const [deuda, setDeuda] = useState(null)

  useEffect(() => {
    api.get('/empresas').then(setEmpresas).catch((e) => setError(e.message))
  }, [])

  async function calcular(e) {
    e.preventDefault()
    setError('')
    setDeuda(null)
    if (!empresaId) {
      setError('Seleccione una empresa.')
      return
    }
    if (!desde || !hasta) {
      setError('Indique la fecha de inicio y la fecha de fin.')
      return
    }
    if (hasta < desde) {
      setError('La fecha de fin no puede ser anterior a la de inicio.')
      return
    }
    try {
      const params = new URLSearchParams({ empresaId, desde, hasta })
      setDeuda(await api.get(`/abonos?${params.toString()}`))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="vista">
      <header className="vista-cab">
        <div>
          <h1>Abonos</h1>
          <p className="sub">Deuda acumulada por empresa según el intervalo de fechas.</p>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="tarjeta ancho-medio">
        <h2>Filtros</h2>
        <form className="form" onSubmit={calcular}>
          <div className="campos-3">
            <label>
              Empresa
              <select
                value={empresaId}
                onChange={(e) => setEmpresaId(e.target.value)}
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
              Desde
              <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
            </label>
            <label>
              Hasta
              <input
                type="date"
                value={hasta}
                min={desde}
                onChange={(e) => setHasta(e.target.value)}
              />
            </label>
          </div>
          <div className="acciones">
            <button type="submit" className="btn primario">
              <FiDollarSign aria-hidden="true" /> Calcular deuda acumulada
            </button>
          </div>
        </form>
      </section>

      {deuda && (
        <section className="tarjeta ancho-medio">
          <h2>Deuda acumulada</h2>
          <p className="ayuda">
            {deuda.empresa} · {deuda.desde} al {deuda.hasta}
          </p>
          <p className="total-deuda">$ {money(deuda.totalUsd)}</p>
          <p className="ayuda">
            Viajes normales: {deuda.cantidadNormales} · Viajes personalizados:{' '}
            {deuda.cantidadPersonalizados} · Total de viajes: {deuda.cantidad}
          </p>
        </section>
      )}
    </div>
  )
}
