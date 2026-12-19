import type { AppState, PeriodoHistorial } from '../types'
import { ingresoMes, totalGastado } from './storage'

const MAX_MESES_GUARDADOS = 48

export function archivarPeriodoActual(state: AppState): PeriodoHistorial {
  const ingreso = ingresoMes(state.periodo)
  return {
    id: crypto.randomUUID(),
    etiqueta: state.periodo.etiqueta,
    ingreso,
    totalGastado: totalGastado(state.categorias),
    inicio: state.periodo.inicio,
    cerradoEn: new Date().toISOString(),
    gastos: [...state.gastos],
    categorias: state.categorias.map((c) => ({
      categoriaId: c.id,
      nombre: c.nombre,
      icono: c.icono,
      color: c.color,
      presupuesto: c.presupuesto,
      gastado: c.gastado,
    })),
  }
}

export function periodoTieneDatosParaArchivar(state: AppState): boolean {
  return state.gastos.length > 0 || totalGastado(state.categorias) > 0
}

export function agregarAlHistorial(
  historial: PeriodoHistorial[],
  entrada: PeriodoHistorial,
): PeriodoHistorial[] {
  return [entrada, ...historial].slice(0, MAX_MESES_GUARDADOS)
}