import { useEffect, useState } from 'react'
import { FiDownload, FiFileText, FiSearch } from 'react-icons/fi'
import { api, fecha, money } from '../api/client.js'
import { servicioAForm, servicioPayload } from '../api/servicios.js'
import Modal from '../components/Modal.jsx'
import ServicioEspecialForm from '../components/ServicioEspecialForm.jsx'
import VistaPreviaPdf from '../components/VistaPreviaPdf.jsx'
import CrearViaje from './CrearViaje.jsx'

const vacioFiltros = { desde: '', hasta: '', choferId: '' }

const valor = (v) => (Number(v) ? money(v) : '-')
const dual = (bs, usd) =>
  Number(bs) || Number(usd) ? `Bs ${money(bs)} / $ ${money(usd)}` : '-'
const litrosCorto = (v) =>
  (Number(v) || 0).toLocaleString('es-VE', { maximumFractionDigits: 2 })
const gasoilBsLts = (d) =>
  Number(d.gasoilBs) || Number(d.litros)
    ? `${money(d.gasoilBs)}/${litrosCorto(d.litros)} lts`
    : '-'

/** Resumen de nómina: una tabla por chofer en el intervalo consultado. */
export default function Nomina() {
  const [choferes, setChoferes] = useState([])
  const [titulosServicio, setTitulosServicio] = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [filtros, setFiltros] = useState(vacioFiltros)
  const [filas, setFilas] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')
  const [error, setError] = useState('')
  const [viajeEditando, setViajeEditando] = useState(null)
  const [servicioEditando, setServicioEditando] = useState(null)
  const [formServicio, setFormServicio] = useState(null)

  useEffect(() => {
    api.get('/choferes').then(setChoferes).catch(() => {})
    api.get('/titulos-servicio').then(setTitulosServicio).catch(() => {})
    api.get('/vehiculos').then(setVehiculos).catch(() => {})
  }, [])

  function cambiar(campo, valorCampo) {
    setFiltros((f) => ({ ...f, [campo]: valorCampo }))
  }

  function params() {
    const p = new URLSearchParams()
    if (filtros.desde) p.set('desde', filtros.desde)
    if (filtros.hasta) p.set('hasta', filtros.hasta)
    if (filtros.choferId) p.set('choferId', filtros.choferId)
    return p
  }

  async function recargar() {
    const datos = await api.get(`/nomina?${params().toString()}`)
    setFilas(datos)
  }

  async function consultar(e) {
    e.preventDefault()
    setError('')
    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
      setError('La fecha "Desde" no puede ser posterior a la fecha "Hasta".')
      return
    }
    try {
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function abrirDetalle(d) {
    setError('')
    try {
      if (d.origen === 'SERVICIO ESPECIAL') {
        const servicio = await api.get(`/servicios-especiales/${d.id}`)
        setServicioEditando(servicio)
        setFormServicio(servicioAForm(servicio))
      } else {
        const viaje = await api.get(`/viajes/${d.id}`)
        setViajeEditando({
          viaje,
          personalizado: d.origen === 'PERSONALIZADO',
        })
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function cambiarFormServicio(campo, valorCampo) {
    setFormServicio((f) => ({ ...f, [campo]: valorCampo }))
  }

  async function guardarServicio(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(
        `/servicios-especiales/${servicioEditando.id}`,
        servicioPayload(formServicio),
      )
      setServicioEditando(null)
      setFormServicio(null)
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function cerrarEdicionViaje() {
    setViajeEditando(null)
    try {
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function exportarPdf() {
    setPdfPrevia(`/export/nomina?${params().toString()}`)
  }

  async function exportarExcel() {
    setError('')
    try {
      const res = await fetch(`/api/export/nomina/xlsx?${params().toString()}`)
      if (!res.ok) {
        let mensaje = `Error ${res.status}`
        try {
          const cuerpo = await res.json()
          if (cuerpo?.message) mensaje = cuerpo.message
        } catch {
          /* respuesta sin cuerpo JSON */
        }
        throw new Error(mensaje)
      }
      const blob = await res.blob()
      const cd = res.headers.get('content-disposition') ?? ''
      const nombre = cd.match(/filename="?([^";]+)"?/i)?.[1] ?? 'nomina.xlsx'
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = nombre
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="vista ancha">
      <header className="vista-cab">
        <div>
          <h1>Nómina</h1>
          <p className="sub">
            Resumen de gastos y pago por chofer: viajes normales, personalizados y servicios
            especiales.
          </p>
        </div>
      </header>

      <section className="tarjeta">
        <h2>Filtros</h2>
        <form className="form" onSubmit={consultar}>
          <div className="campos-3">
            <label>
              Desde
              <input
                type="date"
                value={filtros.desde}
                onChange={(e) => cambiar('desde', e.target.value)}
              />
            </label>
            <label>
              Hasta
              <input
                type="date"
                value={filtros.hasta}
                min={filtros.desde}
                onChange={(e) => cambiar('hasta', e.target.value)}
              />
            </label>
            <label>
              Chofer
              <select
                value={filtros.choferId}
                onChange={(e) => cambiar('choferId', e.target.value)}
              >
                <option value="">Todos los choferes</option>
                {choferes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {`${c.nombre ?? ''} ${c.apellido ?? ''}`.trim()}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="acciones">
            <button type="submit" className="btn primario">
              <FiSearch aria-hidden="true" /> Consultar
            </button>
            <button
              type="button"
              className="btn"
              onClick={exportarPdf}
              disabled={!filas || filas.length === 0}
            >
              <FiFileText aria-hidden="true" /> Exportar a PDF
            </button>
            <button
              type="button"
              className="btn"
              onClick={exportarExcel}
              disabled={!filas || filas.length === 0}
            >
              <FiDownload aria-hidden="true" /> Exportar a Excel
            </button>
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      {filas && filas.length === 0 && (
        <p className="vacio">Sin viajes ni servicios en este intervalo.</p>
      )}

      {filas &&
        filas.map((f) => (
          <section className="tarjeta nomina-bloque" key={f.choferId ?? f.chofer}>
            <div>
              <div className="nomina-chofer">{f.chofer}</div>
              <div className="nomina-sub">{f.vehiculos.join(' · ') || 'SIN VEHÍCULO'}</div>
              <div className="nomina-sub">{f.recorridos.join(' · ') || '—'}</div>
            </div>

            <div className="nomina-meta">
              <div>
                <span>FECHA INICIO</span>
                <strong>{f.fechaInicio ? fecha(f.fechaInicio) : '-'}</strong>
              </div>
              <div>
                <span>FECHA TERMINO</span>
                <strong>{f.fechaFin ? fecha(f.fechaFin) : '-'}</strong>
              </div>
              <div>
                <span>VIAJES</span>
                <strong>{f.viajes}</strong>
              </div>
            </div>

            <h3 className="nomina-detalle-titulo">Detalle de viajes</h3>
            <div className="tabla-envoltura">
              <table className="tabla compacta nomina-detalle">
                <thead>
                  <tr>
                    <th>Origen</th>
                    <th>Título</th>
                    <th>Fecha inicio</th>
                    <th>Fecha fin</th>
                    <th>Vehículo</th>
                    <th>Recorrido</th>
                    <th>Gastos varios</th>
                    <th className="derecha">Litros</th>
                    <th className="derecha">Viáticos Bs</th>
                    <th className="derecha">Peajes Bs</th>
                    <th className="derecha">Gasoil Bs/Lts</th>
                    <th className="derecha">Pago chofer</th>
                    <th className="derecha">Tasa</th>
                    <th className="derecha">Total gastos sin pago chofer</th>
                    <th className="derecha">Total GTS</th>
                  </tr>
                </thead>
                <tbody>
                  {f.detalle.map((d) => (
                    <tr
                      key={`${d.origen}-${d.id}`}
                      title="Doble clic para editar"
                      onDoubleClick={() => abrirDetalle(d)}
                    >
                      <td>{d.origen}</td>
                      <td className="texto">{d.titulo || '—'}</td>
                      <td>{d.fechaInicio ? fecha(d.fechaInicio) : '-'}</td>
                      <td>{d.fechaFin ? fecha(d.fechaFin) : '-'}</td>
                      <td>{d.vehiculo}</td>
                      <td className="texto">{d.recorrido}</td>
                      <td className="texto">{d.gastosVarios || ''}</td>
                      <td className="derecha">{valor(d.litros)}</td>
                      <td className="derecha">{valor(d.viaticosBs)}</td>
                      <td className="derecha">{valor(d.peajesBs)}</td>
                      <td className="derecha">{gasoilBsLts(d)}</td>
                      <td className="derecha">{dual(d.pagoChoferBs, d.pagoChoferUsd)}</td>
                      <td className="derecha">{valor(d.tasa)}</td>
                      <td className="derecha">{dual(d.totalGastosBs, d.totalGastosUsd)}</td>
                      <td className="derecha">
                        {dual(d.totalGastosViajesBs, d.totalGastosViajesUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="nomina-detalle-titulo">Resumen</h3>
            <div className="tabla-envoltura">
              <table className="tabla nomina-tabla">
                <thead>
                  <tr>
                    <th>GASTOS VIAJES</th>
                    <th className="derecha">LITROS</th>
                    <th className="derecha">DOLAR</th>
                    <th className="derecha">BOLIVARES</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>VIATICOS</td>
                    <td></td>
                    <td className="derecha">{valor(f.viaticosUsd)}</td>
                    <td className="derecha">{valor(f.viaticosBs)}</td>
                  </tr>
                  <tr>
                    <td>PEAJES</td>
                    <td></td>
                    <td className="derecha">{valor(f.peajesUsd)}</td>
                    <td className="derecha">{valor(f.peajesBs)}</td>
                  </tr>
                  <tr>
                    <td>GASOIL</td>
                    <td className="derecha">{valor(f.gasoilLitros)}</td>
                    <td className="derecha">{valor(f.gasoilUsd)}</td>
                    <td className="derecha">{valor(f.gasoilBs)}</td>
                  </tr>
                  {(Number(f.gastosVariosBs) || Number(f.gastosVariosUsd)) > 0 && (
                    <tr>
                      <td>GASTOS VARIOS</td>
                      <td></td>
                      <td className="derecha">{valor(f.gastosVariosUsd)}</td>
                      <td className="derecha">{valor(f.gastosVariosBs)}</td>
                    </tr>
                  )}
                  <tr className="nomina-total">
                    <td>TOTAL GASTOS</td>
                    <td></td>
                    <td className="derecha">{valor(f.totalGastosUsd)}</td>
                    <td className="derecha">{valor(f.totalGastosBs)}</td>
                  </tr>
                  <tr className="nomina-total">
                    <td>PAGO CHOFER</td>
                    <td></td>
                    <td className="derecha">{valor(f.pagoChoferUsd)}</td>
                    <td className="derecha">{valor(f.pagoChoferBs)}</td>
                  </tr>
                  <tr className="nomina-total">
                    <td>TOTAL GTS VIAJES</td>
                    <td></td>
                    <td className="derecha">{valor(f.totalGastosViajesUsd)}</td>
                    <td className="derecha">{valor(f.totalGastosViajesBs)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="nomina-pago-final">
              <span>PAGO CHOFER</span>
              <strong>{f.pagoChoferBs ? `Bs ${money(f.pagoChoferBs)}` : '-'}</strong>
            </div>
          </section>
        ))}

      {viajeEditando && (
        <CrearViaje
          key={viajeEditando.viaje.id}
          viaje={viajeEditando.viaje}
          personalizado={viajeEditando.personalizado}
          enModal
          onGuardado={cerrarEdicionViaje}
        />
      )}

      {servicioEditando && formServicio && (
        <Modal
          titulo="Editar servicio especial"
          onClose={() => {
            setServicioEditando(null)
            setFormServicio(null)
          }}
          ancho="amplio"
        >
          <ServicioEspecialForm
            form={formServicio}
            cambiar={cambiarFormServicio}
            titulos={titulosServicio}
            vehiculos={vehiculos}
            choferes={choferes}
            onSubmit={guardarServicio}
            etiqueta="Guardar cambios"
            onCancelar={() => {
              setServicioEditando(null)
              setFormServicio(null)
            }}
          />
          {error && <p className="error">{error}</p>}
        </Modal>
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Nómina"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </div>
  )
}
