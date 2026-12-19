import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { formatMoney, formatMontoWhileTyping, parseMontoInput } from '../lib/format'
import { restanteCategoria } from '../lib/storage'

export function Gasto() {
  const navigate = useNavigate()
  const { state, registrarGasto } = useApp()
  const { moneda } = state.settings
  const [categoriaId, setCategoriaId] = useState(state.categorias[0]?.id ?? '')
  const [monto, setMonto] = useState('')
  const [nota, setNota] = useState('')
  const [error, setError] = useState<string | null>(null)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const valor = parseMontoInput(monto, moneda)
    if (valor === null) {
      setError('Ingresa un monto válido')
      return
    }
    const err = registrarGasto(categoriaId, valor, nota)
    if (err) {
      setError(err)
      return
    }
    navigate('/', { replace: true })
  }

  if (state.categorias.length === 0) {
    return (
      <div className="page">
        <h1>Registrar gasto</h1>
        <p className="muted">Crea al menos una categoría antes de anotar gastos.</p>
        <button type="button" className="btn btn--primary" onClick={() => navigate('/categorias')}>
          Ir a categorías
        </button>
      </div>
    )
  }

  const cat = state.categorias.find((c) => c.id === categoriaId)
  const restante = cat ? restanteCategoria(cat) : 0

  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="btn btn--ghost back" onClick={() => navigate(-1)}>
          ← Volver
        </button>
        <h1>Registrar gasto</h1>
        <p className="muted">El monto se descuenta del presupuesto de la categoría que elijas.</p>
      </header>

      <form className="card form" onSubmit={onSubmit}>
        <label className="field">
          <span>Categoría</span>
          <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} required>
            {state.categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icono} {c.nombre} — quedan {formatMoney(restanteCategoria(c), moneda)}
              </option>
            ))}
          </select>
        </label>

        {cat && (
          <p className="muted small">
            Presupuesto: <strong>{formatMoney(cat.presupuesto, moneda)}</strong> · Gastado:{' '}
            <strong>{formatMoney(cat.gastado, moneda)}</strong>
            {cat.presupuesto > 0 && restante < 0 && (
              <span className="amount--neg"> · Excedido en {formatMoney(-restante, moneda)}</span>
            )}
          </p>
        )}

        <label className="field">
          <span>Monto ({moneda})</span>
          <input
            inputMode={moneda === 'COP' ? 'numeric' : 'decimal'}
            value={monto}
            onChange={(e) => setMonto(formatMontoWhileTyping(e.target.value, moneda))}
            placeholder={moneda === 'COP' ? '0' : '0'}
            required
          />
        </label>

        <label className="field">
          <span>Descripción (opcional)</span>
          <input
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Ej. mercado, Netflix, luz…"
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn--primary btn--block">
          Guardar gasto
        </button>
      </form>
    </div>
  )
}