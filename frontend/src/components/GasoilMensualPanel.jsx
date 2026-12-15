import { useEffect, useState } from 'react'
import { api, money } from '../api/client.js'

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

/** "2026-12" -> "Diciembre 2026". */
function etiquetaMes(mes) {
  const [anio, numero] = String(mes).split('-').map(Number)
  return `${MESES[numero - 1] ?? mes} ${anio}`
}

/**
 * Gasoil comprado y consumido por mes: compras de gastos_gasoil contra
 * litros usados en viajes y consumos estacionarios.
 */
export default function GasoilMensualPanel({ tick = 0 }) {
  const [resumen, setResumen] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  function cargar() {
    return api
      .get('/gastos-gasoil/mensual')
      .then((r) => {
        setResumen(r)
        setError('')
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargar()
    const alFocar = () => {
      if (document.visibilityState === 'visible') cargar()
    }
    window.addEventListener('focus', alFocar)
    document.addEventListener('visibilitychange', alFocar)
    return () => {
      window.removeEventListener('focus', alFocar)
      document.removeEventListener('visibilitychange', alFocar)
    }
  }, [tick])

  const filas = resumen?.filas ?? []

  return (
    <section className="tarjeta ancho-completo stock-gasoil-panel">
      <h2>Gasoil comprado y consumido por mes</h2>
      <p className="ayuda">
        Litros comprados menos litros consumidos en viajes y por vehículos estacionarios,
        agrupados por mes.
      </p>
      {error && (
        <p className="error">
          {error}{' '}
          <button type="button" className="btn pequeno" onClick={cargar}>
            Reintentar
          </button>
        </p>
      )}
      {cargando && !resumen ? (
        <p className="vacio">Cargando resumen mensual…</p>
      ) : filas.length === 0 ? (
        <p className="vacio">Sin movimientos de gasoil.</p>
      ) : (
        <div className="tabla-envoltura">
          <table className="tabla limitada">
            <thead>
              <tr>
                <th>Mes</th>
                <th className="derecha">Comprado (L)</th>
                <th className="derecha">Consumido (L)</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.mes}>
                  <td>{etiquetaMes(f.mes)}</td>
                  <td className="derecha">{money(f.comprado)}</td>
                  <td className="derecha">{money(f.consumido)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="suma">
                <td>TOTAL</td>
                <td className="derecha">{money(resumen.total.comprado)}</td>
                <td className="derecha">{money(resumen.total.consumido)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  )
}
