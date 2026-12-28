import { Fragment } from 'react'
import { FiPlus, FiX } from 'react-icons/fi'
import { PORCENTAJES } from '../api/inventario.js'

const ESTADOS = [
  { campo: 'cauchosPct', obs: 'cauchosObs', label: 'Estado de los cauchos' },
  { campo: 'bateriaPct', obs: 'bateriaObs', label: 'Estado de la batería' },
  { campo: 'lucesPct', obs: 'lucesObs', label: 'Estado de las luces' },
  { campo: 'airePct', obs: 'aireObs', label: 'Estado del aire acondicionado' },
]

const SI_NO = [
  { campo: 'gato', obs: 'gatoObs', label: '¿Posee gato?' },
  { campo: 'triangulo', obs: 'trianguloObs', label: '¿Posee triángulo de seguridad?' },
  { campo: 'papeles', obs: 'papelesObs', label: '¿Papeles al día?' },
  { campo: 'lona', obs: 'lonaObs', label: '¿Posee lona?' },
  { campo: 'extintor', obs: 'extintorObs', label: '¿Posee extintor?' },
  { campo: 'retrovisor', obs: 'retrovisorObs', label: 'Retrovisor' },
  { campo: 'cajaHerramientas', obs: 'cajaHerramientasObs', label: 'Caja de herramientas' },
  { campo: 'lucesDireccionales', obs: 'lucesDireccionalesObs', label: 'Luces direccionales' },
  { campo: 'faros', obs: 'farosObs', label: 'Faros' },
  { campo: 'lucesTraseras', obs: 'lucesTraserasObs', label: 'Luces traseras' },
]

const MANTENIMIENTO_SI_NO = [
  { campo: 'cintaAmarre', obs: 'cintaAmarreObs', label: 'Cinta de amarre' },
  { campo: 'cauchoRepuesto', obs: 'cauchoRepuestoObs', label: 'Caucho de repuesto' },
  { campo: 'palancaRueda', obs: 'palancaRuedaObs', label: 'Palanca de rueda' },
  { campo: 'lucesLaterales', obs: 'lucesLateralesObs', label: 'Luces laterales' },
  { campo: 'reproductor', obs: 'reproductorObs', label: 'Reproductor' },
  { campo: 'lucesInternas', obs: 'lucesInternasObs', label: 'Luces internas' },
  { campo: 'manillas', obs: 'manillasObs', label: 'Manillas' },
  { campo: 'elevavidrios', obs: 'elevavidriosObs', label: 'Elevavidrios' },
  { campo: 'trampaAgua', obs: 'trampaAguaObs', label: 'Trampa de agua' },
]

