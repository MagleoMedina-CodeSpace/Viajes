import { useEffect, useState } from 'react'
import { FiDollarSign, FiFileText, FiTrash2 } from 'react-icons/fi'
import { api, fecha, hoy, money } from '../api/client.js'
import Confirmar from '../components/Confirmar.jsx'
import VistaPreviaPdf from '../components/VistaPreviaPdf.jsx'

/**
 * Abonos: deuda acumulada de una empresa en un intervalo de fechas, menos los
 * abonos registrados dentro de ese mismo intervalo. La deuda es la suma de
 * los viajes normales y de los viajes personalizados.
 */
export default function Abonos() {
  const [empresas, setEmpresas] = useState([])
  const [empresaId, setEmpresaId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [error, setError] = useState('')
  const [deuda, setDeuda] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')
  const [servicioAEliminar, setServicioAEliminar] = useState(null)

  const [fechaAbono, setFechaAbono] = useState(hoy())
  const [referencia, setReferencia] = useState('')
  const [montoAbono, setMontoAbono] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    api.get('/empresas').then(setEmpresas).catch((e) => setError(e.message))
  }, [])

  async function consultar(emp, d, h) {
    const params = new URLSearchParams({ empresaId: emp, desde: d, hasta: h })
    setDeuda(await api.get(`/abonos?${params.toString()}`))
  }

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
      await consultar(empresaId, desde, hasta)
    } catch (err) {
      setError(err.message)
    }
  }

  /** Tras registrar o borrar un abono, refresca la empresa/rango en pantalla. */
  async function refrescar() {
    const emp = deuda ? deuda.empresaId : empresaId
    const d = deuda ? deuda.desde : desde
    const h = deuda ? deuda.hasta : hasta
    if (!emp || !d || !h) return
    try {
      await consultar(String(emp), d, h)
    } catch (err) {
      setError(err.message)
    }
  }

  async function registrarAbono(e) {
    e.preventDefault()
    setError('')
    if (!empresaId) {
      setError('Seleccione una empresa.')
      return
    }
    if (!referencia.trim()) {
      setError('Indique la referencia bancaria.')
      return
    }
    if (!(Number(montoAbono) > 0)) {
      setError('Indique un monto mayor que 0.')
      return
    }
    setGuardando(true)
    try {
      await api.post('/abonos', {
        empresaId: Number(empresaId),
        fecha: fechaAbono,
        referencia: referencia.trim(),
        montoUsd: Number(montoAbono),
      })
      setReferencia('')
      setMontoAbono('')
      await refrescar()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  async function borrarAbono(id) {
    setError('')
    try {
      await api.del(`/abonos/${id}`)
      await refrescar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function borrarServicio(e) {
    e?.preventDefault?.()
    if (!servicioAEliminar) return
    setError('')
    try {
      await api.del(`/servicios/${servicioAEliminar.id}`)
      setServicioAEliminar(null)
      await refrescar()
    } catch (err) {
      setError(err.message)
    }
  }

  function verPdf() {
    if (!deuda) return
    const params = new URLSearchParams({
      empresaId: deuda.empresaId,
      desde: deuda.desde,
      hasta: deuda.hasta,
    })
    setPdfPrevia(`/export/abonos?${params.toString()}`)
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

      <section className="tarjeta ancho-medio">
        <h2>Registrar abono</h2>
        <form className="form" onSubmit={registrarAbono}>
          <div className="campos-4">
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
              Fecha
              <input
                type="date"
                value={fechaAbono}
                onChange={(e) => setFechaAbono(e.target.value)}
              />
            </label>
            <label>
              Referencia bancaria
              <input
                type="text"
                value={referencia}
                maxLength={100}
                placeholder="Ej.: 00123456"
                onChange={(e) => setReferencia(e.target.value)}
              />
            </label>
            <label>
              Monto $
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={montoAbono}
                onChange={(e) => setMontoAbono(e.target.value)}
              />
            </label>
          </div>
          <div className="acciones">
            <button type="submit" className="btn primario" disabled={guardando}>
              <FiDollarSign aria-hidden="true" /> {guardando ? 'Guardando…' : 'Registrar abono'}
            </button>
          </div>
        </form>
      </section>

      {deuda && (
        <section className="tarjeta ancho-medio">
          <h2>Deuda acumulada</h2>
          <p className="ayuda">
            {deuda.empresa} · {fecha(deuda.desde)} al {fecha(deuda.hasta)}
          </p>
          <p className="ayuda">
            Deuda por viajes: $ {money(deuda.totalUsd)} · {deuda.cantidad} viajes · ORIGEN:
            viajes normales
            {(deuda.origenes ?? []).length > 0 && ` + ${deuda.origenes.join(' + ')}`}
          </p>
          <p className="ayuda">Servicios: $ {money(deuda.totalServicios)}</p>
          <p className="ayuda">Abonos: $ {money(deuda.totalAbonos)}</p>
          <p className="ayuda">Saldo pendiente</p>
          <p className="total-deuda">$ {money(deuda.saldoUsd)}</p>
          <p className="ayuda">
            Viajes normales: {deuda.cantidadNormales} · Viajes personalizados:{' '}
            {deuda.cantidadPersonalizados} · Total de viajes: {deuda.cantidad}
          </p>
          <table className="tabla abonos">
            <thead>
              <tr>
                <th>Tipo de vehículo</th>
                <th className="derecha">Viajes</th>
                <th className="derecha">Monto $</th>
              </tr>
            </thead>
            <tbody>
              {deuda.porTipo.map((f) => (
                <tr key={f.tipo}>
                  <td>{f.tipo}</td>
                  <td className="derecha">{f.cantidad}</td>
                  <td className="derecha">$ {money(f.monto)}</td>
                </tr>
              ))}
              {deuda.porTipo.length === 0 && (
                <tr>
                  <td colSpan={3}>Sin viajes en el rango.</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <th>TOTAL VIAJES</th>
                <th className="derecha">{deuda.cantidad}</th>
                <th className="derecha">$ {money(deuda.totalUsd)}</th>
              </tr>
            </tfoot>
          </table>

          <h3 className="subtitulo-bloque">Servicios</h3>
          <table className="tabla abonos">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Descripción</th>
                <th className="derecha">Monto $</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {(deuda.servicios ?? []).map((s) => (
                <tr key={s.id}>
                  <td>{fecha(s.fecha)}</td>
                  <td>{s.descripcion}</td>
                  <td className="derecha">$ {money(s.montoUsd)}</td>
                  <td className="derecha">
                    <button
                      type="button"
                      className="icon-btn"
                      title="Eliminar servicio"
                      aria-label="Eliminar servicio"
                      onClick={() => setServicioAEliminar(s)}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {(deuda.servicios ?? []).length === 0 && (
                <tr>
                  <td colSpan={4}>Sin servicios en el rango.</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2}>TOTAL SERVICIOS</th>
                <th className="derecha">$ {money(deuda.totalServicios)}</th>
                <th />
              </tr>
            </tfoot>
          </table>

          <h3 className="subtitulo-bloque">Abonos registrados</h3>
          <table className="tabla abonos">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Referencia bancaria</th>
                <th className="derecha">Monto $</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {deuda.abonos.map((a) => (
                <tr key={a.id}>
                  <td>{fecha(a.fecha)}</td>
                  <td>{a.referencia}</td>
                  <td className="derecha">$ {money(a.montoUsd)}</td>
                  <td className="derecha">
                    <button
                      type="button"
                      className="icon-btn"
                      title="Eliminar abono"
                      aria-label="Eliminar abono"
                      onClick={() => borrarAbono(a.id)}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {deuda.abonos.length === 0 && (
                <tr>
                  <td colSpan={4}>Sin abonos en el rango.</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2}>TOTAL ABONOS</th>
                <th className="derecha">$ {money(deuda.totalAbonos)}</th>
                <th />
              </tr>
            </tfoot>
          </table>

          <div className="acciones">
            <button type="button" className="btn" onClick={verPdf}>
              <FiFileText aria-hidden="true" /> Vista previa PDF
            </button>
          </div>
        </section>
      )}

      {servicioAEliminar && (
        <Confirmar
          titulo="Confirmar eliminación"
          mensaje={`¿Eliminar el servicio del ${fecha(servicioAEliminar.fecha)}?`}
          detalle={`${servicioAEliminar.descripcion} · Monto $ ${money(
            servicioAEliminar.montoUsd,
          )}`}
          etiqueta="Eliminar"
          peligro
          onConfirmar={borrarServicio}
          onCancelar={() => setServicioAEliminar(null)}
        />
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Abonos"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </div>
  )
}
