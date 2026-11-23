import { useEffect, useState } from 'react'
import { FiFileText, FiCheck } from 'react-icons/fi'
import { api } from '../api/client.js'
import Modal from '../components/Modal.jsx'
import VistaPreviaPdf from '../components/VistaPreviaPdf.jsx'

/**
 * Sumatoria de una sola hoja: resumen por tipo de vehículo que suma los viajes
 * filtrados (empresa + fechas) y los de 2 o más títulos personalizados.
 */
export default function SumatoriaViajes() {
  const [titulos, setTitulos] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [empresaId, setEmpresaId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [fusion, setFusion] = useState([])
  const [desdeTitulos, setDesdeTitulos] = useState('')
  const [hastaTitulos, setHastaTitulos] = useState('')
  const [titulo, setTitulo] = useState('')
  const [error, setError] = useState('')
  const [faltaFusion, setFaltaFusion] = useState(false)
  const [sinViajes, setSinViajes] = useState(false)
  const [pdfPrevia, setPdfPrevia] = useState('')

  useEffect(() => {
    api.get('/titulos-viaje').then(setTitulos).catch((e) => setError(e.message))
    api.get('/empresas').then(setEmpresas).catch(() => {})
  }, [])

  async function generar() {
    setError('')
    setSinViajes(false)
    if (fusion.length < 2) {
      setFaltaFusion(true)
      return
    }
    try {
      const normales = new URLSearchParams()
      if (empresaId) normales.set('empresaId', empresaId)
      if (desde) normales.set('desde', desde)
      if (hasta) normales.set('hasta', hasta)
      const propios = new URLSearchParams()
      if (desdeTitulos) propios.set('desde', desdeTitulos)
      if (hastaTitulos) propios.set('hasta', hastaTitulos)
      const [viajesNormales, ...grupos] = await Promise.all([
        api.get(`/viajes?${normales.toString()}`),
        ...fusion.map((id) => api.get(`/viajes?tituloViajeId=${id}&${propios.toString()}`)),
      ])
      if (viajesNormales.length === 0 && grupos.every((lista) => lista.length === 0)) {
        setSinViajes(true)
        return
      }
      const params = new URLSearchParams({ tituloViajeIds: fusion.join(',') })
      if (empresaId) params.set('empresaId', empresaId)
      if (desde) params.set('desde', desde)
      if (hasta) params.set('hasta', hasta)
      if (desdeTitulos) params.set('desdeTitulos', desdeTitulos)
      if (hastaTitulos) params.set('hastaTitulos', hastaTitulos)
      if (titulo.trim()) params.set('titulo', titulo.trim())
      setPdfPrevia(`/export/sumatoria-tipos?${params.toString()}`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      {error && <p className="error">{error}</p>}

      <section className="tarjeta">
        <h2>Sumatoria de viajes realizados</h2>
        <p className="ayuda">
          Una sola hoja con el resumen por tipo de vehículo que suma los viajes filtrados y los de
          los títulos elegidos.
        </p>

        <label>
          Título del reporte (opcional)
          <input
            type="text"
            value={titulo}
            placeholder="Ej.: Sumatoria de viajes realizados"
            maxLength={120}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </label>

        <h3 className="subtitulo-bloque">Viajes filtrados</h3>
        <div className="campos-4">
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

        <h3 className="subtitulo-bloque">Títulos a fusionar</h3>
        <p className="ayuda">Marque 2 o más títulos.</p>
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
        <div className="campos-4">
          <label>
            Desde (títulos)
            <input
              type="date"
              value={desdeTitulos}
              onChange={(e) => setDesdeTitulos(e.target.value)}
            />
          </label>
          <label>
            Hasta (títulos)
            <input
              type="date"
              value={hastaTitulos}
              min={desdeTitulos}
              onChange={(e) => setHastaTitulos(e.target.value)}
            />
          </label>
        </div>

        <div className="acciones">
          <button type="button" className="btn primario" onClick={generar}>
            <FiFileText aria-hidden="true" /> Generar sumatoria
          </button>
        </div>
      </section>

      {faltaFusion && (
        <Modal titulo="Faltan títulos" onClose={() => setFaltaFusion(false)}>
          <p>Seleccione al menos 2 títulos de viaje personalizado para la sumatoria.</p>
          <div className="acciones">
            <button type="button" className="btn primario" onClick={() => setFaltaFusion(false)}>
              <FiCheck aria-hidden="true" /> Aceptar
            </button>
          </div>
        </Modal>
      )}

      {sinViajes && (
        <Modal titulo="Sin viajes" onClose={() => setSinViajes(false)}>
          <p>No hay viajes para los filtros ni para los títulos elegidos.</p>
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
          titulo="Vista previa · Sumatoria de viajes"
          onClose={() => setPdfPrevia('')}
        />
      )}
    </>
  )
}
