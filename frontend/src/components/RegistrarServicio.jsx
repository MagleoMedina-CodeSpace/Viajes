import { useEffect, useState } from 'react'
import { api } from '../api/client.js'
import { servicioPayload, servicioVacio } from '../api/servicio.js'
import ServicioForm from './ServicioForm.jsx'

/** Pestaña Registrar: alta de un servicio con sus gastos varios. */
export default function RegistrarServicio() {
  const [empresas, setEmpresas] = useState([])
  const [form, setForm] = useState(() => servicioVacio())
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    api.get('/empresas').then(setEmpresas).catch((e) => setError(e.message))
    api
      .get('/tasa')
      .then((t) => {
        if (t?.valor != null) {
          setForm((f) => (f.tasa === '' ? { ...f, tasa: String(t.valor) } : f))
        }
      })
      .catch(() => {})
  }, [])

  function cambiar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  async function guardar(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    try {
      await api.post('/servicios', servicioPayload(form))
      setAviso('Servicio registrado.')
      setForm(servicioVacio(form.tasa))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="tarjeta">
      <h2>Registrar servicio</h2>
      <ServicioForm
        form={form}
        cambiar={cambiar}
        empresas={empresas}
        onSubmit={guardar}
        etiqueta="Registrar servicio"
      />
      {error && <p className="error">{error}</p>}
      {aviso && <p className="ok">{aviso}</p>}
    </section>
  )
}
