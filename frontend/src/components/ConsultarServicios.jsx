import { useEffect, useState } from 'react'
import { FiEdit, FiFileText, FiSearch, FiTrash2 } from 'react-icons/fi'
import { api, fecha, money } from '../api/client.js'
import { servicioAForm, servicioPayload } from '../api/servicio.js'
import Confirmar from './Confirmar.jsx'
import Modal from './Modal.jsx'
import ServicioForm from './ServicioForm.jsx'
import VistaPreviaPdf from './VistaPreviaPdf.jsx'

/** Consultar: filtros, tabla con totales, edición, eliminación y PDF. */
export default function ConsultarServicios() {
  const [empresas, setEmpresas] = useState([])
  const [filtros, setFiltros] = useState({ empresaId: '', desde: '', hasta: '', texto: '' })
  const [filas, setFilas] = useState(null)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/empresas').then(setEmpresas).catch((e) => setError(e.message))
  }, [])

  function cambiarFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }))
  }

  function params() {
    const p = new URLSearchParams()
    if (filtros.empresaId) p.set('empresaId', filtros.empresaId)
    if (filtros.desde) p.set('desde', filtros.desde)
    if (filtros.hasta) p.set('hasta', filtros.hasta)
    if (filtros.texto.trim()) p.set('texto', filtros.texto.trim())
    return p
  }

  async function consultar(e) {
    e?.preventDefault?.()
    setError('')
    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
      setError('La fecha "Desde" no puede ser posterior a la fecha "Hasta".')
      return
    }
    try {
      setFilas(await api.get(`/servicios?${params().toString()}`))
    } catch (err) {
      setError(err.message)
    }
  }

  function abrirEdicion(servicio) {
    setEditando(servicio)
    setForm(servicioAForm(servicio))
    setError('')
  }

  function cambiarForm(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(`/servicios/${editando.id}`, servicioPayload(form))
      setEditando(null)
      setForm(null)
      await consultar(e)
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(e) {
    e?.preventDefault?.()
    try {
      await api.del(`/servicios/${porEliminar.id}`)
      setPorEliminar(null)
      await consultar(e)
    } catch (err) {
      setError(err.message)
    }
  }

  const totalUsd = filas ? filas.reduce((s, f) => s + Number(f.montoUsd || 0), 0) : 0
  const totalGastos = filas
    ? filas.reduce((s, f) => s + Number(f.totalGastosBs || 0), 0)
    : 0

  return (
    <>
      <div className="rejilla">
        <section className="tarjeta">
          <h2>Filtros</h2>
          <form onSubmit={consultar} className="form">
            <div className="campos-4">
              <label>
                Empresa
                <select
                  value={filtros.empresaId}
                  onChange={(e) => cambiarFiltro('empresaId', e.target.value)}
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
              <label>
                Descripción
                <input
                  type="text"
                  value={filtros.texto}
                  placeholder="Buscar en la descripción"
                  onChange={(e) => cambiarFiltro('texto', e.target.value)}
                />
              </label>
            </div>
            <div className="acciones">
              <button type="submit" className="btn primario">
                <FiSearch aria-hidden="true" /> Consultar
              </button>
              {filas && filas.length > 0 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setPdfPrevia(`/export/servicios?${params().toString()}`)}
                >
                  <FiFileText aria-hidden="true" /> Exportar a PDF
                </button>
              )}
            </div>
          </form>
          {error && <p className="error">{error}</p>}
        </section>
      </div>

      {filas && (
        <section className="tarjeta ancho-completo">
          <h2>Servicios</h2>
          {filas.length === 0 ? (
            <p className="vacio">Sin servicios en este intervalo.</p>
          ) : (
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Empresa</th>
                    <th>Descripción</th>
                    <th className="derecha">Monto $</th>
                    <th className="derecha">Gastos Bs</th>
                    <th className="centro">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.map((s) => (
                    <tr key={s.id}>
                      <td>{fecha(s.fecha)}</td>
                      <td>{s.empresa?.nombre ?? '—'}</td>
                      <td>{s.descripcion}</td>
                      <td className="derecha">{money(s.montoUsd)}</td>
                      <td className="derecha">{money(s.totalGastosBs)}</td>
                      <td className="centro">
                        <button
                          type="button"
                          className="btn-pequeno"
                          title="Editar"
                          onClick={() => abrirEdicion(s)}
                        >
                          <FiEdit aria-hidden="true" /> Editar
                        </button>
                        <button
                          type="button"
                          className="btn pequeno peligro"
                          title="Eliminar"
                          onClick={() => setPorEliminar(s)}
                        >
                          <FiTrash2 aria-hidden="true" /> Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="suma">
                    <td colSpan={3}>TOTAL</td>
                    <td className="derecha">{money(totalUsd)}</td>
                    <td className="derecha">{money(totalGastos)}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          <p className="ayuda">
            {filas.length} servicio{filas.length === 1 ? '' : 's'} ·{' '}
            {filtros.desde || filtros.hasta
              ? `${filtros.desde ? fecha(filtros.desde) : 'inicio'} al ${
                  filtros.hasta ? fecha(filtros.hasta) : 'hoy'
                }`
              : 'histórico general'}
          </p>
        </section>
      )}

      {editando && form && (
        <Modal titulo="Editar servicio" onClose={() => setEditando(null)} ancho="amplio">
          <ServicioForm
            form={form}
            cambiar={cambiarForm}
            empresas={empresas}
            onSubmit={guardarEdicion}
            etiqueta="Guardar cambios"
            onCancelar={() => setEditando(null)}
          />
          {error && <p className="error">{error}</p>}
        </Modal>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Confirmar eliminación"
          mensaje={`¿Eliminar el servicio del ${fecha(porEliminar.fecha)}?`}
          detalle={`${porEliminar.descripcion} · Monto $ ${money(porEliminar.montoUsd)}`}
          etiqueta="Eliminar"
          peligro
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Servicios"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </>
  )
}
