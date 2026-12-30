import { useState } from 'react'
import { FiPercent } from 'react-icons/fi'
import { num, red2 } from '../api/servicios.js'
import Modal from './Modal.jsx'

/**
 * Casilla para activar el pago chofer por porcentaje.
 * Al marcarla se abre un modal flotante para digitar un valor entre 1 y 100.
 */
export default function PagoChoferPorcentaje({ activo, valor, onAplicar, onDesactivar }) {
  const [abierto, setAbierto] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  function abrir() {
    const actual = num(valor)
    setDraft(actual > 0 ? String(actual) : '')
    setError('')
    setAbierto(true)
  }

  function cerrar() {
    setAbierto(false)
    setError('')
  }

  function confirmar(e) {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    const n = num(draft)
    if (!Number.isFinite(n) || n < 1 || n > 100) {
      setError('El porcentaje debe estar entre 1 y 100.')
      return
    }
    onAplicar(red2(n))
    cerrar()
  }

  return (
    <div className="pago-porcentaje">
      <label className="check">
        <input
          type="checkbox"
          checked={activo || abierto}
          onChange={(e) => {
            if (e.target.checked) abrir()
            else {
              cerrar()
              onDesactivar()
            }
          }}
        />
        Calcular pago chofer por porcentaje
      </label>
      {activo && (
        <button type="button" className="btn pequeno" onClick={abrir}>
          <FiPercent aria-hidden="true" /> {num(valor)}%
        </button>
      )}

      {abierto && (
        <Modal titulo="Porcentaje de pago chofer" onClose={cerrar}>
          <div
            className="form"
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmar(e)
            }}
          >
            <label>
              Porcentaje (%) — entre 1 y 100
              <input
                type="number"
                step="0.01"
                min="1"
                max="100"
                data-enter="nativo"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ej. 15,5"
                autoFocus
              />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="acciones">
              <button type="button" className="btn primario" onClick={confirmar}>
                Aplicar
              </button>
              <button type="button" className="btn" onClick={cerrar}>
                Cancelar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
