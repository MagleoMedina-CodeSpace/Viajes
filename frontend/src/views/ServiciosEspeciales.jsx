import { useState } from 'react'
import RegistrarServicioEspecial from '../components/RegistrarServicioEspecial.jsx'
import ConsultarServicioEspecial from '../components/ConsultarServicioEspecial.jsx'

const PESTANAS = [
  { id: 'registrar', label: 'Registrar' },
  { id: 'consultar', label: 'Consultar' },
  { id: 'modificar', label: 'Modificar' },
]

/** Sección «Servicios especiales»: registrar, consultar/exportar y editar/eliminar. */
export default function ServiciosEspeciales() {
  const [pestana, setPestana] = useState('registrar')

  return (
    <div className={`vista${pestana === 'registrar' ? '' : ' ancha'}`}>
      <header className="vista-cab">
        <div>
          <h1>Servicios especiales</h1>
          <p className="sub">
            Registre el título y cada servicio; la consulta genera el PDF con el título como
            cabecera y una hoja de resumen.
          </p>
        </div>
      </header>

      <nav className="pestanas" aria-label="Acciones de servicios especiales">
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

      {pestana === 'registrar' && <RegistrarServicioEspecial />}
      {pestana === 'consultar' && <ConsultarServicioEspecial />}
      {pestana === 'modificar' && <ConsultarServicioEspecial modo="modificar" />}
    </div>
  )
}
