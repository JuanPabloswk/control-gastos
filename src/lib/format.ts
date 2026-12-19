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