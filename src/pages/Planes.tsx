import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  formatFechaCorta,
  formatMoney,
  formatMontoFromNumber,
  formatMontoWhileTyping,
  parseMontoInput,
  progresoBarra,
} from '../lib/format'
import { cuotaMensualSugerida } from '../lib/planes'
import { ProgressBar } from '../components/ProgressBar'

const iconos = ['🎯', '✈️', '🏠', '🎓', '🚗', '🎁', '💻', '🏥', '📱', '🛍️']
const colores = ['#0d9488', '#6366f1', '#db2777', '#ea580c', '#0891b2', '#65a30d']

function fechaDefaultObjetivo(): string {
  const d = new Date()
  d.setMonth(d.getMonth() + 3)
  return d.toISOString().slice(0, 10)
}

export function Planes() {
  const {
    state,
    agregarPlanPrevisto,
    actualizarPlanPrevisto,
    eliminarPlanPrevisto,
  } = useApp()
  const { moneda } = state.settings

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [nombre, setNombre] = useState('')
  const [montoTotal, setMontoTotal] = useState('')
  const [fechaObjetivo, setFechaObjetivo] = useState(fechaDefaultObjetivo())
  const [numPlazos, setNumPlazos] = useState('3')
  const [icono, setIcono] = useState(iconos[0])
  const [color, setColor] = useState(colores[0])

  const activos = useMemo(() => state.planes.filter((p) => !p.completado), [state.planes])
  const completados = useMemo(() => state.planes.filter((p) => p.completado), [state.planes])

  const cuotaPreview = useMemo(() => {
    const total = parseMontoInput(montoTotal, moneda)
    const plazos = Number(numPlazos)
    if (total === null || total <= 0 || !Number.isFinite(plazos) || plazos < 1) return null
    return cuotaMensualSugerida(total, plazos)
  }, [moneda, montoTotal, numPlazos])

  function resetForm() {
    setNombre('')
    setMontoTotal('')
    setFechaObjetivo(fechaDefaultObjetivo())
    setNumPlazos('3')
    setIcono(iconos[0])
    setColor(colores[0])
    setEditId(null)
    setMostrarForm(false)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const total = parseMontoInput(montoTotal, moneda)
    const plazos = Math.max(1, Math.floor(Number(numPlazos)))
    if (!nombre.trim() || total === null || total <= 0 || !fechaObjetivo) return

    const payload = {
      nombre: nombre.trim(),
      montoTotal: total,
      fechaObjetivo,
      numPlazos: plazos,
      icono,
      color,
    }

    if (editId) actualizarPlanPrevisto(editId, payload)
    else agregarPlanPrevisto(payload)

    resetForm()
  }

  function iniciarEdicion(id: string) {
    const p = state.planes.find((x) => x.id === id)
    if (!p) return
    setEditId(id)
    setNombre(p.nombre)
    setMontoTotal(formatMontoFromNumber(p.montoTotal, moneda))
    setFechaObjetivo(p.fechaObjetivo)
    setNumPlazos(String(p.numPlazos))
    setIcono(p.icono)
    setColor(p.color)
    setMostrarForm(true)
  }

  return (
    <div className="page">
      <header className="page-header page-header--row">
        <div>
          <h1>Gastos previstos</h1>
          <p className="muted">
            Planea compras o pagos futuros, divídelos en cuotas y ve ahorrando poco a poco.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? 'Cerrar' : 'Nuevo plan'}
        </button>
      </header>

      {mostrarForm && (
        <form className="card form" onSubmit={onSubmit}>
          <h2 className="h3">{editId ? 'Editar plan' : 'Nuevo gasto previsto'}</h2>
          <label className="field">
            <span>Nombre</span>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Vacaciones, regalo, arreglo del carro…"
              required
            />
          </label>
          <label className="field">
            <span>Monto total ({moneda})</span>
            <input
              inputMode={moneda === 'COP' ? 'numeric' : 'decimal'}
              value={montoTotal}
              onChange={(e) => setMontoTotal(formatMontoWhileTyping(e.target.value, moneda))}
              placeholder={moneda === 'COP' ? 'Ej. 1.200.000' : '0'}
              required
            />
          </label>
          <label className="field">
            <span>Fecha objetivo</span>
            <input
              type="date"
              value={fechaObjetivo}
              onChange={(e) => setFechaObjetivo(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Número de cuotas (plazos)</span>
            <input
              inputMode="numeric"
              min={1}
              value={numPlazos}
              onChange={(e) => setNumPlazos(e.target.value)}
              required
            />
          </label>
          {cuotaPreview !== null && (
            <p className="alert">
              Ahorro sugerido por cuota: <strong>{formatMoney(cuotaPreview, moneda)}</strong>
            </p>
          )}
          <fieldset className="field">
            <legend>Icono</legend>
            <div className="chip-row">
              {iconos.map((i) => (
                <button
                  key={i}
                  type="button"
                  className={i === icono ? 'chip chip--on' : 'chip'}
                  onClick={() => setIcono(i)}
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
                  onClick={() => setColor(c)}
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
              {editId ? 'Guardar' : 'Crear plan'}
            </button>
          </div>
        </form>
      )}

      {activos.length === 0 && completados.length === 0 && !mostrarForm && (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden>
            📅
          </span>
          <p className="empty-state__title">Sin gastos previstos</p>
          <p className="empty-state__text">
            Crea un plan con fecha y cuotas para separar dinero con tiempo.
          </p>
        </div>
      )}

      {activos.length > 0 && (
        <section className="panel">
          <h2 className="section__title">En progreso</h2>
          <ul className="stack">
            {activos.map((p) => (
              <PlanCard
                key={p.id}
                plan={p}
                moneda={moneda}
                onEdit={() => iniciarEdicion(p.id)}
                onDelete={() => {
                  if (confirm(`¿Eliminar el plan «${p.nombre}» y sus aportes?`))
                    eliminarPlanPrevisto(p.id)
                }}
              />
            ))}
          </ul>
        </section>
      )}

      {completados.length > 0 && (
        <section className="panel">
          <h2 className="section__title">Completados</h2>
          <ul className="stack">
            {completados.map((p) => (
              <PlanCard key={p.id} plan={p} moneda={moneda} completado />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function PlanCard({
  plan,
  moneda,
  completado = false,
  onEdit,
  onDelete,
}: {
  plan: import('../types').GastoPrevisto
  moneda: import('../types').Moneda
  completado?: boolean
  onEdit?: () => void
  onDelete?: () => void
}) {
  const pct = progresoBarra(plan.ahorrado, plan.montoTotal)
  const siguiente = plan.cuotas.find((c) => !c.pagada)

  return (
    <li className="card plan-card">
      <div className="sistema-card__head">
        <span className="sistema-row__icon" style={{ backgroundColor: `${plan.color}22` }}>
          {plan.icono}
        </span>
        <div className="grow">
          <h2 className="h3">{plan.nombre}</h2>
          <p className="muted small">
            Meta {formatFechaCorta(plan.fechaObjetivo)} · {plan.numPlazos} cuotas
          </p>
        </div>
        <p className="amount">{formatMoney(plan.ahorrado, moneda)}</p>
      </div>
      <ProgressBar value={pct} color={plan.color} />
      <p className="muted small">
        de {formatMoney(plan.montoTotal, moneda)} · Cuota sugerida{' '}
        {formatMoney(plan.cuotaMensual, moneda)}
      </p>

      <ul className="cuota-list">
        {plan.cuotas.map((c) => (
          <li
            key={c.numero}
            className={c.pagada ? 'cuota-list__item cuota-list__item--done' : 'cuota-list__item'}
          >
            <span>
              Cuota {c.numero} · {formatFechaCorta(c.fechaVencimiento)}
            </span>
            <span>
              {formatMoney(c.monto, moneda)} {c.pagada ? '✓' : ''}
            </span>
          </li>
        ))}
      </ul>

      {!completado && siguiente && (
        <p className="muted small">
          Próxima cuota: {formatMoney(siguiente.monto, moneda)} el{' '}
          {formatFechaCorta(siguiente.fechaVencimiento)}
        </p>
      )}

      <div className="btn-row btn-row--wrap">
        {!completado && (
          <Link to={`/planes/${plan.id}/aporte`} className="btn btn--primary">
            Registrar ahorro
          </Link>
        )}
        {onEdit && (
          <button type="button" className="btn btn--ghost" onClick={onEdit}>
            Editar
          </button>
        )}
        {onDelete && (
          <button type="button" className="btn btn--danger-ghost" onClick={onDelete}>
            Eliminar
          </button>
        )}
      </div>
    </li>
  )
}