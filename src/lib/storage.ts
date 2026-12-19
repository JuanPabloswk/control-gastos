import { etiquetaPeriodoActual } from './format'
import { sincronizarPlanes } from './planes'
import type {
  AppState,
  AppSettings,
  AppStateV1,
  AppStateV2,
  AppStateV3,
  Categoria,
  Gasto,
} from '../types'

export const STORAGE_KEY = 'control-gastos-v2'
const LEGACY_KEY = 'ahorros-multisistema-v1'

const defaultSettings: AppSettings = {
  moneda: 'COP',
  nombreUsuario: '',
}

function categoriasIniciales(): Categoria[] {
  const ahora = new Date().toISOString()
  return [
    { id: crypto.randomUUID(), nombre: 'Servicios', icono: '💡', color: '#0d9488', presupuesto: 0, gastado: 0, creadoEn: ahora },
    { id: crypto.randomUUID(), nombre: 'Comida', icono: '🍽️', color: '#6366f1', presupuesto: 0, gastado: 0, creadoEn: ahora },
    { id: crypto.randomUUID(), nombre: 'Ocio', icono: '🎮', color: '#db2777', presupuesto: 0, gastado: 0, creadoEn: ahora },
    { id: crypto.randomUUID(), nombre: 'Transporte', icono: '🚌', color: '#ea580c', presupuesto: 0, gastado: 0, creadoEn: ahora },
  ]
}

export function ingresoMes(periodo: AppState['periodo']): number {
  return periodo.ingreso ?? periodo.sueldo ?? 0
}

export function sincronizarGastado(
  categorias: Categoria[],
  gastos: Gasto[],
): Categoria[] {
  const sums = new Map<string, number>()
  for (const g of gastos) {
    sums.set(g.categoriaId, (sums.get(g.categoriaId) ?? 0) + g.monto)
  }
  return categorias.map((c) => ({ ...c, gastado: sums.get(c.id) ?? 0 }))
}

function normalizarPeriodo(
  periodo: AppState['periodo'],
  categorias: Categoria[],
): AppState['periodo'] {
  const ingreso = ingresoMes(periodo)
  const gastado = totalGastado(categorias)
  return { ...periodo, ingreso, sueldo: ingreso - gastado }
}

function migrarV2aV3(v2: AppStateV2): AppStateV3 {
  const { version: _v, ...rest } = v2
  return {
    ...rest,
    version: 3,
    planes: [],
    aportesPlanes: [],
  }
}

function migrarV3aV4(v3: AppStateV3): AppState {
  return normalizarEstado({ ...v3, version: 4, historial: [] })
}

export function normalizarEstado(state: AppState): AppState {
  const gastos = ordenarGastosSiHaceFalta(state.gastos ?? [])
  const categorias = sincronizarGastado(state.categorias, gastos)
  const aportesPlanes = state.aportesPlanes ?? []
  const planes = sincronizarPlanes(state.planes ?? [], aportesPlanes)
  return {
    ...state,
    version: 4,
    gastos,
    categorias,
    planes,
    aportesPlanes,
    historial: state.historial ?? [],
    periodo: normalizarPeriodo(state.periodo, categorias),
  }
}

export function emptyState(): AppState {
  return {
    version: 4,
    periodo: {
      etiqueta: etiquetaPeriodoActual(),
      ingreso: 0,
      sueldo: 0,
      inicio: new Date().toISOString(),
    },
    categorias: categoriasIniciales(),
    gastos: [],
    planes: [],
    aportesPlanes: [],
    historial: [],
    settings: defaultSettings,
  }
}

function ordenarGastosSiHaceFalta(gastos: Gasto[]): Gasto[] {
  if (gastos.length < 2) return gastos
  const a = new Date(gastos[0].fecha).getTime()
  const b = new Date(gastos[1].fecha).getTime()
  if (a >= b) return gastos
  return [...gastos].sort(
    (x, y) => new Date(y.fecha).getTime() - new Date(x.fecha).getTime(),
  )
}

function migrarDesdeV1(v1: AppStateV1): AppState {
  const base = emptyState()
  base.settings = v1.settings
  base.categorias = v1.sistemas.map((s) => ({
    id: s.id,
    nombre: s.nombre,
    icono: s.icono,
    color: s.color,
    presupuesto: s.meta,
    gastado: 0,
    creadoEn: s.creadoEn,
  }))
  for (const m of v1.movimientos) {
    if (m.tipo !== 'retiro') continue
    const cat = base.categorias.find((c) => c.id === m.sistemaId)
    if (!cat) continue
    cat.gastado += m.monto
    base.gastos.push({
      id: m.id,
      categoriaId: m.sistemaId,
      monto: m.monto,
      nota: m.nota,
      fecha: m.fecha,
    })
  }
  base.gastos = ordenarGastosSiHaceFalta(base.gastos)
  return base
}

