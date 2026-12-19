import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  formatFechaCorta,
  formatMoney,
  formatMontoFromNumber,
  formatMontoWhileTyping,
  parseMontoInput,
} from '../lib/format'

export function PlanAporte() {
  const { planId } = useParams<{ planId: string }>()
  const navigate = useNavigate()
  const { state, registrarAportePlan } = useApp()
  const { moneda } = state.settings
  const plan = state.planes.find((p) => p.id === planId)

  const [monto, setMonto] = useState('')
  const [nota, setNota] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!plan) {
    return (
      <div className="page">
        <h1>Plan no encontrado</h1>
        <button type="button" className="btn btn--primary" onClick={() => navigate('/planes')}>
          Volver a planes
        </button>
      </div>
    )
  }

  const restante = plan.montoTotal - plan.ahorrado
  const siguiente = plan.cuotas.find((c) => !c.pagada)
  const id = plan.id

  function usarCuotaSugerida() {
    if (siguiente) setMonto(formatMontoFromNumber(siguiente.monto, moneda))
    else if (restante > 0) setMonto(formatMontoFromNumber(restante, moneda))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const valor = parseMontoInput(monto, moneda)
    if (valor === null) {
      setError('Ingresa un monto válido')
      return
    }
    const err = registrarAportePlan(id, valor, nota)
    if (err) {
      setError(err)
      return
    }
    navigate('/planes', { replace: true })
  }

  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="btn btn--ghost back" onClick={() => navigate(-1)}>
          ← Volver
        </button>
        <h1>Ahorrar para «{plan.nombre}»</h1>
        <p className="muted">
          Este monto es apartado para tu gasto previsto; no se descuenta del sueldo disponible del
          mes automáticamente.
        </p>
      </header>

      <div className="card">
        <p className="muted small">
          Ahorrado: <strong>{formatMoney(plan.ahorrado, moneda)}</strong> de{' '}
          <strong>{formatMoney(plan.montoTotal, moneda)}</strong>
        </p>
        <p className="muted small">Falta: {formatMoney(Math.max(0, restante), moneda)}</p>
        {siguiente && (
          <p className="muted small">
            Siguiente cuota ({formatFechaCorta(siguiente.fechaVencimiento)}):{' '}
            <strong>{formatMoney(siguiente.monto, moneda)}</strong>
          </p>
        )}
      </div>

      <form className="card form" onSubmit={onSubmit}>
        <label className="field">
          <span>Monto del ahorro ({moneda})</span>
          <input
            inputMode={moneda === 'COP' ? 'numeric' : 'decimal'}
            value={monto}
            onChange={(e) => setMonto(formatMontoWhileTyping(e.target.value, moneda))}
            placeholder="0"
            required
          />
        </label>
        <button type="button" className="btn btn--ghost btn--block" onClick={usarCuotaSugerida}>
          Usar monto de la próxima cuota
        </button>
        <label className="field">
          <span>Nota (opcional)</span>
          <input
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Ej. quincena, alcancía…"
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn--primary btn--block">
          Guardar ahorro
        </button>
      </form>
    </div>
  )
}