/** Formulario compartido para registrar y editar un inventario. */
export default function InventarioForm({
  form,
  cambiar,
  vehiculos,
  vehiculo,
  onSubmit,
  etiqueta = 'Guardar inventario',
  onCancelar,
}) {
  const cambiarCampo = (indice, campo, valor) =>
    cambiar(
      'campos',
      form.campos.map((c, i) => (i === indice ? { ...c, [campo]: valor } : c)),
    )

  const agregarCampo = () =>
    cambiar('campos', [...form.campos, { titulo: '', descripcion: '' }])

  const quitarCampo = (indice) =>
    cambiar(
      'campos',
      form.campos.filter((_, i) => i !== indice),
    )

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="campos-4">
        <label>
          Vehículo
          <select
            value={form.vehiculoId}
            onChange={(e) => cambiar('vehiculoId', e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.marca || v.modelo ? `${v.marca ?? ''} ${v.modelo ?? ''}`.trim() : 'Vehículo'}
                {v.placa ? ` (${v.placa})` : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Fecha del inventario
          <input type="date" value={form.fecha} onChange={(e) => cambiar('fecha', e.target.value)} />
        </label>
      </div>

      {vehiculo && (
        <div className="ficha-vehiculo">
          <span>
            <strong>Marca:</strong> {vehiculo.marca || '—'}
          </span>
          <span>
            <strong>Modelo:</strong> {vehiculo.modelo || '—'}
          </span>
          <span>
            <strong>Placa:</strong> {vehiculo.placa || '—'}
          </span>
          <span>
            <strong>Tipo:</strong> {vehiculo.tipo || '—'}
          </span>
          <span>
            <strong>Privado:</strong> {vehiculo.privado ? 'Sí' : 'No'}
          </span>
        </div>
      )}

      <h3 className="subtitulo-bloque">Estados</h3>
      <div className="campos-4">
        {ESTADOS.map(({ campo, obs, label }) => (
          <Fragment key={campo}>
            <label>
              {label}
              <select value={form[campo]} onChange={(e) => cambiar(campo, e.target.value)}>
                {PORCENTAJES.map((p) => (
                  <option key={p} value={p}>
                    {p} %
                  </option>
                ))}
              </select>
            </label>
            <label>
              Observación
              <input
                type="text"
                maxLength={300}
                placeholder={label.toLowerCase()}
                value={form[obs]}
                onChange={(e) => cambiar(obs, e.target.value)}
              />
            </label>
          </Fragment>
        ))}
      </div>

      <h3 className="subtitulo-bloque">Seguridad y equipamiento</h3>
      <div className="lista-vertical">
        {SI_NO.map(({ campo, obs, label }) => (
          <div className="campo-fila" key={campo}>
            <span className="campo-etiqueta">{label}</span>
            <span className="opciones-si-no">
              <label className="check">
                <input
                  type="radio"
                  name={campo}
                  checked={form[campo] === true}
                  onChange={() => cambiar(campo, true)}
                />
                Sí
              </label>
              <label className="check">
                <input
                  type="radio"
                  name={campo}
                  checked={form[campo] === false}
                  onChange={() => cambiar(campo, false)}
                />
                No
              </label>
            </span>
            <input
              type="text"
              maxLength={300}
              placeholder="Observación"
              value={form[obs]}
              onChange={(e) => cambiar(obs, e.target.value)}
            />
          </div>
        ))}
      </div>

      <h3 className="subtitulo-bloque">Mantenimiento</h3>
      <div className="lista-vertical">
        <div className="campo-fila">
          <span className="campo-etiqueta">Kilometraje</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.kilometraje}
            onChange={(e) => cambiar('kilometraje', e.target.value)}
          />
          <span />
        </div>
        <div className="campo-fila">
          <span className="campo-etiqueta">Último cambio de aceite</span>
          <input
            type="date"
            value={form.aceiteFecha}
            onChange={(e) => cambiar('aceiteFecha', e.target.value)}
          />
          <input
            type="text"
            maxLength={300}
            placeholder="Observación del aceite"
            value={form.aceiteObs}
            onChange={(e) => cambiar('aceiteObs', e.target.value)}
          />
        </div>
        <div className="campo-fila">
          <span className="campo-etiqueta">Último cambio de filtro</span>
          <input
            type="date"
            value={form.filtroFecha}
            onChange={(e) => cambiar('filtroFecha', e.target.value)}
          />
          <input
            type="text"
            maxLength={300}
            placeholder="Observación del filtro"
            value={form.filtroObs}
            onChange={(e) => cambiar('filtroObs', e.target.value)}
          />
        </div>
        {MANTENIMIENTO_SI_NO.map(({ campo, obs, label }) => (
          <div className="campo-fila" key={campo}>
            <span className="campo-etiqueta">{label}</span>
            <span className="opciones-si-no">
              <label className="check">
                <input
                  type="radio"
                  name={campo}
                  checked={form[campo] === true}
                  onChange={() => cambiar(campo, true)}
                />
                Sí
              </label>
              <label className="check">
                <input
                  type="radio"
                  name={campo}
                  checked={form[campo] === false}
                  onChange={() => cambiar(campo, false)}
                />
                No
              </label>
            </span>
            <input
              type="text"
              maxLength={300}
              placeholder="Observación"
              value={form[obs]}
              onChange={(e) => cambiar(obs, e.target.value)}
            />
          </div>
        ))}
      </div>

      <h3 className="subtitulo-bloque">Campos adicionales</h3>
      <p className="ayuda">
        Agregue los campos que necesite: un título propio y una descripción breve.
      </p>
      {form.campos.length === 0 && <p className="vacio">Sin campos adicionales.</p>}
      {form.campos.map((c, i) => (
        <div className="campo-extra" key={i}>
          <input
            type="text"
            maxLength={100}
            placeholder="Título (ej.: Radio)"
            value={c.titulo}
            onChange={(e) => cambiarCampo(i, 'titulo', e.target.value)}
          />
          <input
            type="text"
            maxLength={300}
            placeholder="Descripción breve"
            value={c.descripcion}
            onChange={(e) => cambiarCampo(i, 'descripcion', e.target.value)}
          />
          <button
            type="button"
            className="btn"
            title="Quitar campo"
            aria-label="Quitar campo"
            onClick={() => quitarCampo(i)}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
      ))}
      <div className="acciones">
        <button type="button" className="btn" onClick={agregarCampo}>
          <FiPlus aria-hidden="true" /> Agregar campo
        </button>
      </div>

      <h3 className="subtitulo-bloque">Observaciones generales</h3>
      <label>
        Observaciones
        <textarea
          rows={3}
          maxLength={1000}
          value={form.observaciones}
          onChange={(e) => cambiar('observaciones', e.target.value)}
        />
      </label>

      <div className="acciones">
        <button type="submit" className="btn primario">
          {etiqueta}
        </button>
        {onCancelar && (
          <button type="button" className="btn" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
