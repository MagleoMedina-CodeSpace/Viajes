import { useEffect, useState } from 'react'
import { FiFileText, FiEdit2, FiTrash2, FiPrinter } from 'react-icons/fi'
import { api } from '../api/client.js'
import { nombreVehiculo } from '../api/inventario.js'
import { etiquetaAForm, etiquetaPayload, etiquetaVacia } from '../api/etiqueta.js'
import Modal from './Modal.jsx'
import Confirmar from './Confirmar.jsx'
import VistaPreviaPdf from './VistaPreviaPdf.jsx'

const VACIO = etiquetaVacia()

/** Formulario reutilizado por el alta y la edición de etiquetas. */
function Formulario({ form, cambiar, vehiculos, onSubmit, etiqueta, onCancelar }) {
  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="campos-4">
        <label>
          Vehículo
          <select
            value={form.vehiculoId}
            onChange={(e) => cambiar('vehiculoId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {nombreVehiculo(v)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Fecha
          <input type="date" value={form.fecha} onChange={(e) => cambiar('fecha', e.target.value)} />
        </label>
        <label>
          Kilometraje actual
          <input
            type="number"
            min="0"
            step="1"
            value={form.kilometraje}
            onChange={(e) => cambiar('kilometraje', e.target.value)}
          />
        </label>
        <label>
          Próximo cambio (km)
          <input
            type="number"
            min="0"
            step="1"
            value={form.proximoKm}
            onChange={(e) => cambiar('proximoKm', e.target.value)}
          />
        </label>
        <label>
          Marca del aceite
          <input
            type="text"
            maxLength={100}
            placeholder="Ej.: 15W40"
            value={form.aceiteMarca}
            onChange={(e) => cambiar('aceiteMarca', e.target.value)}
          />
        </label>
        <label>
          Filtro de aceite
          <span className="campo-km">
            <input
              type="number"
              min="0"
              step="1"
              value={form.filtroAceite}
              onChange={(e) => cambiar('filtroAceite', e.target.value)}
            />
            <span className="km-sufijo">Km</span>
          </span>
        </label>
        <label>
          Filtro de aire
          <span className="campo-km">
            <input
              type="number"
              min="0"
              step="1"
              value={form.filtroAire}
              onChange={(e) => cambiar('filtroAire', e.target.value)}
            />
            <span className="km-sufijo">Km</span>
          </span>
        </label>
        <label>
          Filtro de gasoil
          <span className="campo-km">
            <input
              type="number"
              min="0"
              step="1"
              value={form.filtroGasoil}
              onChange={(e) => cambiar('filtroGasoil', e.target.value)}
            />
            <span className="km-sufijo">Km</span>
          </span>
        </label>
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

/** Pestaña Etiquetas: registro y pegatinas de mantenimiento. */
export default function EtiquetasMantenimiento({ vehiculos }) {
  const [filas, setFilas] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [editando, setEditando] = useState(null)
  const [formEdicion, setFormEdicion] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  function cargar() {
    return api.get('/etiquetas').then(setFilas)
  }

  useEffect(() => {
    cargar().catch((e) => setError(e.message))
  }, [])

  function cambiar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function cambiarEdicion(campo, valor) {
    setFormEdicion((f) => ({ ...f, [campo]: valor }))
  }

  async function guardar(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    if (!form.vehiculoId) {
      setError('Seleccione un vehículo.')
      return
    }
    try {
      await api.post('/etiquetas', etiquetaPayload(form))
      setAviso('Etiqueta registrada.')
      setForm(etiquetaVacia())
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function abrirEdicion(fila) {
    setEditando(fila)
    setFormEdicion(etiquetaAForm(fila))
    setError('')
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(`/etiquetas/${editando.id}`, etiquetaPayload(formEdicion))
      setEditando(null)
      setFormEdicion(null)
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function imprimirTodas() {
    if (!filas || filas.length === 0) {
      setError('No hay etiquetas para imprimir.')
      return
    }
    setError('')
    setPdfPrevia('/export/etiquetas')
  }

  async function eliminar(e) {    e?.preventDefault?.()
    if (!porEliminar) return
    try {
      await api.del(`/etiquetas/${porEliminar.id}`)
      setPorEliminar(null)
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      {error && <p className="error">{error}</p>}

      <section className="tarjeta">
        <h2>Registrar etiqueta de mantenimiento</h2>
        <p className="ayuda">
          Datos del cambio de aceite y filtros. La pegatina usa el modelo Clásico Cabelum.
        </p>
        <Formulario
          form={form}
          cambiar={cambiar}
          vehiculos={vehiculos}
          onSubmit={guardar}
          etiqueta="Registrar etiqueta"
        />
        {aviso && <p className="ok">{aviso}</p>}
      </section>

      <section className="tarjeta">
        <h2>Etiquetas registradas</h2>
        <div className="acciones">
          <button
            type="button"
            className="btn"
            onClick={imprimirTodas}
            disabled={!filas || filas.length === 0}
          >
            <FiPrinter aria-hidden="true" /> Imprimir todas las pegatinas
          </button>
        </div>
        {!filas ? (
          <p className="vacio">Cargando…</p>
        ) : filas.length === 0 ? (
          <p className="vacio">Sin etiquetas registradas.</p>
        ) : (
          <div className="tabla-envoltura">
            <table className="tabla compacta">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Vehículo</th>
                  <th className="derecha">Km actual</th>
                  <th className="derecha">Próximo</th>
                  <th>Aceite</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.id}>
                    <td>{f.fecha}</td>
                    <td className="texto">{nombreVehiculo(f.vehiculo)}</td>
                    <td className="derecha">{f.kilometraje}</td>
                    <td className="derecha">{f.proximoKm}</td>
                    <td>{f.aceiteMarca || '—'}</td>
                    <td className="derecha">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Vista previa de la etiqueta"
                        aria-label="Vista previa de la etiqueta"
                        onClick={() => setPdfPrevia(`/export/etiquetas/${f.id}`)}
                      >
                        <FiFileText aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Editar etiqueta"
                        aria-label="Editar etiqueta"
                        onClick={() => abrirEdicion(f)}
                      >
                        <FiEdit2 aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Eliminar etiqueta"
                        aria-label="Eliminar etiqueta"
                        onClick={() => setPorEliminar(f)}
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

      {editando && formEdicion && (
        <Modal titulo="Editar etiqueta" onClose={() => setEditando(null)}>
          <Formulario
            form={formEdicion}
            cambiar={cambiarEdicion}
            vehiculos={vehiculos}
            onSubmit={guardarEdicion}
            etiqueta="Guardar cambios"
            onCancelar={() => setEditando(null)}
          />
        </Modal>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Eliminar etiqueta"
          mensaje={`¿Eliminar la etiqueta del ${porEliminar.fecha}?`}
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
          titulo="Vista previa · Etiqueta de mantenimiento"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </>
  )
}
