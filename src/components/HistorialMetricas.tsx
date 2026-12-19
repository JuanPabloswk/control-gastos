import { formatMoney } from '../lib/format'
import type { ResumenHistorial } from '../lib/historial-metrics'
import type { Moneda } from '../types'

export function HistorialMetricas({
  resumen,
  moneda,
}: {
  resumen: ResumenHistorial
  moneda: Moneda
}) {
  return (
    <div className="metric-grid">
      <Metric label="Meses guardados" value={String(resumen.cantidadMeses)} />
      <Metric
        label="Promedio gastado / mes"
        value={formatMoney(resumen.promedioGastado, moneda)}
      />
      <Metric label="Uso promedio del ingreso" value={`${resumen.promedioUsoPct}%`} />
      <Metric
        label="Total histórico gastado"
        value={formatMoney(resumen.totalGastado, moneda)}
        highlight
      />
    </div>
  )
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className={highlight ? 'metric-card metric-card--accent' : 'metric-card'}>
      <span className="metric-card__label">{label}</span>
      <strong className="metric-card__value">{value}</strong>
    </div>
  )
}