import { useEffect, useState } from 'react'
import { FiDownload, FiEdit2, FiFileText, FiSearch, FiTrash2 } from 'react-icons/fi'
import { api, fecha, hoy, money } from '../api/client.js'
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
  Number(d.gasoilBs)
    ? `${money(d.gasoilBs)}/${litrosCorto(d.litrosCalculados)} lts`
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
  const [resumen, setResumen] = useState(null)
  const [fechaExtra, setFechaExtra] = useState(() => hoy())
  const [descExtra, setDescExtra] = useState('SEMANA YAIRA')
  const [montoExtra, setMontoExtra] = useState('100')
  const [conceptoEditando, setConceptoEditando] = useState(null)
  const [choferDesc, setChoferDesc] = useState('')
  const [fechaDesc, setFechaDesc] = useState(() => hoy())
  const [descDesc, setDescDesc] = useState('')
  const [montoDesc, setMontoDesc] = useState('')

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
    const [datos, res] = await Promise.all([
      api.get(`/nomina?${params().toString()}`),
      api.get(`/nomina/resumen?${params().toString()}`),
    ])
    setFilas(datos)
    setResumen(res)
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

  async function agregarExtra(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/nomina/conceptos', {
        tipo: 'extra',
        fecha: fechaExtra,
        descripcion: descExtra.trim(),
        montoUsd: Number(montoExtra),
      })
      setDescExtra('SEMANA YAIRA')
      setMontoExtra('100')
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function agregarDescuento(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/nomina/conceptos', {
        tipo: 'descuento',
        fecha: fechaDesc,
        choferId: Number(choferDesc),
        descripcion: descDesc.trim(),
        montoUsd: Number(montoDesc),
      })
      setDescDesc('')
      setMontoDesc('')
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function abrirEdicionConcepto(c) {
    setError('')
    setConceptoEditando({
      id: c.id,
      tipo: c.tipo,
      fecha: c.fecha || hoy(),
      choferId: c.chofer?.id != null ? String(c.chofer.id) : '',
      descripcion: c.descripcion ?? '',
      montoUsd: String(c.montoUsd ?? ''),
    })
  }

  function cambiarConcepto(campo, valorCampo) {
    setConceptoEditando((c) => ({ ...c, [campo]: valorCampo }))
  }

  async function guardarConcepto(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(`/nomina/conceptos/${conceptoEditando.id}`, {
        fecha: conceptoEditando.fecha,
        choferId:
          conceptoEditando.tipo === 'descuento'
            ? Number(conceptoEditando.choferId)
            : undefined,
        descripcion: conceptoEditando.descripcion.trim(),
        montoUsd: Number(conceptoEditando.montoUsd),
      })
      setConceptoEditando(null)
      await recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function borrarConcepto(id) {
    setError('')
    try {
      await api.del(`/nomina/conceptos/${id}`)
      await recargar()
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

      {resumen && (
        <>
          <section className="tarjeta ancha">
            <h2>Resumen de pagos</h2>
            <p className="ayuda">
              Tasa referencial:{' '}
              {resumen.tasa > 0 ? `Bs ${money(resumen.tasa)} / $` : 'sin tasa registrada'}
            </p>
            <div className="tabla-envoltura">
              <table className="tabla compacta">
                <thead>
                  <tr>
                    <th>Chofer</th>
                    <th>Viajes</th>
                    <th className="derecha">Monto $</th>
                    <th className="derecha">Monto Bs</th>
                    <th className="derecha">Descuento $</th>
                    <th className="derecha">A pagar $</th>
                    <th className="derecha">Total Bs</th>
                  </tr>
                </thead>
                <tbody>
                  {resumen.filas.map((f) => (
                    <tr key={f.choferId ?? f.chofer}>
                      <td>{f.chofer}</td>
                      <td>
                        {f.grupos.map((g) => (
                          <div key={g.grupo}>
                            {g.viajes} VIAJES {g.grupo.toUpperCase()}
                          </div>
                        ))}
                      </td>
                      <td className="derecha">{money(f.montoUsd)}</td>
                      <td className="derecha">{money(f.montoBs)}</td>
                      <td className="derecha">{money(f.descuentoUsd)}</td>
                      <td className="derecha">{money(f.aPagarUsd)}</td>
                      <td className="derecha">{money(f.aPagarBs)}</td>
                    </tr>
                  ))}
                  {resumen.extras.map((e) => (
                    <tr key={`extra-${e.id}`}>
                      <td>
                        {e.descripcion}
                        {e.fecha ? ` · ${fecha(e.fecha)}` : ''}
                      </td>
                      <td></td>
                      <td className="derecha">{money(e.montoUsd)}</td>
                      <td className="derecha">{money(e.montoBs)}</td>
                      <td className="derecha">-</td>
                      <td className="derecha">{money(e.montoUsd)}</td>
                      <td className="derecha">{money(e.montoBs)}</td>
                    </tr>
                  ))}
                  {resumen.filas.length === 0 && resumen.extras.length === 0 && (
                    <tr>
                      <td colSpan={7}>Sin viajes, servicios ni extras en este intervalo.</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan={2}>TOTAL NÓMINA</th>
                    <th className="derecha">$ {money(resumen.totalNominaUsd)}</th>
                    <th className="derecha">Bs {money(resumen.totalNominaBs)}</th>
                    <th></th>
                    <th className="derecha">$ {money(resumen.totalNominaUsd)}</th>
                    <th className="derecha">Bs {money(resumen.totalNominaBs)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section className="tarjeta ancha">
            <h2>Gastos extras y descuentos</h2>
            <div className="rejilla">
              <form className="form" onSubmit={agregarExtra}>
                <h3 className="subtitulo-bloque">Agregar gasto extra</h3>
                <div className="campos-3">
                  <label>
                    Fecha
                    <input
                      type="date"
                      value={fechaExtra}
                      onChange={(e) => setFechaExtra(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Descripción
                    <input
                      type="text"
                      maxLength={200}
                      value={descExtra}
                      onChange={(e) => setDescExtra(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Monto $
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={montoExtra}
                      onChange={(e) => setMontoExtra(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <div className="acciones">
                  <button type="submit" className="btn primario">
                    Agregar extra
                  </button>
                </div>
              </form>

              <form className="form" onSubmit={agregarDescuento}>
                <h3 className="subtitulo-bloque">Agregar descuento</h3>
                <div className="campos-4">
                  <label>
                    Chofer
                    <select
                      value={choferDesc}
                      onChange={(e) => setChoferDesc(e.target.value)}
                      required
                    >
                      <option value="">Seleccione...</option>
                      {resumen.filas.map(
                        (f) =>
                          f.choferId != null && (
                            <option key={f.choferId} value={f.choferId}>
                              {f.chofer}
                            </option>
                          ),
                      )}
                    </select>
                  </label>
                  <label>
                    Fecha
                    <input
                      type="date"
                      value={fechaDesc}
                      onChange={(e) => setFechaDesc(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Descripción
                    <input
                      type="text"
                      maxLength={200}
                      value={descDesc}
                      onChange={(e) => setDescDesc(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Monto $
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={montoDesc}
                      onChange={(e) => setMontoDesc(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <div className="acciones">
                  <button type="submit" className="btn primario">
                    Agregar descuento
                  </button>
                </div>
              </form>
            </div>

            {resumen.conceptos.length > 0 && (
              <div className="tabla-envoltura">
                <table className="tabla compacta">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Fecha</th>
                      <th>Chofer</th>
                      <th>Descripción</th>
                      <th className="derecha">Monto $</th>
                      <th aria-label="Acciones" />
                    </tr>
                  </thead>
                  <tbody>
                    {resumen.conceptos.map((c) => (
                      <tr key={c.id}>
                        <td>{c.tipo === 'extra' ? 'Extra' : 'Descuento'}</td>
                        <td>{c.fecha ? fecha(c.fecha) : '-'}</td>
                        <td>
                          {c.chofer
                            ? `${c.chofer.nombre ?? ''} ${c.chofer.apellido ?? ''}`.trim()
                            : '—'}
                        </td>
                        <td>{c.descripcion}</td>
                        <td className="derecha">{money(c.montoUsd)}</td>
                        <td className="derecha">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Editar"
                            aria-label="Editar"
                            onClick={() => abrirEdicionConcepto(c)}
                          >
                            <FiEdit2 aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Eliminar"
                            aria-label="Eliminar"
                            onClick={() => borrarConcepto(c.id)}
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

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

      {conceptoEditando && (
        <Modal
          titulo={
            conceptoEditando.tipo === 'descuento'
              ? 'Editar descuento'
              : 'Editar gasto extra'
          }
          onClose={() => setConceptoEditando(null)}
        >
          <form className="form" onSubmit={guardarConcepto}>
            <div className="campos-3">
              <label>
                Fecha
                <input
                  type="date"
                  value={conceptoEditando.fecha}
                  onChange={(e) => cambiarConcepto('fecha', e.target.value)}
                  required
                />
              </label>
              <label>
                Descripción
                <input
                  type="text"
                  maxLength={200}
                  value={conceptoEditando.descripcion}
                  onChange={(e) => cambiarConcepto('descripcion', e.target.value)}
                  required
                />
              </label>
              <label>
                Monto $
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={conceptoEditando.montoUsd}
                  onChange={(e) => cambiarConcepto('montoUsd', e.target.value)}
                  required
                />
              </label>
              {conceptoEditando.tipo === 'descuento' && (
                <label>
                  Chofer
                  <select
                    value={conceptoEditando.choferId}
                    onChange={(e) => cambiarConcepto('choferId', e.target.value)}
                    required
                  >
                    <option value="">Seleccione...</option>
                    {choferes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {`${c.nombre ?? ''} ${c.apellido ?? ''}`.trim()}
                      </option>
                    ))}
                    {conceptoEditando.choferId &&
                      !choferes.some(
                        (c) => String(c.id) === conceptoEditando.choferId,
                      ) && (
                        <option value={conceptoEditando.choferId}>
                          Chofer #{conceptoEditando.choferId}
                        </option>
                      )}
                  </select>
                </label>
              )}
            </div>
            {error && <p className="error">{error}</p>}
            <div className="acciones">
              <button type="submit" className="btn primario">
                Guardar cambios
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setConceptoEditando(null)}
              >
                Cancelar
              </button>
            </div>
          </form>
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
