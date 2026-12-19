import type { CategoriaEnHistorial, PeriodoHistorial } from '../types'

export interface ResumenHistorial {
  cantidadMeses: number
  totalGastado: number
  totalIngresos: number
  promedioGastado: number
  promedioUsoPct: number
  mesMayorGasto: PeriodoHistorial | null
  mesMenorGasto: PeriodoHistorial | null
}

export function porcentajeUsoIngreso(mes: PeriodoHistorial): number {
  if (mes.ingreso <= 0) return mes.totalGastado > 0 ? 100 : 0
  return Math.min(999, Math.round((mes.totalGastado / mes.ingreso) * 100))
}

export function calcularResumenHistorial(meses: PeriodoHistorial[]): ResumenHistorial {
  const vacio: ResumenHistorial = {
    cantidadMeses: 0,
    totalGastado: 0,
    totalIngresos: 0,
    promedioGastado: 0,
    promedioUsoPct: 0,
    mesMayorGasto: null,
    mesMenorGasto: null,
  }
  if (meses.length === 0) return vacio

  let totalGastado = 0
  let totalIngresos = 0
  let sumaUso = 0
  let mesMayor: PeriodoHistorial | null = null
  let mesMenor: PeriodoHistorial | null = null

  for (const m of meses) {
    totalGastado += m.totalGastado
    totalIngresos += m.ingreso
    sumaUso += porcentajeUsoIngreso(m)
    if (!mesMayor || m.totalGastado > mesMayor.totalGastado) mesMayor = m
    if (
      m.totalGastado > 0 &&
      (!mesMenor || m.totalGastado < mesMenor.totalGastado)
    ) {
      mesMenor = m
    }
  }

  return {
    cantidadMeses: meses.length,
    totalGastado,
    totalIngresos,
    promedioGastado: Math.round(totalGastado / meses.length),
    promedioUsoPct: Math.round(sumaUso / meses.length),
    mesMayorGasto: mesMayor,
    mesMenorGasto: mesMenor,
  }
}

/** Últimos N meses en orden cronológico (antiguo → reciente) para barras. */
export function mesesParaGrafico(meses: PeriodoHistorial[], limite = 6): PeriodoHistorial[] {
  return [...meses].slice(0, limite).reverse()
}

export function maxGastadoEnSerie(meses: PeriodoHistorial[]): number {
  return Math.max(1, ...meses.map((m) => m.totalGastado))
}

export interface CategoriaConParticipacion extends CategoriaEnHistorial {
  participacionPct: number
}

export function participacionPorCategoria(mes: PeriodoHistorial): CategoriaConParticipacion[] {
  const total = mes.totalGastado
  if (total <= 0) return []
  return mes.categorias
    .filter((c) => c.gastado > 0)
    .map((c) => ({
      ...c,
      participacionPct: Math.round((c.gastado / total) * 100),
    }))
    .sort((a, b) => b.gastado - a.gastado)
}

export function promedioPorGasto(mes: PeriodoHistorial): number | null {
  if (mes.gastos.length === 0) return null
  return Math.round(mes.totalGastado / mes.gastos.length)
}