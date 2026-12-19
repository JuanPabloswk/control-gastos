import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { HistorialGraficoBarras } from '../components/HistorialGraficoBarras'
import { HistorialMetricas } from '../components/HistorialMetricas'
import { formatFecha, formatMoney } from '../lib/format'
import {
  calcularResumenHistorial,
  mesesParaGrafico,
  porcentajeUsoIngreso,
} from '../lib/historial-metrics'

export function Historial() {
  const { state } = useApp()
  const { moneda } = state.settings
  const meses = state.historial

  const resumen = useMemo(() => calcularResumenHistorial(meses), [meses])
  const serieGrafico = useMemo(() => mesesParaGrafico(meses, 6), [meses])

  return (
    <div className="page page--historial">
      <header className="page-header">
        <h1>Historial</h1>
        <p className="muted">
          Métricas de meses cerrados en Ajustes → <strong>Cerrar mes y empezar nuevo</strong>. Todo queda en
          este dispositivo.
        </p>
      </header>

      {meses.length === 0 ? (
        <div className="card">
          <p className="muted">
            Cuando termines un mes, ve a <Link to="/ajustes">Ajustes</Link> y pulsa{' '}
            <strong>Cerrar mes y empezar nuevo</strong>. Aquí verás gráficas, promedios y cada gasto archivado.
          </p>
          <Link to="/ajustes" className="btn btn--primary btn--block">
            Ir a Ajustes
          </Link>
        </div>
      ) : (
        <>
          <HistorialMetricas resumen={resumen} moneda={moneda} />

          {resumen.mesMayorGasto && (
            <div className="card highlights">
              <p className="highlights__row muted small">
                <span>Mes con más gasto</span>
                <Link to={`/historial/${resumen.mesMayorGasto.id}`} className="link capitalize">
                  {resumen.mesMayorGasto.etiqueta}
                </Link>
                <strong className="amount--neg">
                  −{formatMoney(resumen.mesMayorGasto.totalGastado, moneda)}
                </strong>
              </p>
              {resumen.mesMenorGasto && resumen.mesMenorGasto.id !== resumen.mesMayorGasto.id && (
                <p className="highlights__row muted small">
                  <span>Mes con menos gasto</span>
                  <Link to={`/historial/${resumen.mesMenorGasto.id}`} className="link capitalize">
                    {resumen.mesMenorGasto.etiqueta}
                  </Link>
                  <strong>−{formatMoney(resumen.mesMenorGasto.totalGastado, moneda)}</strong>
                </p>
              )}
            </div>
          )}

          <HistorialGraficoBarras meses={serieGrafico} moneda={moneda} />

          <section className="panel">
            <div className="section__head">
              <h2 className="section__title">Meses archivados</h2>
              <span className="muted small">{meses.length}</span>
            </div>
            <ul className="mov-list">
              {meses.map((m) => {
                const uso = porcentajeUsoIngreso(m)
                return (
                  <li key={m.id}>
                    <Link to={`/historial/${m.id}`} className="mov-list__item mov-list__item--link">
                      <span className="badge badge--muted" aria-hidden>
                        📅
                      </span>
                      <div className="mov-list__grow">
                        <p className="mov-list__title capitalize">{m.etiqueta}</p>
                        <p className="muted small">
                          Cerrado {formatFecha(m.cerradoEn)} · {m.gastos.length} gasto
                          {m.gastos.length === 1 ? '' : 's'} · {uso}% del ingreso
                        </p>
                        <div className="mini-bar" aria-hidden>
                          <div className="mini-bar__fill" style={{ width: `${Math.min(100, uso)}%` }} />
                        </div>
                      </div>
                      <div className="mov-list__amounts">
                        <span className="amount amount--neg">−{formatMoney(m.totalGastado, moneda)}</span>
                        <span className="muted small">de {formatMoney(m.ingreso, moneda)}</span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      <p className="muted small">
        Mes en curso: <strong className="capitalize">{state.periodo.etiqueta}</strong> — ciérralo en Ajustes
        para incluirlo en el historial.
      </p>
    </div>
  )
}