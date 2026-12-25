import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  formatFecha,
  formatMoney,
  formatMontoFromNumber,
  formatMontoWhileTyping,
  parseMontoInput,
  porcentajeGastado,
  progresoBarra,
} from '../lib/format'
import {
  ingresoMes,
  restanteCategoria,
  totalGastado,
  totalPresupuestado,
} from '../lib/storage'
import { planesActivos } from '../lib/planes'
import { ProgressBar } from '../components/ProgressBar'

export function Dashboard() {
  const { state, establecerSueldo } = useApp()
  const { moneda, nombreUsuario } = state.settings
  const { sueldo: disponible, etiqueta } = state.periodo
  const ingreso = ingresoMes(state.periodo)

  const [editSueldo, setEditSueldo] = useState(false)
  const [sueldoInput, setSueldoInput] = useState('')

  const asignado = useMemo(
    () => totalPresupuestado(state.categorias),
    [state.categorias],
  )
  const gastado = useMemo(() => totalGastado(state.categorias), [state.categorias])
  const gastosMes = state.gastos
  const planesVista = useMemo(() => planesActivos(state.planes).slice(0, 3), [state.planes])

  const nombresCat = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of state.categorias) map.set(c.id, c.nombre)
    return map
  }, [state.categorias])

  const saludo = nombreUsuario.trim() ? `Hola, ${nombreUsuario.trim()}` : 'Tu presupuesto'
  function abrirSueldo() {
    setSueldoInput(ingreso > 0 ? formatMontoFromNumber(ingreso, moneda) : '')
    setEditSueldo(true)
  }

  function onSueldoInputChange(raw: string) {
    const formateado = formatMontoWhileTyping(raw, moneda)
    setSueldoInput(formateado)
    const valor = parseMontoInput(formateado, moneda)
    if (valor !== null) establecerSueldo(valor)
  }

  function guardarSueldo(e: FormEvent) {
    e.preventDefault()
    const valor = parseMontoInput(sueldoInput, moneda)
    if (valor !== null) establecerSueldo(valor)
    setEditSueldo(false)
  }

  const ingresoVista =
    editSueldo && sueldoInput.trim() !== ''
      ? (parseMontoInput(sueldoInput, moneda) ?? ingreso)
      : ingreso
  const sinAsignarVista = ingresoVista - asignado
  const usoSueldoVista =
    ingresoVista > 0 ? Math.min(100, Math.round((gastado / ingresoVista) * 100)) : 0

  return (
    <div className="page page--dashboard">
      <header className="dash-header">
        <div className="dash-header__brand">
          <span className="dash-header__logo" aria-hidden>
            ◈
          </span>
          <span className="eyebrow">Control de gastos</span>
        </div>
        <h1 className="dash-header__title">{saludo}</h1>
        <p className="dash-header__sub">
          Período: <strong>{etiqueta}</strong>
        </p>
      </header>

      <section className="hero-balance" aria-label="Sueldo del período">
        <div className="hero-balance__shine" aria-hidden />
        <div className="hero-balance__head">
          <span className="hero-balance__label">Sueldo disponible</span>
          <span className="pill capitalize">{etiqueta}</span>
        </div>

        {!editSueldo ? (
          <>
            <p
              className={
                disponible < 0
                  ? 'hero-balance__amount hero-balance__amount--neg'
                  : 'hero-balance__amount'
              }
            >
              {ingreso > 0 ? formatMoney(disponible, moneda) : 'Sin definir'}
            </p>
            {ingreso > 0 && (
              <p className="hero-balance__ingreso small">
                Ingreso del mes: {formatMoney(ingreso, moneda)} · Gastado:{' '}
                {formatMoney(gastado, moneda)}
              </p>
            )}
            <div className="stat-grid">
              <Stat label="Asignado" value={formatMoney(asignado, moneda)} />
              <Stat label="Sin asignar" value={formatMoney(sinAsignarVista, moneda)} />
              <Stat label="Gastado" value={formatMoney(gastado, moneda)} />
            </div>
            {ingreso > 0 && (
              <div className="hero-balance__progress">
                <div className="hero-balance__progress-top">
                  <span className="small">Uso del sueldo</span>
                  <span className="small hero-balance__progress-pct">{usoSueldoVista}%</span>
                </div>
                <ProgressBar value={usoSueldoVista} color="#a7f3d0" />
              </div>
            )}
            <div className="hero-balance__actions">
              <button type="button" className="btn btn--inverse btn--lg" onClick={abrirSueldo}>
                {ingreso > 0 ? 'Cambiar ingreso' : 'Ingresar sueldo'}
              </button>
              <Link to="/categorias" className="btn btn--glass btn--lg">
                Dividir en categorías
              </Link>
            </div>
          </>
        ) : (
          <form className="form hero-balance__form" onSubmit={guardarSueldo}>
            <label className="field">
              <span>Monto del sueldo ({moneda})</span>
              <input
                inputMode={moneda === 'COP' ? 'numeric' : 'decimal'}
                value={sueldoInput}
                onChange={(e) => onSueldoInputChange(e.target.value)}
                placeholder={moneda === 'COP' ? 'Ej. 2.500.000' : 'Ej. 2,500.00'}
                autoFocus
                required
              />
            </label>
            <p className="hero-balance__live small">
              Los totales de abajo se actualizan al escribir.
            </p>
            <div className="stat-grid">
              <Stat label="Asignado" value={formatMoney(asignado, moneda)} />
              <Stat label="Sin asignar" value={formatMoney(sinAsignarVista, moneda)} />
              <Stat label="Gastado" value={formatMoney(gastado, moneda)} />
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn--glass" onClick={() => setEditSueldo(false)}>
                Listo
              </button>
            </div>
          </form>
        )}
      </section>

      {asignado > ingresoVista && ingresoVista > 0 && (
        <p className="alert alert--warn">
          Asignaste {formatMoney(asignado - ingresoVista, moneda)} más de tu ingreso. Ajusta las categorías.
        </p>
      )}

      <section className="card">
        <Link to="/historial" className="hist-teaser">
          <div>
            <p className="hist-teaser__title">Historial y métricas</p>
            <p className="muted small">
              {state.historial.length > 0
                ? `${state.historial.length} meses archivados · gráficas y detalle`
                : 'Al cerrar el mes verás promedios y gastos pasados'}
            </p>
          </div>
          <span className="pill">📊</span>
        </Link>
      </section>

      <section className="panel">
        <div className="section__head">
          <h2 className="section__title">Categorías</h2>
          <Link to="/categorias" className="link">
            Gestionar
          </Link>
        </div>
        <ul className="stack">
          {state.categorias.map((c) => {
            const pct = porcentajeGastado(c.gastado, c.presupuesto)
            const rest = restanteCategoria(c)
            return (
              <li key={c.id}>
                <Link
                  to="/gasto"
                  className="goal-card"
                  style={{ '--goal': c.color } as CSSProperties}
                >
                  <span className="goal-card__icon">{c.icono}</span>
                  <span className="goal-card__main">
                    <span className="goal-card__row">
                      <span className="goal-card__name">{c.nombre}</span>
                      <span
                        className={
                          pct > 100 ? 'goal-card__pct goal-card__pct--over' : 'goal-card__pct'
                        }
                      >
                        {pct}%
                      </span>
                    </span>
                    <ProgressBar value={progresoBarra(c.gastado, c.presupuesto)} color={c.color} />
                    <span className="goal-card__meta">
                      <span>Gastado {formatMoney(c.gastado, moneda)}</span>
                      <span className="goal-card__sep">·</span>
                      <span>
                        {c.presupuesto > 0
                          ? `Quedan ${formatMoney(rest, moneda)}`
                          : 'Sin presupuesto'}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="panel">
        <div className="section__head">
          <h2 className="section__title">Gastos previstos</h2>
          <Link to="/planes" className="link">
            Ver planes
          </Link>
        </div>
        {planesVista.length === 0 ? (
          <p className="muted small">
            Crea planes con fecha y cuotas para ahorrar con tiempo.{' '}
            <Link to="/planes" className="link">
              Nuevo plan
            </Link>
          </p>
        ) : (
          <ul className="stack">
            {planesVista.map((p) => (
              <li key={p.id}>
                <Link to={`/planes/${p.id}/aporte`} className="goal-card" style={{ '--goal': p.color } as CSSProperties}>
                  <span className="goal-card__icon">{p.icono}</span>
                  <span className="goal-card__main">
                    <span className="goal-card__row">
                      <span className="goal-card__name">{p.nombre}</span>
                      <span className="goal-card__pct">
                        {progresoBarra(p.ahorrado, p.montoTotal)}%
                      </span>
                    </span>
                    <ProgressBar
                      value={progresoBarra(p.ahorrado, p.montoTotal)}
                      color={p.color}
                    />
                    <span className="goal-card__meta">
                      {formatMoney(p.ahorrado, moneda)} de {formatMoney(p.montoTotal, moneda)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2 className="section__title">Gastos del mes</h2>
        {gastosMes.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden>
              🧾
            </span>
            <p className="empty-state__title">Aún no registras gastos</p>
            <p className="empty-state__text">
              Define tu sueldo, reparte el presupuesto y anota cada gasto.
            </p>
            <Link to="/gasto" className="btn btn--primary">
              Registrar gasto
            </Link>
          </div>
        ) : (
          <ul className="mov-list">
            {gastosMes.map((g) => (
              <li key={g.id}>
                <Link to={`/gasto/${g.id}`} className="mov-list__item mov-list__item--link">
                  <span className="badge badge--out" aria-hidden>
                    ↑
                  </span>
                  <div>
                    <p className="mov-list__title">
                      {nombresCat.get(g.categoriaId) ?? 'Categoría'} · {g.nota || 'Sin descripción'}
                    </p>
                    <p className="muted small">
                      {formatFecha(g.fecha)} · Toca para editar
                    </p>
                  </div>
                  <span className="amount amount--neg">−{formatMoney(g.monto, moneda)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
    </div>
  )
}