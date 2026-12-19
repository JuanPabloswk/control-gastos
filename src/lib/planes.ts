import type { AportePlan, CuotaPlan, GastoPrevisto } from '../types'

export function generarCuotas(
  montoTotal: number,
  numPlazos: number,
  fechaObjetivoIso: string,
): CuotaPlan[] {
  const plazos = Math.max(1, Math.floor(numPlazos))
  const objetivo = new Date(`${fechaObjetivoIso}T12:00:00`)
  const base = Math.floor(montoTotal / plazos)
  let resto = montoTotal - base * plazos
  const cuotas: CuotaPlan[] = []

  for (let i = 0; i < plazos; i++) {
    const extra = resto > 0 ? 1 : 0
    if (resto > 0) resto -= 1
    const monto = base + extra
    const fecha = new Date(objetivo)
    fecha.setMonth(fecha.getMonth() - (plazos - 1 - i))
    cuotas.push({
      numero: i + 1,
      monto,
      fechaVencimiento: fecha.toISOString().slice(0, 10),
      pagada: false,
    })
  }

  return cuotas
}

export function cuotaMensualSugerida(montoTotal: number, numPlazos: number): number {
  const plazos = Math.max(1, Math.floor(numPlazos))
  return Math.ceil(montoTotal / plazos)
}

export function sincronizarPlanes(
  planes: GastoPrevisto[],
  aportes: AportePlan[],
): GastoPrevisto[] {
  return planes.map((plan) => {
    const totalAportado = aportes
      .filter((a) => a.planId === plan.id)
      .reduce((sum, a) => sum + a.monto, 0)

    let disponible = totalAportado
    const cuotas = plan.cuotas.map((c) => {
      if (disponible >= c.monto) {
        disponible -= c.monto
        return { ...c, pagada: true }
      }
      return { ...c, pagada: false }
    })

    return {
      ...plan,
      ahorrado: totalAportado,
      cuotas,
      completado: totalAportado >= plan.montoTotal,
    }
  })
}

export function planesActivos(planes: GastoPrevisto[]): GastoPrevisto[] {
  return planes.filter((p) => !p.completado)
}