import { memo, type CSSProperties } from 'react'
import { formatMoney, progresoBarra } from '../lib/format'
import type { Categoria, Moneda } from '../types'
import { ProgressBar } from './ProgressBar'

type Props = {
  categorias: Categoria[]
  value: string
  onChange: (categoriaId: string) => void
  moneda: Moneda
  restantePara: (categoria: Categoria) => number
}

export const CategoriaPicker = memo(function CategoriaPicker({
  categorias,
  value,
  onChange,
  moneda,
  restantePara,
}: Props) {
  return (
    <fieldset className="cat-picker">
      <legend className="cat-picker__legend">Categoría</legend>
      <div className="cat-picker__grid" role="radiogroup" aria-label="Elige una categoría">
        {categorias.map((c) => {
          const selected = c.id === value
          const restante = restantePara(c)
          const over = c.presupuesto > 0 && restante < 0
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={
                selected ? 'cat-picker__tile cat-picker__tile--on' : 'cat-picker__tile'
              }
              style={{ '--cat-color': c.color } as CSSProperties}
              onClick={() => onChange(c.id)}
            >
              {selected && (
                <span className="cat-picker__check" aria-hidden>
                  ✓
                </span>
              )}
              <span className="cat-picker__icon-wrap" aria-hidden>
                <span className="cat-picker__icon">{c.icono}</span>
              </span>
              <span className="cat-picker__name">{c.nombre}</span>
              <span className="cat-picker__restante">
                {c.presupuesto > 0 ? (
                  <>
                    <span className="cat-picker__restante-label">Quedan </span>
                    <strong className={over ? 'cat-picker__amount--over' : 'cat-picker__amount'}>
                      {formatMoney(Math.max(0, restante), moneda)}
                    </strong>
                    {over && (
                      <span className="cat-picker__over">
                        {' '}
                        (+{formatMoney(-restante, moneda)})
                      </span>
                    )}
                  </>
                ) : (
                  <span className="cat-picker__sin-tope">
                    Sin tope · {formatMoney(c.gastado, moneda)} gastado
                  </span>
                )}
              </span>
              {c.presupuesto > 0 && (
                <ProgressBar
                  value={progresoBarra(c.gastado, c.presupuesto)}
                  color={over ? '#fb7185' : c.color}
                />
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
})