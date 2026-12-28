import { useEffect, useState } from 'react'
import { FiEdit, FiFileText, FiSearch, FiTrash2 } from 'react-icons/fi'
import { api, fecha, money } from '../api/client.js'
import {
  nombreVehiculo,
  servicioAForm,
  servicioPayload,
  servicioVacio,
} from '../api/servicios.js'
import Confirmar from './Confirmar.jsx'
import Modal from './Modal.jsx'
import ServicioEspecialForm from './ServicioEspecialForm.jsx'
import VistaPreviaPdf from './VistaPreviaPdf.jsx'

const red2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100

/** Suma de cada columna numérica para la fila TOTAL. */
function sumarFilas(filas) {
  const suma = {
    pagoContratadoUsd: 0,
    pagoChoferBs: 0,
    litros: 0,
    gastoCombustibleBs: 0,
    peajesBs: 0,
    caleta: 0,
    pagoViajesUsd: 0,
    totalBsGastos: 0,
    totalUsdGastos: 0,
    totalMenosGastos: 0,
  }
  for (const f of filas) {
    for (const clave of Object.keys(suma)) suma[clave] += Number(f[clave]) || 0
  }
  for (const clave of Object.keys(suma)) suma[clave] = red2(suma[clave])
  return suma
}

export default function ConsultarServicioEspecial({ modo = 'consultar' }) {
  const modificar = modo === 'modificar'
  const [titulos, setTitulos] = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [choferes, setChoferes] = useState([])
  const [filtros, setFiltros] = useState({ tituloId: '', desde: '', hasta: '' })
  const [filas, setFilas] = useState(null)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(() => servicioVacio())
  const [porEliminar, setPorEliminar] = useState(null)
  const [pdfPrevia, setPdfPrevia] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/titulos-servicio').then(setTitulos).catch((e) => setError(e.message))
    api.get('/vehiculos').then(setVehiculos).catch((e) => setError(e.message))
    api.get('/choferes').then(setChoferes).catch((e) => setError(e.message))
  }, [])

  // Modo modificar: se listan todos los registros sin exigir un título.
  useEffect(() => {
    if (modificar) consultar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function cambiarFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }))
  }

  function cambiarForm(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function params() {
    const p = new URLSearchParams({ tituloId: filtros.tituloId })
    if (filtros.desde) p.set('desde', filtros.desde)
    if (filtros.hasta) p.set('hasta', filtros.hasta)
    return p
  }

  async function consultar(e) {
    e?.preventDefault?.()
    setError('')
    if (!modificar && !filtros.tituloId) {
      setError('Seleccione un título para consultar.')
      return
    }
    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
      setError('La fecha "Desde" no puede ser posterior a la fecha "Hasta".')
      return
    }
    try {
      setFilas(await api.get(`/servicios-especiales?${params().toString()}`))
    } catch (err) {
      setError(err.message)
    }
  }

  function abrirEdicion(servicio) {
    setEditando(servicio)
    setForm(servicioAForm(servicio))
    setError('')
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    setError('')
    try {
      await api.put(`/servicios-especiales/${editando.id}`, servicioPayload(form))
      setEditando(null)
      await consultar(e)
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(e) {
    e?.preventDefault?.()
    try {
      await api.del(`/servicios-especiales/${porEliminar.id}`)
      setPorEliminar(null)
      await consultar(e)
    } catch (err) {
      setError(err.message)
    }
  }

  const suma = filas ? sumarFilas(filas) : null

  return (
    <>
      <div className="rejilla">
        <section className="tarjeta">
          <h2>Filtros</h2>
          <form onSubmit={consultar} className="form">
            <div className="campos-3">
              <label>
                Título
                <select
                  value={filtros.tituloId}
                  onChange={(e) => cambiarFiltro('tituloId', e.target.value)}
                  required
                >
                  <option value="">{modificar ? 'Todos los títulos' : 'Seleccione...'}</option>
                  {titulos.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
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
              {!modificar && filas && filas.length > 0 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setPdfPrevia(`/export/servicios-especiales?${params().toString()}`)}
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
          <h2>{modificar ? 'Editar o eliminar servicios' : 'Servicios especiales'}</h2>
          {filas.length === 0 ? (
            <p className="vacio">Sin servicios en este intervalo.</p>
          ) : (
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Vehículo</th>
                    <th>Chofer</th>
                    <th className="derecha">Tasa</th>
                    <th className="derecha">Pago contratado $</th>
                    <th className="derecha">Pago chofer Bs</th>
                    <th className="derecha">Litros</th>
                    <th className="derecha">Gasto combustible Bs</th>
                    <th className="derecha">Peajes Bs</th>
                    <th className="derecha">Caleta Bs</th>
                    <th className="derecha">Total Bs gastos</th>
                    <th className="derecha">Total $ gastos</th>
                    <th className="derecha">Pago viajes $</th>
                    <th className="derecha">Total menos gastos $</th>
                    <th className="centro">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.map((s) => (
                    <tr key={s.id}>
                      <td>{fecha(s.fecha)}</td>
                      <td>{nombreVehiculo(s.vehiculo)}</td>
                      <td>{`${s.chofer?.nombre ?? ''} ${s.chofer?.apellido ?? ''}`.trim()}</td>
                      <td className="derecha">{money(s.tasa)}</td>
                      <td className="derecha">{money(s.pagoContratadoUsd)}</td>
                      <td className="derecha">{money(s.pagoChoferBs)}</td>
                      <td className="derecha">{money(s.litros)}</td>
                      <td className="derecha">{money(s.gastoCombustibleBs)}</td>
                      <td className="derecha">{money(s.peajesBs)}</td>
                      <td className="derecha">{money(s.caleta)}</td>
                      <td className="derecha">{money(s.totalBsGastos)}</td>
                      <td className="derecha">{money(s.totalUsdGastos)}</td>
                      <td className="derecha">{money(s.pagoViajesUsd)}</td>
                      <td className="derecha">{money(s.totalMenosGastos)}</td>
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
                    <td className="derecha"></td>
                    <td className="derecha">{money(suma.pagoContratadoUsd)}</td>
                    <td className="derecha">{money(suma.pagoChoferBs)}</td>
                    <td className="derecha">{money(suma.litros)}</td>
                    <td className="derecha">{money(suma.gastoCombustibleBs)}</td>
                    <td className="derecha">{money(suma.peajesBs)}</td>
                    <td className="derecha">{money(suma.caleta)}</td>
                    <td className="derecha">{money(suma.totalBsGastos)}</td>
                    <td className="derecha">{money(suma.totalUsdGastos)}</td>
                    <td className="derecha">{money(suma.pagoViajesUsd)}</td>
                    <td className="derecha">{money(suma.totalMenosGastos)}</td>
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

      {editando && (
        <Modal titulo="Editar servicio especial" onClose={() => setEditando(null)} ancho="amplio">
          <ServicioEspecialForm
            form={form}
            cambiar={cambiarForm}
            titulos={titulos}
            vehiculos={vehiculos}
            choferes={choferes}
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
          detalle={`${porEliminar.tituloServicio?.nombre ?? ''} · Total menos gastos $ ${money(
            porEliminar.totalMenosGastos,
          )}`}
          etiqueta="Eliminar"
          peligro
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Servicios especiales"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </>
  )
}
