import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { formatFecha, formatMoney, porcentajeGastado, progresoBarra } from '../lib/format'
import {
  participacionPorCategoria,
  porcentajeUsoIngreso,
  promedioPorGasto,
} from '../lib/historial-metrics'
import { ProgressBar } from '../components/ProgressBar'

export function HistorialDetalle() {
  const { periodoId } = useParams<{ periodoId: string }>()
  const navigate = useNavigate()
  const { state } = useApp()
  const { moneda } = state.settings

  const mes = useMemo(
    () => state.historial.find((h) => h.id === periodoId),
    [periodoId, state.historial],
  )

  const catPorId = useMemo(() => {
    const map = new Map<string, { nombre: string; icono: string }>()
    if (mes) {
      for (const c of mes.categorias) {
        map.set(c.categoriaId, { nombre: c.nombre, icono: c.icono })
      }
    }
    return map
  }, [mes])

  const participacion = useMemo(
    () => (mes ? participacionPorCategoria(mes) : []),
    [mes],
  )

  if (!mes) {
    return (
      <div className="page">
        <h1>Mes no encontrado</h1>
        <Link to="/historial" className="btn btn--primary">
          Volver al historial
        </Link>
      </div>
    )
  }

  const restante = mes.ingreso - mes.totalGastado
  const usoIngreso = porcentajeUsoIngreso(mes)
  const ticketPromedio = promedioPorGasto(mes)

  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="btn btn--ghost back" onClick={() => navigate(-1)}>
          ← Volver
        </button>
        <h1 className="capitalize">{mes.etiqueta}</h1>
        <p className="muted small">Archivado el {formatFecha(mes.cerradoEn)}</p>
      </header>

      <div className="metric-grid metric-grid--3">
        <div className="metric-card">
          <span className="metric-card__label">Uso del ingreso</span>
          <strong className="metric-card__value">{usoIngreso}%</strong>
        </div>
        <div className="metric-card">
          <span className="metric-card__label">Gastos registrados</span>
          <strong className="metric-card__value">{mes.gastos.length}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-card__label">Promedio / gasto</span>
          <strong className="metric-card__value">
            {ticketPromedio !== null ? formatMoney(ticketPromedio, moneda) : '—'}
          </strong>
        </div>
      </div>

      <div className="card resumen-asignacion">
        <p className="resumen-asignacion__row">
          <span>Ingreso del mes</span>
          <strong>{formatMoney(mes.ingreso, moneda)}</strong>
        </p>
        <p className="resumen-asignacion__row">
          <span>Total gastado</span>
          <strong className="amount--neg">−{formatMoney(mes.totalGastado, moneda)}</strong>
        </p>
        <p className="resumen-asignacion__row resumen-asignacion__row--accent">
          <span>Quedó sin gastar</span>
          <strong className={restante < 0 ? 'amount--neg' : ''}>{formatMoney(restante, moneda)}</strong>
        </p>
        <ProgressBar value={Math.min(100, usoIngreso)} color="#2dd4bf" />
      </div>

      {participacion.length > 0 && (
        <section className="panel">
          <h2 className="section__title">Dónde se fue el dinero</h2>
          <ul className="mov-list">
            {participacion.map((c) => (
              <li key={c.categoriaId} className="mov-list__item mov-list__item--stack">
                <div>
                  <p className="mov-list__title">
                    {c.icono} {c.nombre}{' '}
                    <span className="muted small">({c.participacionPct}% del total)</span>
                  </p>
                  <div className="mini-bar">
                    <div
                      className="mini-bar__fill"
                      style={{ width: `${c.participacionPct}%`, background: c.color }}
                    />
                  </div>
                </div>
                <span className="amount amount--neg">−{formatMoney(c.gastado, moneda)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel">
        <h2 className="section__title">Presupuesto vs gasto</h2>
        <ul className="mov-list">
          {mes.categorias
            .filter((c) => c.gastado > 0 || c.presupuesto > 0)
            .map((c) => (
              <li key={c.categoriaId} className="mov-list__item mov-list__item--stack">
                <div>
                  <p className="mov-list__title">
                    {c.icono} {c.nombre}
                  </p>
                  <ProgressBar value={progresoBarra(c.gastado, c.presupuesto)} color={c.color} />
                  <p className="muted small">
                    {c.presupuesto > 0
                      ? `${porcentajeGastado(c.gastado, c.presupuesto)}% del presupuesto`
                      : 'Sin presupuesto'}
                  </p>
                </div>
                <span className="amount amount--neg">−{formatMoney(c.gastado, moneda)}</span>
              </li>
            ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="section__title">Listado de gastos ({mes.gastos.length})</h2>
        {mes.gastos.length === 0 ? (
          <p className="muted">No había gastos registrados en ese mes.</p>
        ) : (
          <ul className="mov-list">
            {mes.gastos.map((g) => {
              const cat = catPorId.get(g.categoriaId)
              return (
                <li key={g.id} className="mov-list__item">
                  <span className="badge badge--out" aria-hidden>
                    ↑
                  </span>
                  <div>
                    <p className="mov-list__title">{g.nota || 'Sin descripción'}</p>
                    <p className="muted small">
                      {cat ? `${cat.icono} ${cat.nombre}` : 'Categoría'} · {formatFecha(g.fecha)}
                    </p>
                  </div>
                  <span className="amount amount--neg">−{formatMoney(g.monto, moneda)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}