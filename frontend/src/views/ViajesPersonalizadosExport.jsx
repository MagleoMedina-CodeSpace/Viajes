import { useEffect, useState } from 'react'
import { FiFileText, FiFile, FiCheck } from 'react-icons/fi'
import { api } from '../api/client.js'
import Modal from '../components/Modal.jsx'
import VistaPreviaPdf from '../components/VistaPreviaPdf.jsx'

/**
 * PDF de viajes personalizados: uno por título (obligatorio). El título es el
 * H1 del documento y no se muestra la columna VIATICOS.
 */
export default function ViajesPersonalizadosExport() {
  const [titulos, setTitulos] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [tituloViajeId, setTituloViajeId] = useState('')
  const [empresaId, setEmpresaId] = useState('')
  const [vehiculoId, setVehiculoId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [color, setColor] = useState('#26324a')
  const [error, setError] = useState('')
  const [sinViajes, setSinViajes] = useState(false)
  const [faltaTitulo, setFaltaTitulo] = useState(false)
  const [faltaFusion, setFaltaFusion] = useState(false)
  const [fusion, setFusion] = useState([])
  const [pdfPrevia, setPdfPrevia] = useState('')

  useEffect(() => {
    api.get('/titulos-viaje').then(setTitulos).catch((e) => setError(e.message))
    api.get('/empresas').then(setEmpresas).catch(() => {})
    api.get('/vehiculos').then(setVehiculos).catch(() => {})
  }, [])

  async function descargar(tipo, extras = {}) {
    setError('')
    setSinViajes(false)
    if (!tituloViajeId) {
      setFaltaTitulo(true)
      return
    }
    try {
      const params = new URLSearchParams({ tituloViajeId })
      if (empresaId) params.set('empresaId', empresaId)
      if (vehiculoId) params.set('vehiculoId', vehiculoId)
      if (desde) params.set('desde', desde)
      if (hasta) params.set('hasta', hasta)
      const viajes = await api.get(`/viajes?${params.toString()}`)
      if (viajes.length === 0) {
        setSinViajes(true)
        return
      }
      if (extras.conMonto !== undefined) {
        params.set('conMonto', extras.conMonto ? 'true' : 'false')
      }
      if (extras.sinChofer) {
        params.set('sinChofer', 'true')
      }
      if (extras.sinVehiculo) {
        params.set('sinVehiculo', 'true')
      }
      params.set('color', color)
      setPdfPrevia(`/export/personalizados/${tipo}?${params.toString()}`)
    } catch (err) {
      setError(err.message)
    }
  }

  /**
   * Fusión de 2+ títulos en un solo PDF: los registros se unen y las hojas de
   * gasoil y resumen por tipo suman la unión.
   */
  async function descargarFusion(extras = {}) {
    setError('')
    setSinViajes(false)
    if (fusion.length < 2) {
      setFaltaFusion(true)
      return
    }
    try {
      const grupos = await Promise.all(fusion.map((id) => api.get(`/viajes?tituloViajeId=${id}`)))
      if (grupos.every((lista) => lista.length === 0)) {
        setSinViajes(true)
        return
      }
      const params = new URLSearchParams({ tituloViajeIds: fusion.join(',') })
      if (empresaId) params.set('empresaId', empresaId)
      if (vehiculoId) params.set('vehiculoId', vehiculoId)
      if (desde) params.set('desde', desde)
      if (hasta) params.set('hasta', hasta)
      if (extras.conMonto !== undefined) {
        params.set('conMonto', extras.conMonto ? 'true' : 'false')
      }
      if (extras.sinChofer) params.set('sinChofer', 'true')
      if (extras.sinVehiculo) params.set('sinVehiculo', 'true')
      params.set('color', color)
      setPdfPrevia(`/export/personalizados/fusion?${params.toString()}`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      {error && <p className="error">{error}</p>}

      <section className="tarjeta">
        <h2>Viajes personalizados</h2>
        <p className="ayuda">
          Elija un título: se exporta un PDF por título, con el título como encabezado y sin la
          columna de viáticos. Los filtros son opcionales.
        </p>
        <div className="campos-4">
          <label>
            Título
            <select
              value={tituloViajeId}
              onChange={(e) => setTituloViajeId(e.target.value)}
              required
            >
              <option value="">Seleccione...</option>
              {titulos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Empresa
            <select value={empresaId} onChange={(e) => setEmpresaId(e.target.value)}>
              <option value="">Todas las empresas</option>
              {empresas.map((em) => (
                <option key={em.id} value={em.id}>
                  {em.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Vehículo
            <select value={vehiculoId} onChange={(e) => setVehiculoId(e.target.value)}>
              <option value="">Todos los vehículos</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca || v.modelo ? `${v.marca ?? ''} ${v.modelo ?? ''}`.trim() : 'Vehículo'}
                  {v.placa ? ` (${v.placa})` : ''}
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

        <label className="campo-color">
          Color del título (PDF)
          <span className="control-color">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Color del título del PDF"
            />
            <code>{color}</code>
          </span>
        </label>

        <div className="acciones">
          <button type="button" className="btn primario" onClick={() => descargar('pdf')}>
            <FiFileText aria-hidden="true" /> Exportar a PDF
          </button>
        </div>

        <h3 className="subtitulo-bloque">Reporte histórico (PDF)</h3>
        <p className="ayuda">
          Usa los mismos filtros de arriba. Escoja el formato: con la columna MONTO, sin ella, o
          sin montos ni chofer.
        </p>
        <div className="acciones">
          <button
            type="button"
            className="btn primario"
            onClick={() => descargar('reporte', { conMonto: true })}
          >
            <FiFileText aria-hidden="true" /> Reporte con montos
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => descargar('reporte', { conMonto: false })}
          >
            <FiFile aria-hidden="true" /> Reporte sin montos
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => descargar('reporte', { conMonto: false, sinChofer: true })}
          >
            <FiFile aria-hidden="true" /> Reporte sin monto y sin chofer
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              descargar('reporte', { conMonto: true, sinChofer: true, sinVehiculo: true })
            }
          >
            <FiFile aria-hidden="true" /> Reporte con monto sin chofer y sin vehículo
          </button>
        </div>
        <h3 className="subtitulo-bloque">Fusionar títulos (un solo PDF)</h3>
        <p className="ayuda">
          Marque 2 o más títulos: los registros se unen en una sola tabla con su columna TÍTULO, y
          las hojas de gasoil y resumen por tipo de vehículo suman la unión. Usa los filtros y el
          color de arriba.
        </p>
        <div className="chequeo-lista">
          {titulos.map((t) => (
            <label key={t.id} className="check">
              <input
                type="checkbox"
                checked={fusion.includes(t.id)}
                onChange={(e) =>
                  setFusion((prev) =>
                    e.target.checked ? [...prev, t.id] : prev.filter((id) => id !== t.id),
                  )
                }
              />
              {t.nombre}
            </label>
          ))}
        </div>
        <div className="acciones">
          <button
            type="button"
            className="btn primario"
            onClick={() => descargarFusion({ conMonto: true })}
          >
            <FiFileText aria-hidden="true" /> Fusión con montos
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => descargarFusion({ conMonto: false })}
          >
            <FiFile aria-hidden="true" /> Fusión sin montos
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => descargarFusion({ conMonto: false, sinChofer: true })}
          >
            <FiFile aria-hidden="true" /> Fusión sin monto y sin chofer
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              descargarFusion({ conMonto: true, sinChofer: true, sinVehiculo: true })
            }
          >
            <FiFile aria-hidden="true" /> Fusión con monto sin chofer y sin vehículo
          </button>
        </div>
      </section>

      {faltaFusion && (
        <Modal titulo="Faltan títulos" onClose={() => setFaltaFusion(false)}>
          <p>Seleccione al menos 2 títulos de viaje personalizado para fusionar el reporte.</p>
          <div className="acciones">
            <button type="button" className="btn primario" onClick={() => setFaltaFusion(false)}>
              <FiCheck aria-hidden="true" /> Aceptar
            </button>
          </div>
        </Modal>
      )}

      {faltaTitulo && (
        <Modal titulo="Falta el título" onClose={() => setFaltaTitulo(false)}>
          <p>Seleccione un título de viaje personalizado antes de exportar.</p>
          <div className="acciones">
            <button type="button" className="btn primario" onClick={() => setFaltaTitulo(false)}>
              <FiCheck aria-hidden="true" /> Aceptar
            </button>
          </div>
        </Modal>
      )}

      {sinViajes && (
        <Modal titulo="Sin viajes" onClose={() => setSinViajes(false)}>
          <p>No hay viajes personalizados con este título y estos filtros.</p>
          <div className="acciones">
            <button type="button" className="btn primario" onClick={() => setSinViajes(false)}>
              <FiCheck aria-hidden="true" /> Aceptar
            </button>
          </div>
        </Modal>
      )}

      {pdfPrevia && (
        <VistaPreviaPdf
          ruta={pdfPrevia}
          titulo="Vista previa · Viajes personalizados"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </>
  )
}
