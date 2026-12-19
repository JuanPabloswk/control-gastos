import type { Moneda } from '../types'

const locales: Record<Moneda, string> = {
  COP: 'es-CO',
  USD: 'en-US',
  EUR: 'es-ES',
  MXN: 'es-MX',
}

export function formatMoney(amount: number, moneda: Moneda): string {
  return new Intl.NumberFormat(locales[moneda], {
    style: 'currency',
    currency: moneda,
    maximumFractionDigits: moneda === 'COP' ? 0 : 2,
  }).format(amount)
}

/** Formato al escribir: miles con punto (COP/MXN/EUR) o con coma (USD). */
export function formatMontoWhileTyping(raw: string, moneda: Moneda): string {
  if (moneda === 'COP') {
    const digits = raw.replace(/\D/g, '')
    if (!digits) return ''
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  if (moneda === 'USD') {
    let s = raw.replace(/[^\d.]/g, '')
    const dot = s.indexOf('.')
    const intPart = (dot === -1 ? s : s.slice(0, dot)).replace(/\D/g, '')
    const decPart =
      dot === -1 ? '' : s.slice(dot + 1).replace(/\D/g, '').slice(0, 2)
    if (!intPart && !decPart) return ''
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    return dot === -1 ? grouped : `${grouped || '0'}.${decPart}`
  }
  let s = raw.replace(/[^\d,]/g, '')
  const comma = s.indexOf(',')
  const intPart = (comma === -1 ? s : s.slice(0, comma)).replace(/\D/g, '')
  const decPart =
    comma === -1 ? '' : s.slice(comma + 1).replace(/\D/g, '').slice(0, 2)
  if (!intPart && !decPart) return ''
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return comma === -1 ? grouped : `${grouped || '0'},${decPart}`
}

export function parseMontoInput(raw: string, moneda: Moneda): number | null {
  const t = raw.trim()
  if (!t) return null
  if (moneda === 'COP') {
    const n = Number(t.replace(/\./g, ''))
    return Number.isFinite(n) && n >= 0 ? n : null
  }
  if (moneda === 'USD') {
    const n = Number(t.replace(/,/g, ''))
    return Number.isFinite(n) && n >= 0 ? n : null
  }
  const n = Number(t.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function formatMontoFromNumber(amount: number, moneda: Moneda): string {
  if (!Number.isFinite(amount) || amount < 0) return ''
  if (moneda === 'COP') {
    return formatMontoWhileTyping(String(Math.round(amount)), moneda)
  }
  if (amount === 0) return '0'
  const [int, dec] = amount.toFixed(2).split('.')
  const groupedInt =
    moneda === 'USD'
      ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      : int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  if (dec === '00') return groupedInt
  return moneda === 'USD' ? `${groupedInt}.${dec}` : `${groupedInt},${dec}`
}

export function formatFecha(iso: string): string {
  return new Intl.DateTimeFormat('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

/** Porcentaje del presupuesto ya gastado (puede superar 100). */
export function porcentajeGastado(gastado: number, presupuesto: number): number {
  if (presupuesto <= 0) return gastado > 0 ? 100 : 0
  return Math.round((gastado / presupuesto) * 100)
}

/** Ancho de barra de progreso (tope 100 %). */
export function progresoBarra(gastado: number, presupuesto: number): number {
  return Math.min(100, porcentajeGastado(gastado, presupuesto))
}

export function etiquetaPeriodoActual(fecha = new Date()): string {
  return new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(fecha)
}

export function formatFechaCorta(isoFecha: string): string {
  return new Intl.DateTimeFormat('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${isoFecha}T12:00:00`))
}