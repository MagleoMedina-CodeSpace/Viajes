import { Fragment, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import { instalarEnterNavega } from './utils/enter-navega.js'
import Choferes from './views/Choferes.jsx'
import Vehiculos from './views/Vehiculos.jsx'
import Puntos from './views/Puntos.jsx'
import Empresas from './views/Empresas.jsx'
import CrearViaje from './views/CrearViaje.jsx'
import CrearViajePersonalizado from './views/CrearViajePersonalizado.jsx'
import Viajes from './views/Viajes.jsx'
import Nomina from './views/Nomina.jsx'
import Exportar from './views/Exportar.jsx'
import Tasa from './views/Tasa.jsx'
import Recorridos from './views/Recorridos.jsx'
import GastosVarios from './views/GastosVarios.jsx'
import GastosImpuestos from './views/GastosImpuestos.jsx'
import GastosGasoil from './views/GastosGasoil.jsx'
import Ingresos from './views/Ingresos.jsx'
import Relacion from './views/Relacion.jsx'
import ServiciosEspeciales from './views/ServiciosEspeciales.jsx'
import Abonos from './views/Abonos.jsx'
import Inventariado from './views/Inventariado.jsx'
import Servicios from './views/Servicios.jsx'
import './App.css'

function App() {
  const [vista, setVista] = useState('choferes')
  const [tasaAbierta, setTasaAbierta] = useState(false)
  // Cambia al terminar un pull de Turso: remonta la vista activa para que
  // vuelva a leer los datos del backend.
  const [recarga, setRecarga] = useState(0)

  // Enter pasa al siguiente campo y Ctrl+Enter envía el formulario.
  useEffect(() => instalarEnterNavega(), [])

  function navegar(id) {
    setVista(id)
  }

  return (
    <div className="app">
      <Sidebar
        vista={vista}
        onNavigate={navegar}
        onTasa={() => setTasaAbierta(true)}
        onPullCompletado={() => setRecarga((n) => n + 1)}
      />

      <main className="contenido">
        <header className="cabecera">
          <img className="cabecera-logo" src="/logo.svg" alt="Cabelum" />
        </header>

        <Fragment key={recarga}>
          {vista === 'choferes' && <Choferes />}
          {vista === 'vehiculos' && <Vehiculos />}
          {vista === 'puntos' && <Puntos />}
          {vista === 'empresas' && <Empresas />}
          {vista === 'crear' && <CrearViaje />}
          {vista === 'crear-personalizado' && <CrearViajePersonalizado />}
          {vista === 'viajes' && <Viajes />}
          {vista === 'nomina' && <Nomina />}
          {vista === 'exportar' && <Exportar />}
          {vista === 'recorridos' && <Recorridos />}
          {vista === 'gastos-varios' && <GastosVarios />}
          {vista === 'gastos-impuestos' && <GastosImpuestos />}
          {vista === 'gastos-gasoil' && <GastosGasoil />}
          {vista === 'ingresos' && <Ingresos />}
          {vista === 'relacion' && <Relacion />}
          {vista === 'servicios-especiales' && <ServiciosEspeciales />}
          {vista === 'abonos' && <Abonos />}
          {vista === 'inventariado' && <Inventariado />}
          {vista === 'servicios' && <Servicios />}
        </Fragment>
      </main>

      {tasaAbierta && <Tasa onClose={() => setTasaAbierta(false)} />}
    </div>
  )
}

export default App
