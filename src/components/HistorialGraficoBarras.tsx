import { formatMoney } from '../lib/format'
import { maxGastadoEnSerie, porcentajeUsoIngreso } from '../lib/historial-metrics'
import type { Moneda, PeriodoHistorial } from '../types'

export function HistorialGraficoBarras({
  meses,
  moneda,
}: {
  meses: PeriodoHistorial[]
  moneda: Moneda
}) {
  if (meses.length === 0) return null
  const max = maxGastadoEnSerie(meses)

  return (
    <div className="card chart-bars" role="img" aria-label="Gastos por mes">
      <h2 className="h3">Gastos por mes</h2>
      <p className="muted small">Últimos {meses.length} meses cerrados</p>
      <ul className="chart-bars__list">
        {meses.map((m) => {
          const h = Math.max(8, Math.round((m.totalGastado / max) * 100))
          const uso = porcentajeUsoIngreso(m)
          return (
            <li key={m.id} className="chart-bars__item">
              <div className="chart-bars__col">
                <div
                  className="chart-bars__bar"
                  style={{ height: `${h}%` }}
                  title={formatMoney(m.totalGastado, moneda)}
                />
              </div>
              <span className="chart-bars__label capitalize">
                {m.etiqueta.split(' ')[0]?.slice(0, 4) ?? m.etiqueta}
              </span>
              <span className="chart-bars__meta muted small">{uso}%</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}