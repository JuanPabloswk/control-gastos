import { useMemo, useState, type FormEvent } from 'react'
import { useApp } from '../context/AppContext'
import {
  formatMoney,
  formatMontoFromNumber,
  formatMontoWhileTyping,
  parseMontoInput,
  porcentajeGastado,
  progresoBarra,
} from '../lib/format'
import { ingresoMes, totalPresupuestado } from '../lib/storage'
import { ProgressBar } from '../components/ProgressBar'

const iconos = ['💡', '🍽️', '🎮', '🚌', '🏠', '🛒', '💊', '📱', '👕', '🎓']
const colores = ['#0d9488', '#6366f1', '#db2777', '#ea580c', '#0891b2', '#65a30d', '#7c3aed']

export function Categorias() {
  const { state, agregarCategoria, actualizarCategoria, eliminarCategoria } = useApp()
  const { moneda } = state.settings
  const ingreso = ingresoMes(state.periodo)

  const [mostrarForm, setMostrarForm] = useState(false)
  const [nombre, setNombre] = useState('')
  const [presupuesto, setPresupuesto] = useState('')
  const [icono, setIcono] = useState(iconos[0])
  const [color, setColor] = useState(colores[0])
  const [editId, setEditId] = useState<string | null>(null)

  const asignado = useMemo(() => totalPresupuestado(state.categorias), [state.categorias])

  const asignadoVista = useMemo(() => {
    if (!mostrarForm || editId) return asignado
    const draft = parseMontoInput(presupuesto, moneda)
    if (draft === null) return asignado
    return asignado + draft
  }, [asignado, editId, mostrarForm, moneda, presupuesto])

  const libre = ingreso - asignadoVista

  function onNombreChange(value: string) {
    setNombre(value)
    if (editId) actualizarCategoria(editId, { nombre: value })
  }

  function onPresupuestoChange(value: string) {
    const formateado = formatMontoWhileTyping(value, moneda)
    setPresupuesto(formateado)
    if (!editId) return
    const presu = parseMontoInput(formateado, moneda)
    if (presu !== null) actualizarCategoria(editId, { presupuesto: presu })
  }

  function resetForm() {
    setNombre('')
    setPresupuesto('')
    setIcono(iconos[0])
    setColor(colores[0])
    setEditId(null)
    setMostrarForm(false)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const presu = parseMontoInput(presupuesto, moneda)
    if (!nombre.trim() || presu === null) return

    if (editId) {
      actualizarCategoria(editId, {
        nombre: nombre.trim(),
        presupuesto: presu,
        icono,
        color,
      })
    } else {
      agregarCategoria({
        nombre: nombre.trim(),
        presupuesto: presu,
        icono,
        color,
      })
    }
    resetForm()
  }

  function iniciarEdicion(id: string) {
    const c = state.categorias.find((x) => x.id === id)
    if (!c) return
    setEditId(id)
    setNombre(c.nombre)
    setPresupuesto(formatMontoFromNumber(c.presupuesto, moneda))
    setIcono(c.icono)
    setColor(c.color)
    setMostrarForm(true)
  }

  return (
    <div className="page">
      <header className="page-header page-header--row">
        <div>
          <h1>Categorías</h1>
          <p className="muted">
            Reparte tu sueldo en partidas: servicios, comida, ocio… Crea las que necesites.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? 'Cerrar' : 'Nueva categoría'}
        </button>
      </header>

      {ingreso > 0 ? (
        <div className="card resumen-asignacion">
          <p className="resumen-asignacion__row">
            <span>Ingreso del mes</span>
            <strong>{formatMoney(ingreso, moneda)}</strong>
          </p>
          <p className="resumen-asignacion__row">
            <span>Asignado a categorías</span>
            <strong>{formatMoney(asignadoVista, moneda)}</strong>
          </p>
          <p className="resumen-asignacion__row resumen-asignacion__row--accent">
            <span>Sin asignar</span>
            <strong className={libre < 0 ? 'amount--neg' : ''}>{formatMoney(libre, moneda)}</strong>
          </p>
        </div>
      ) : (
        <p className="alert">Primero ingresa tu sueldo en Inicio para repartir el presupuesto.</p>
      )}

      {mostrarForm && (
        <form className="card form" onSubmit={onSubmit}>
          <h2 className="h3">{editId ? 'Editar categoría' : 'Nueva categoría'}</h2>
          <label className="field">
            <span>Nombre</span>
            <input
              value={nombre}
              onChange={(e) => onNombreChange(e.target.value)}
              placeholder="Ej. Servicios, Comida…"
              required
            />
          </label>
          <label className="field">
            <span>Presupuesto del mes ({moneda})</span>
            <input
              inputMode={moneda === 'COP' ? 'numeric' : 'decimal'}
              value={presupuesto}
              onChange={(e) => onPresupuestoChange(e.target.value)}
              placeholder="0"
              required
            />
          </label>
          <fieldset className="field">
            <legend>Icono</legend>
            <div className="chip-row">
              {iconos.map((i) => (
                <button
                  key={i}
                  type="button"
                  className={i === icono ? 'chip chip--on' : 'chip'}
                  onClick={() => {
                    setIcono(i)
                    if (editId) actualizarCategoria(editId, { icono: i })
                  }}
                >
                  {i}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="field">
            <legend>Color</legend>
            <div className="chip-row">
              {colores.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={c === color ? 'color-chip color-chip--on' : 'color-chip'}
                  style={{ backgroundColor: c }}
                  onClick={() => {
                    setColor(c)
                    if (editId) actualizarCategoria(editId, { color: c })
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </fieldset>
          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={resetForm}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary">
              {editId ? 'Listo' : 'Crear'}
            </button>
          </div>
        </form>
      )}

      <ul className="stack">
        {state.categorias.map((c) => (
          <li key={c.id} className="card sistema-card">
            <div className="sistema-card__head">
              <span className="sistema-row__icon" style={{ backgroundColor: `${c.color}22` }}>
                {c.icono}
              </span>
              <div className="grow">
                <h2 className="h3">{c.nombre}</h2>
                <p className="muted small">
                  {porcentajeGastado(c.gastado, c.presupuesto)}% usado · Gastado{' '}
                  {formatMoney(c.gastado, moneda)}
                </p>
              </div>
              <p className="amount">{formatMoney(c.presupuesto, moneda)}</p>
            </div>
            <ProgressBar value={progresoBarra(c.gastado, c.presupuesto)} color={c.color} />
            <p className="muted small">Presupuesto mensual</p>
            <div className="btn-row">
              <button type="button" className="btn btn--ghost" onClick={() => iniciarEdicion(c.id)}>
                Editar
              </button>
              <button
                type="button"
                className="btn btn--danger-ghost"
                onClick={() => {
                  if (confirm(`¿Eliminar «${c.nombre}» y sus gastos asociados?`))
                    eliminarCategoria(c.id)
                }}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}