function hydrateFromJson(raw: string): AppState | null {
  const parsed = JSON.parse(raw) as Record<string, unknown>
  if (parsed.version === 4 && Array.isArray(parsed.categorias)) {
    return normalizarEstado(parsed as unknown as AppState)
  }
  if (parsed.version === 3 && Array.isArray(parsed.categorias)) {
    return migrarV3aV4(parsed as unknown as AppStateV3)
  }
  if (parsed.version === 2 && Array.isArray(parsed.categorias)) {
    return migrarV3aV4(migrarV2aV3(parsed as unknown as AppStateV2))
  }
  return null
}

function loadStateFromLocalStorage(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const state = hydrateFromJson(raw)
      if (state) return state
    }

    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const v1 = JSON.parse(legacy) as AppStateV1
      if (v1.version === 1) return normalizarEstado(migrarDesdeV1(v1))
    }
  } catch {
    /* ignorar */
  }
  return null
}

function elegirEstadoMasReciente(a: AppState, b: AppState): AppState {
  const ta = a.ultimaPersistencia ? Date.parse(a.ultimaPersistencia) : 0
  const tb = b.ultimaPersistencia ? Date.parse(b.ultimaPersistencia) : 0
  if (ta !== tb) return ta > tb ? a : b
  return a.gastos.length >= b.gastos.length ? a : b
}

/** Respaldo sincrónico: sobrevive al cierre abrupto de la PWA mientras IndexedDB termina en segundo plano. */
export function mirrorStateToLocalStorage(state: AppState): void {
  try {
    const json = JSON.stringify(state)
    localStorage.setItem(STORAGE_KEY, json)
  } catch {
    /* quota o modo privado */
  }
}

/** Carga principal: IndexedDB + respaldo localStorage (el más reciente gana). */
export async function loadStateAsync(): Promise<AppState> {
  const { readStateBlob, writeStateBlob } = await import('./idb-store')
  const fromLs = loadStateFromLocalStorage()

  try {
    const fromDbRaw = await readStateBlob()
    const fromDb = fromDbRaw ? hydrateFromJson(fromDbRaw) : null

    if (fromDb && fromLs) {
      const elegido = elegirEstadoMasReciente(fromDb, fromLs)
      const json = JSON.stringify(elegido)
      mirrorStateToLocalStorage(elegido)
      await writeStateBlob(json)
      return elegido
    }
    if (fromDb) {
      mirrorStateToLocalStorage(fromDb)
      return fromDb
    }
    if (fromLs) {
      await writeStateBlob(JSON.stringify(fromLs))
      return fromLs
    }

    const fresh = emptyState()
    const json = JSON.stringify(fresh)
    mirrorStateToLocalStorage(fresh)
    await writeStateBlob(json)
    return fresh
  } catch {
    return fromLs ?? emptyState()
  }
}

/** @deprecated Usar loadStateAsync; solo respaldo sincrónico */
export function loadState(): AppState {
  return loadStateFromLocalStorage() ?? emptyState()
}

export async function saveStateAsync(state: AppState): Promise<void> {
  const conMarca: AppState = {
    ...state,
    ultimaPersistencia: new Date().toISOString(),
  }
  const json = JSON.stringify(conMarca)
  mirrorStateToLocalStorage(conMarca)
  const { writeStateBlob } = await import('./idb-store')
  await writeStateBlob(json)
}

export function saveState(state: AppState): void {
  void saveStateAsync(state)
}

export async function clearAllPersistedData(): Promise<void> {
  const { clearStateBlob } = await import('./idb-store')
  await clearStateBlob()
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(LEGACY_KEY)
}

export function totalPresupuestado(categorias: Categoria[]): number {
  return categorias.reduce((acc, c) => acc + c.presupuesto, 0)
}

export function totalGastado(categorias: Categoria[]): number {
  return categorias.reduce((acc, c) => acc + c.gastado, 0)
}

export function ultimosGastos(gastos: Gasto[], limite = 8): Gasto[] {
  return gastos.slice(0, limite)
}

export function restanteCategoria(c: Categoria): number {
  return c.presupuesto - c.gastado
}