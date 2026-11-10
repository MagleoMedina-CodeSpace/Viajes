import { useEffect, useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import { api, fecha, money } from '../api/client.js'
import { nombreVehiculo, servicioPayload, servicioVacio } from '../api/servicios.js'
import ServicioEspecialForm from './ServicioEspecialForm.jsx'

/** Pestaña Registrar: título nuevo + alta de servicios + últimos registros. */
export default function RegistrarServicioEspecial() {
  const [titulos, setTitulos] = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [choferes, setChoferes] = useState([])
  const [nuevoTitulo, setNuevoTitulo] = useState('')
  const [form, setForm] = useState(() => servicioVacio())
  const [tasaActual, setTasaActual] = useState('')
  const [registros, setRegistros] = useState([])
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  function cargarTitulos() {
    return api.get('/titulos-servicio').then(setTitulos)
  }

  function cargarRegistros() {
    return api.get('/servicios-especiales').then(setRegistros)
  }

  useEffect(() => {
    cargarTitulos().catch((e) => setError(e.message))
    cargarRegistros().catch((e) => setError(e.message))
    api.get('/vehiculos').then(setVehiculos).catch((e) => setError(e.message))
    api.get('/choferes').then(setChoferes).catch((e) => setError(e.message))
    api
      .get('/tasa')
      .then((t) => {
        if (t?.valor != null) {
          setTasaActual(t.valor)
          setForm((f) => (f.tasa ? f : { ...f, tasa: String(t.valor) }))
        }
      })
      .catch(() => {})
  }, [])

  function cambiar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  async function agregarTitulo(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    try {
      await api.post('/titulos-servicio', { nombre: nuevoTitulo })
      setAviso('Título de servicio registrado.')
      setNuevoTitulo('')
      await cargarTitulos()
    } catch (err) {
      setError(err.message)
    }
  }

  async function guardar(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    try {
      await api.post('/servicios-especiales', servicioPayload(form))
      setAviso('Servicio especial registrado.')
      setForm(servicioVacio(tasaActual))
      await cargarRegistros()
    } catch (err) {
      setError(err.message)
    }
  }

  const ultimos = registros.slice(0, 10)

  return (
    <div className="rejilla">
      <section className="tarjeta">
        <h2>Nuevo título de servicio</h2>
        <p className="ayuda">
          Antes de registrar un servicio debe existir su título: será la cabecera del PDF.
        </p>
        <form onSubmit={agregarTitulo} className="form linea">
          <input
            type="text"
            value={nuevoTitulo}
            onChange={(e) => setNuevoTitulo(e.target.value)}
            placeholder="Nombre del título"
            required
          />
          <button type="submit" className="btn primario">
            <FiPlus aria-hidden="true" /> Agregar
          </button>
        </form>

        {titulos.length === 0 ? (
          <p className="vacio">Sin títulos todavía.</p>
        ) : (
          <ul className="chips-lista">
            {titulos.map((t) => (
              <li key={t.id} className="chip">
                {t.nombre}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tarjeta">
        <h2>Registrar servicio especial</h2>
        <ServicioEspecialForm
          form={form}
          cambiar={cambiar}
          titulos={titulos}
          vehiculos={vehiculos}
          choferes={choferes}
          onSubmit={guardar}
          etiqueta="Registrar servicio"
        />
        {error && <p className="error">{error}</p>}
        {aviso && <p className="ok">{aviso}</p>}
      </section>

      <section className="tarjeta ancho-completo">
        <h2>Últimos registros</h2>
        {ultimos.length === 0 ? (
          <p className="vacio">Sin servicios registrados todavía.</p>
        ) : (
          <div className="tabla-envoltura">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Título</th>
                  <th>Vehículo</th>
                  <th>Chofer</th>
                  <th className="derecha">Pago contratado $</th>
                  <th className="derecha">Total menos gastos $</th>
                </tr>
              </thead>
              <tbody>
                {ultimos.map((s) => (
                  <tr key={s.id}>
                    <td>{fecha(s.fecha)}</td>
                    <td>{s.tituloServicio?.nombre}</td>
                    <td>{nombreVehiculo(s.vehiculo)}</td>
                    <td>{`${s.chofer?.nombre ?? ''} ${s.chofer?.apellido ?? ''}`.trim()}</td>
                    <td className="derecha">{money(s.pagoContratadoUsd)}</td>
                    <td className="derecha">{money(s.totalMenosGastos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
