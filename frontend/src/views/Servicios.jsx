import { useState } from 'react'
import RegistrarServicio from '../components/RegistrarServicio.jsx'
import ConsultarServicios from '../components/ConsultarServicios.jsx'

const PESTANAS = [
  { id: 'registrar', label: 'Registrar' },
  { id: 'consultar', label: 'Consultar' },
]

/**
 * Servicios: trabajos prestados a una empresa. El monto del servicio suma a
 * la deuda de Abonos; los gastos varios (Bs) son control interno.
 */
export default function Servicios() {
  const [pestana, setPestana] = useState('registrar')

  return (
    <div className={`vista${pestana === 'registrar' ? '' : ' ancha'}`}>
      <header className="vista-cab">
        <div>
          <h1>Servicios</h1>
          <p className="sub">
            Registre el servicio con sus gastos varios. El monto suma a la deuda de Abonos; los
            gastos quedan para control interno.
          </p>
        </div>
      </header>

      <nav className="pestanas" aria-label="Acciones de servicios">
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

      {pestana === 'registrar' && <RegistrarServicio />}
      {pestana === 'consultar' && <ConsultarServicios />}
    </div>
  )
}
