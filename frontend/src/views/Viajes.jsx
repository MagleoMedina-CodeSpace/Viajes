import { useEffect, useState } from 'react'
import { FiEdit2, FiTrash2, FiX, FiCheck } from 'react-icons/fi'
import { api, money, fecha } from '../api/client.js'
import { gastosViaje } from '../api/gastos.js'
import Modal from '../components/Modal.jsx'
import Confirmar from '../components/Confirmar.jsx'
import CrearViaje from './CrearViaje.jsx'

/** Filas por bloque de la tabla: más de esto y la interfaz deja de responder. */
const POR_PAGINA = 200

export default function Viajes() {
  const [lista, setLista] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [empresaId, setEmpresaId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [sinViajes, setSinViajes] = useState(false)
  const [porEliminar, setPorEliminar] = useState(null)
  // Viaje que se edita en un modal, sin salir de la vista de viajes.
  const [editando, setEditando] = useState(null)
  // Con miles de viajes la tabla entera deja la interfaz sin respuesta: se
  // pintan bloques de POR_PAGINA filas y se pagina.
  const [pagina, setPagina] = useState(0)

  function cargar() {
    const params = new URLSearchParams()
    if (empresaId) params.set('empresaId', empresaId)
    if (desde) params.set('desde', desde)
    if (hasta) params.set('hasta', hasta)
    const sufijo = params.toString() ? `?${params.toString()}` : ''
    return api.get(`/viajes${sufijo}`).then((datos) => {
      setLista(datos)
      return datos
    })
  }

  useEffect(() => {
    api.get('/empresas').then(setEmpresas).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    cargar()
      .then((listaCargada) => {
        const conFiltro = Boolean(empresaId || desde || hasta)
        if (conFiltro && listaCargada.length === 0) {
          setSinViajes(true)
        } else {
          setSinViajes(false)
        }
      })
      .catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaId, desde, hasta])

  async function eliminar() {
    const viaje = porEliminar
    setPorEliminar(null)
    if (!viaje) return
    setError('')
    setAviso('')
    try {
      await api.del(`/viajes/${viaje.id}`)
      setAviso('Viaje eliminado.')
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  /** Cierra el modal de edición y recarga lista y totales. */
  function cerrarEdicion() {
    setEditando(null)
    cargar().catch((e) => setError(e.message))
  }

  const totalBs = lista.reduce((suma, v) => suma + (Number(v.totalBs) || 0), 0)
  const totalUsd = lista.reduce((suma, v) => suma + (Number(v.totalUsd) || 0), 0)

  // Bloque visible de la tabla (los totales del encabezado son de TODA la lista).
  const totalPaginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
  const paginaSegura = Math.min(pagina, totalPaginas - 1)
  const filas = lista.slice(paginaSegura * POR_PAGINA, (paginaSegura + 1) * POR_PAGINA)

  return (
    <div className="vista ancha">
      <header className="vista-cab">
        <div>
          <h1>Viajes</h1>
          <p className="sub">Viajes registrados, ordenados del más reciente al más antiguo.</p>
        </div>
        <div className="totales">
          <span className="contador">{lista.length} viajes</span>
          <span className="contador acento">{money(totalBs)} Bs</span>
          <span className="contador acento">$ {money(totalUsd)}</span>
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      {aviso && <p className="ok">{aviso}</p>}

      <section className="tarjeta">
        <div className="campos-3">
          <label>
            Empresa
            <select
              value={empresaId}
              onChange={(e) => {
                setEmpresaId(e.target.value)
                setPagina(0)
              }}
            >
              <option value="">Todas las empresas</option>
              {empresas.map((em) => (
                <option key={em.id} value={em.id}>
                  {em.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Desde
            <input
              type="date"
              value={desde}
              onChange={(e) => {
                setDesde(e.target.value)
                setPagina(0)
              }}
            />
          </label>
          <label>
            Hasta
            <input
              type="date"
              value={hasta}
              min={desde}
              onChange={(e) => {
                setHasta(e.target.value)
                setPagina(0)
              }}
            />
          </label>
        </div>
        <div className="acciones">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setEmpresaId('')
              setDesde('')
              setHasta('')
              setPagina(0)
            }}
          >
            <FiX aria-hidden="true" /> Limpiar filtros
          </button>
        </div>
      </section>

      {lista.length === 0 ? (
        <p className="vacio">
          Sin viajes que mostrar. Ajuste los filtros o vaya a <strong>Crear viajes</strong>.
        </p>
      ) : (
        <section className="tarjeta">
          <div className="tabla-envoltura">
            <table className="tabla compacta viajes">
              <thead>
                <tr>
                  <th className="centro">Acciones</th>
                  <th>Inicio</th>
                  <th>Tipo vehículo</th>
                  <th>Chofer</th>
                  <th className="derecha">Gastos</th>
                  <th className="derecha">Total $</th>
                  <th>Carga</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((viaje) => {
                  const gasto = gastosViaje(viaje)
                  return (
                    <tr key={viaje.id}>
                      <td className="centro">
                        <button type="button" className="btn-pequeno" onClick={() => setEditando(viaje)}>
                          <FiEdit2 aria-hidden="true" /> Editar
                        </button>
                        <button
                          type="button"
                          className="btn pequeno peligro"
                          onClick={() => setPorEliminar(viaje)}
                        >
                          <FiTrash2 aria-hidden="true" /> Eliminar
                        </button>
                      </td>
                      <td>{fecha(viaje.fechaInicio)}</td>
                      <td>{viaje.vehiculo?.tipo || '—'}</td>
                      <td>
                        {viaje.chofer.nombre} {viaje.chofer.apellido}
                      </td>
                      <td className="derecha">
                        Bs {money(gasto.bs)} / $ {money(gasto.usd)}
                      </td>
                      <td className="derecha">{money(viaje.totalUsd)}</td>
                      <td>{viaje.carga}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {totalPaginas > 1 && (
            <div className="acciones">
              <button
                type="button"
                className="btn"
                disabled={paginaSegura === 0}
                onClick={() => setPagina(paginaSegura - 1)}
              >
                Anterior
              </button>
              <span className="contador">
                Página {paginaSegura + 1} de {totalPaginas}
              </span>
              <button
                type="button"
                className="btn"
                disabled={paginaSegura >= totalPaginas - 1}
                onClick={() => setPagina(paginaSegura + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </section>
      )}

      {sinViajes && (
        <Modal
          titulo="Sin viajes"
          onClose={() => setSinViajes(false)}
        >
          <p>No hay viajes para esta empresa en este intervalo de fechas.</p>
          <div className="acciones">
            <button type="button" className="btn primario" onClick={() => setSinViajes(false)}>
              <FiCheck aria-hidden="true" /> Aceptar
            </button>
          </div>
        </Modal>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Confirmar eliminación"
          mensaje={`¿Eliminar el viaje del ${fecha(porEliminar.fechaInicio)} al chofer ${porEliminar.chofer.nombre}?`}
          detalle={`Total Bs ${money(porEliminar.totalBs)} · $ ${money(porEliminar.totalUsd)}`}
          etiqueta="Eliminar"
          peligro
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}

      {editando && (
        <CrearViaje key={editando.id} viaje={editando} enModal onGuardado={cerrarEdicion} />
      )}
    </div>
  )
}
