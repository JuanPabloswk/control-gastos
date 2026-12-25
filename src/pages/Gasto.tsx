import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  formatMoney,
  formatMontoFromNumber,
  formatMontoWhileTyping,
  parseMontoInput,
} from '../lib/format'
import { CategoriaPicker } from '../components/CategoriaPicker'
import { restanteCategoria } from '../lib/storage'
import type { Categoria, Gasto as GastoRecord } from '../types'

function restanteSiEditas(
  cat: Categoria,
  editando: GastoRecord | undefined,
  categoriaId: string,
): number {
  let base = restanteCategoria(cat)
  if (editando && editando.categoriaId === categoriaId) {
    base += editando.monto
  }
  return base
}

export function Gasto() {
  const navigate = useNavigate()
  const { gastoId } = useParams<{ gastoId?: string }>()
  const { state, registrarGasto, actualizarGasto } = useApp()
  const { moneda } = state.settings

  const editando = gastoId ? state.gastos.find((g) => g.id === gastoId) : undefined
  const modoEdicion = Boolean(gastoId)

  const [categoriaId, setCategoriaId] = useState(state.categorias[0]?.id ?? '')
  const [monto, setMonto] = useState('')
  const [nota, setNota] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargado, setCargado] = useState(!modoEdicion)

  useEffect(() => {
    if (!modoEdicion) {
      setCargado(true)
      return
    }
    if (editando) {
      setCategoriaId(editando.categoriaId)
      setMonto(formatMontoFromNumber(editando.monto, moneda))
      setNota(editando.nota)
      setCargado(true)
    }
  }, [modoEdicion, editando, moneda])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const valor = parseMontoInput(monto, moneda)
    if (valor === null) {
      setError('Ingresa un monto válido')
      return
    }
    const err =
      modoEdicion && gastoId
        ? actualizarGasto(gastoId, categoriaId, valor, nota)
        : registrarGasto(categoriaId, valor, nota)
    if (err) {
      setError(err)
      return
    }
    navigate('/', { replace: true })
  }

  if (state.categorias.length === 0) {
    return (
      <div className="page">
        <h1>{modoEdicion ? 'Editar gasto' : 'Registrar gasto'}</h1>
        <p className="muted">Crea al menos una categoría antes de anotar gastos.</p>
        <button type="button" className="btn btn--primary" onClick={() => navigate('/categorias')}>
          Ir a categorías
        </button>
      </div>
    )
  }

  if (modoEdicion && cargado && !editando) {
    return (
      <div className="page page--gasto">
        <GastoToolbar onBack={() => navigate('/')} />
        <header className="page-header page-header--compact">
          <h1>Editar gasto</h1>
        </header>
        <p className="page-header__lead">No encontramos ese gasto. Puede que ya se haya eliminado o el mes se haya cerrado.</p>
        <LinkBtn to="/">Ir al inicio</LinkBtn>
      </div>
    )
  }

  const cat = state.categorias.find((c) => c.id === categoriaId)
  const restante = cat ? restanteSiEditas(cat, editando, categoriaId) : 0

  return (
    <div className="page page--gasto">
      <GastoToolbar onBack={() => navigate(-1)} />
      <header className="page-header page-header--compact">
        <h1>{modoEdicion ? 'Editar gasto' : 'Registrar gasto'}</h1>
        <p className="page-header__lead">
          {modoEdicion
            ? 'Cambia la categoría o el monto; el presupuesto se recalcula al guardar.'
            : 'Elige una categoría y anota cuánto gastaste.'}
        </p>
      </header>

      <form className="form form--gasto" onSubmit={onSubmit}>
        <section className="card card--section">
          <CategoriaPicker
            categorias={state.categorias}
            value={categoriaId}
            onChange={setCategoriaId}
            moneda={moneda}
            restantePara={(c) => restanteSiEditas(c, editando, c.id)}
          />

          {cat && (
            <p className="gasto-cat-resumen">
              Presupuesto: <strong>{formatMoney(cat.presupuesto, moneda)}</strong> · Gastado:{' '}
              <strong>{formatMoney(cat.gastado, moneda)}</strong>
              {modoEdicion && editando?.categoriaId === cat.id && (
                <>
                  {' '}
                  · Este gasto: <strong>{formatMoney(editando.monto, moneda)}</strong>
                </>
              )}
              {cat.presupuesto > 0 && restante < 0 && (
                <span className="amount--neg"> · Excedido en {formatMoney(-restante, moneda)}</span>
              )}
            </p>
          )}
        </section>

        <section className="card card--section">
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
        </section>

        <button
          type="submit"
          className="btn btn--primary btn--block btn--lg"
          disabled={modoEdicion && !cargado}
        >
          {modoEdicion ? 'Guardar cambios' : 'Guardar gasto'}
        </button>
      </form>
    </div>
  )
}

function GastoToolbar({ onBack }: { onBack: () => void }) {
  return (
    <div className="page-toolbar">
      <button type="button" className="btn btn--glass page-toolbar__back" onClick={onBack}>
        <span className="page-toolbar__chev" aria-hidden>
          ←
        </span>
        Volver
      </button>
    </div>
  )
}

function LinkBtn({ to, children }: { to: string; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <button type="button" className="btn btn--primary" onClick={() => navigate(to)}>
      {children}
    </button>
  )
}