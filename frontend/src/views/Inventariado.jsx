import { useEffect, useState } from 'react'
import { FiSearch, FiEdit2, FiTrash2, FiFileText } from 'react-icons/fi'
import { api } from '../api/client.js'
import {
  inventarioAForm,
  inventarioPayload,
  inventarioVacio,
  nombreVehiculo,
} from '../api/inventario.js'
import InventarioForm from '../components/InventarioForm.jsx'
import Modal from '../components/Modal.jsx'
import Confirmar from '../components/Confirmar.jsx'
import VistaPreviaPdf from '../components/VistaPreviaPdf.jsx'

const PESTANAS = [
  { id: 'registrar', label: 'Registrar' },
  { id: 'consultar', label: 'Consultar' },
]

/** Inventariado: registrar, consultar, editar y eliminar inventarios. */
export default function Inventariado() {
  const [pestana, setPestana] = useState('registrar')
  const [vehiculos, setVehiculos] = useState([])
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [form, setForm] = useState(() => inventarioVacio())
  const [filtros, setFiltros] = useState({ vehiculoId: '', desde: '', hasta: '' })
  const [filas, setFilas] = useState(null)
  const [editando, setEditando] = useState(null)
  const [formEdicion, setFormEdicion] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')

  useEffect(() => {
    api.get('/vehiculos').then(setVehiculos).catch((e) => setError(e.message))
  }, [])

  function cambiar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function cambiarEdicion(campo, valor) {
    setFormEdicion((f) => ({ ...f, [campo]: valor }))
  }

  const vehiculoElegido = vehiculos.find((v) => v.id === Number(form.vehiculoId))
  const vehiculoEdicion = vehiculos.find((v) => v.id === Number(formEdicion?.vehiculoId))

  async function guardar(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    if (!form.vehiculoId) {
      setError('Seleccione un vehículo.')
      return
    }
    setGuardando(true)
    try {
      await api.post('/inventarios', inventarioPayload(form))
      setAviso('Inventario registrado.')
      setForm(inventarioVacio())
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  function cambiarFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }))
  }

  async function consultar(e) {
    e?.preventDefault?.()
    setError('')
    try {
      const params = new URLSearchParams()
      if (filtros.vehiculoId) params.set('vehiculoId', filtros.vehiculoId)
      if (filtros.desde) params.set('desde', filtros.desde)
      if (filtros.hasta) params.set('hasta', filtros.hasta)
      setFilas(await api.get(`/inventarios?${params.toString()}`))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    if (pestana === 'consultar' && filas === null) consultar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pestana])

  function abrirEdicion(inventario) {
    setEditando(inventario)
    setFormEdicion(inventarioAForm(inventario))
    setError('')
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(`/inventarios/${editando.id}`, inventarioPayload(formEdicion))
      setEditando(null)
      setFormEdicion(null)
      await consultar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(e) {
    e?.preventDefault?.()
    if (!porEliminar) return
    try {
      await api.del(`/inventarios/${porEliminar.id}`)
      setPorEliminar(null)
      await consultar()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className={`vista${pestana === 'consultar' ? ' ancha' : ''}`}>
      <header className="vista-cab">
        <div>
          <h1>Inventariado</h1>
          <p className="sub">
            Inventario por vehículo: estados, seguridad, mantenimiento y campos libres.
          </p>
        </div>
      </header>

      <nav className="pestanas" aria-label="Acciones de inventariado">
        {PESTANAS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={pestana === id ? 'activa' : ''}
            onClick={() => setPestana(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {error && <p className="error">{error}</p>}

      {pestana === 'registrar' && (
        <section className="tarjeta">
          <h2>Registrar inventario</h2>
          <InventarioForm
            form={form}
            cambiar={cambiar}
            vehiculos={vehiculos}
            vehiculo={vehiculoElegido}
            onSubmit={guardar}
            etiqueta={guardando ? 'Guardando…' : 'Registrar inventario'}
          />
          {aviso && <p className="ok">{aviso}</p>}
        </section>
      )}

      {pestana === 'consultar' && (
        <>
          <section className="tarjeta">
            <h2>Filtros</h2>
            <form className="form" onSubmit={consultar}>
              <div className="campos-4">
                <label>
                  Vehículo
                  <select
                    value={filtros.vehiculoId}
                    onChange={(e) => cambiarFiltro('vehiculoId', e.target.value)}
                  >
                    <option value="">Todos los vehículos</option>
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id}>
                        {nombreVehiculo(v)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Desde
                  <input
                    type="date"
                    value={filtros.desde}
                    onChange={(e) => cambiarFiltro('desde', e.target.value)}
                  />
                </label>
                <label>
                  Hasta
                  <input
                    type="date"
                    value={filtros.hasta}
                    min={filtros.desde}
                    onChange={(e) => cambiarFiltro('hasta', e.target.value)}
                  />
                </label>
              </div>
              <div className="acciones">
                <button type="submit" className="btn primario">
                  <FiSearch aria-hidden="true" /> Consultar
                </button>
              </div>
            </form>
          </section>

          <section className="tarjeta">
            <h2>Inventarios</h2>
            {!filas ? (
              <p className="vacio">Consultando…</p>
            ) : filas.length === 0 ? (
              <p className="vacio">Sin inventarios para estos filtros.</p>
            ) : (
              <div className="tabla-envoltura">
                <table className="tabla compacta">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Vehículo</th>
                      <th className="derecha">Kilometraje</th>
                      <th>Aceite</th>
                      <th>Filtro</th>
                      <th className="derecha">Campos</th>
                      <th aria-label="Acciones" />
                    </tr>
                  </thead>
                  <tbody>
                    {filas.map((i) => (
                      <tr key={i.id}>
                        <td>{i.fecha}</td>
                        <td className="texto">{nombreVehiculo(i.vehiculo)}</td>
                        <td className="derecha">{i.kilometraje ?? '—'}</td>
                        <td>{i.aceiteFecha ?? '—'}</td>
                        <td>{i.filtroFecha ?? '—'}</td>
                        <td className="derecha">{i.campos?.length ?? 0}</td>
                        <td className="derecha">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Vista previa PDF"
                            aria-label="Vista previa PDF"
                            onClick={() => setPdfPrevia(`/export/inventarios/${i.id}`)}
                          >
                            <FiFileText aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Editar inventario"
                            aria-label="Editar inventario"
                            onClick={() => abrirEdicion(i)}
                          >
                            <FiEdit2 aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Eliminar inventario"
                            aria-label="Eliminar inventario"
                            onClick={() => setPorEliminar(i)}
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

      {editando && formEdicion && (
        <Modal titulo="Editar inventario" onClose={() => setEditando(null)}>
          <InventarioForm
            form={formEdicion}
            cambiar={cambiarEdicion}
            vehiculos={vehiculos}
            vehiculo={vehiculoEdicion}
            onSubmit={guardarEdicion}
            etiqueta="Guardar cambios"
            onCancelar={() => setEditando(null)}
          />
        </Modal>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Eliminar inventario"
          mensaje={`¿Eliminar el inventario del ${porEliminar.fecha}?`}
          detalle={nombreVehiculo(porEliminar.vehiculo)}
          etiqueta="Eliminar"
          peligro
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Inventario del vehículo"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </div>
  )
}
