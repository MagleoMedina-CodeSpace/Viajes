/** Datos de un servicio en el formato del formulario. */
export const servicioVacio = (tasa = '') => ({
  empresaId: '',
  fecha: new Date().toISOString().slice(0, 10),
  descripcion: '',
  montoUsd: '',
  tasa: tasa === '' ? '' : String(tasa),
  gastos: [],
})

/** Servicio del backend -> formulario (para editar). */
export const servicioAForm = (s) => ({
  empresaId: s.empresa?.id ? String(s.empresa.id) : '',
  fecha: s.fecha ? String(s.fecha).slice(0, 10) : '',
  descripcion: s.descripcion ?? '',
  montoUsd: s.montoUsd ?? '',
  tasa: s.tasa ?? '',
  gastos: (s.gastos ?? []).map((g) => ({
    monto: g.monto ?? '',
    descripcion: g.descripcion ?? '',
  })),
})

/** Formulario -> cuerpo de POST/PUT. */
export const servicioPayload = (form) => ({
  empresaId: Number(form.empresaId),
  fecha: form.fecha,
  descripcion: form.descripcion.trim(),
  montoUsd: Number(form.montoUsd),
  tasa: Number(form.tasa) || 0,
  gastos: (form.gastos ?? []).map((g) => ({
    monto: Number(g.monto),
    descripcion: g.descripcion.trim(),
  })),
})
