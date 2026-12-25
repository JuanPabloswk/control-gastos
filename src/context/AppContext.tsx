import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushPersist, schedulePersist } from '../lib/persist'
import { solicitarAlmacenamientoPersistente } from '../lib/persistent-storage'
import {
  cuotaMensualSugerida,
  generarCuotas,
  sincronizarPlanes,
} from '../lib/planes'
import {
  clearAllPersistedData,
  emptyState,
  ingresoMes,
  loadStateAsync,
  normalizarEstado,
  saveStateAsync,
  sincronizarGastado,
  totalGastado,
} from '../lib/storage'
import { etiquetaPeriodoActual } from '../lib/format'
import {
  agregarAlHistorial,
  archivarPeriodoActual,
  periodoTieneDatosParaArchivar,
} from '../lib/historial'
import type { AppSettings, AppState, Categoria, Gasto, GastoPrevisto } from '../types'

type NuevoPlanInput = Pick<
  GastoPrevisto,
  'nombre' | 'icono' | 'color' | 'montoTotal' | 'fechaObjetivo' | 'numPlazos'
>

interface AppContextValue {
  state: AppState
  establecerSueldo: (monto: number) => string | null
  agregarCategoria: (input: Omit<Categoria, 'id' | 'gastado' | 'creadoEn'>) => void
  actualizarCategoria: (id: string, patch: Partial<Categoria>) => void
  eliminarCategoria: (id: string) => void
  registrarGasto: (categoriaId: string, monto: number, nota: string) => string | null
  actualizarGasto: (
    gastoId: string,
    categoriaId: string,
    monto: number,
    nota: string,
  ) => string | null
  agregarPlanPrevisto: (input: NuevoPlanInput) => void
  actualizarPlanPrevisto: (id: string, patch: Partial<NuevoPlanInput>) => void
  eliminarPlanPrevisto: (id: string) => void
  registrarAportePlan: (planId: string, monto: number, nota: string) => string | null
  reiniciarPeriodo: () => void
  actualizarSettings: (patch: Partial<AppSettings>) => void
  exportarJson: () => string
  importarJson: (raw: string) => boolean
  reiniciarDatos: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

function reaplicarPlanes(state: AppState): AppState {
  return {
    ...state,
    planes: sincronizarPlanes(state.planes, state.aportesPlanes),
  }
}

function construirPlan(input: NuevoPlanInput): GastoPrevisto {
  const numPlazos = Math.max(1, Math.floor(input.numPlazos))
  const cuotas = generarCuotas(input.montoTotal, numPlazos, input.fechaObjetivo)
  return {
    ...input,
    id: crypto.randomUUID(),
    numPlazos,
    cuotaMensual: cuotaMensualSugerida(input.montoTotal, numPlazos),
    cuotas,
    ahorrado: 0,
    completado: false,
    creadoEn: new Date().toISOString(),
  }
}

function regenerarPlan(plan: GastoPrevisto, patch: Partial<NuevoPlanInput>): GastoPrevisto {
  const merged = { ...plan, ...patch }
  const numPlazos = Math.max(1, Math.floor(merged.numPlazos))
  const cuotas = generarCuotas(merged.montoTotal, numPlazos, merged.fechaObjetivo)
  return {
    ...merged,
    numPlazos,
    cuotaMensual: cuotaMensualSugerida(merged.montoTotal, numPlazos),
    cuotas,
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null)
  const stateRef = useRef<AppState | null>(null)
  stateRef.current = state

  useEffect(() => {
    void (async () => {
      const [loaded] = await Promise.all([
        loadStateAsync(),
        solicitarAlmacenamientoPersistente(),
      ])
      setState(loaded)
    })()
  }, [])

  useLayoutEffect(() => {
    if (state) schedulePersist(state)
  }, [state])

  const establecerSueldo = useCallback((monto: number) => {
    if (!Number.isFinite(monto) || monto < 0) return 'Ingresa un monto válido'
    setState((prev) => {
      if (!prev) return prev
      const gastado = totalGastado(prev.categorias)
      return {
        ...prev,
        periodo: { ...prev.periodo, ingreso: monto, sueldo: monto - gastado },
      }
    })
    return null
  }, [])

  const agregarCategoria = useCallback(
    (input: Omit<Categoria, 'id' | 'gastado' | 'creadoEn'>) => {
      const nueva: Categoria = {
        ...input,
        id: crypto.randomUUID(),
        gastado: 0,
        creadoEn: new Date().toISOString(),
      }
      setState((prev) =>
        prev ? { ...prev, categorias: [...prev.categorias, nueva] } : prev,
      )
    },
    [],
  )

  const actualizarCategoria = useCallback((id: string, patch: Partial<Categoria>) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            categorias: prev.categorias.map((c) => (c.id === id ? { ...c, ...patch } : c)),
          }
        : prev,
    )
  }, [])

  const eliminarCategoria = useCallback((id: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            categorias: prev.categorias.filter((c) => c.id !== id),
            gastos: prev.gastos.filter((g) => g.categoriaId !== id),
          }
        : prev,
    )
  }, [])

  const registrarGasto = useCallback(
    (categoriaId: string, monto: number, nota: string) => {
      if (!Number.isFinite(monto) || monto <= 0) return 'El monto debe ser mayor que cero'

      let error: string | null = null
      setState((prev) => {
        if (!prev) return prev
        const cat = prev.categorias.find((c) => c.id === categoriaId)
        if (!cat) {
          error = 'Categoría no encontrada'
          return prev
        }

        const gasto: Gasto = {
          id: crypto.randomUUID(),
          categoriaId,
          monto,
          nota: nota.trim(),
          fecha: new Date().toISOString(),
        }

        const categorias = prev.categorias.map((c) =>
          c.id === categoriaId ? { ...c, gastado: c.gastado + monto } : c,
        )
        const ingreso = ingresoMes(prev.periodo)
        const gastadoTotal = totalGastado(categorias)
        return {
          ...prev,
          periodo: { ...prev.periodo, ingreso, sueldo: ingreso - gastadoTotal },
          categorias,
          gastos: [gasto, ...prev.gastos].slice(0, 400),
        }
      })
      return error
    },
    [],
  )

  const actualizarGasto = useCallback(
    (gastoId: string, categoriaId: string, monto: number, nota: string) => {
      if (!Number.isFinite(monto) || monto <= 0) return 'El monto debe ser mayor que cero'

      let error: string | null = null
      setState((prev) => {
        if (!prev) return prev
        if (!prev.gastos.some((g) => g.id === gastoId)) {
          error = 'Gasto no encontrado'
          return prev
        }
        if (!prev.categorias.some((c) => c.id === categoriaId)) {
          error = 'Categoría no encontrada'
          return prev
        }

        const gastos = prev.gastos.map((g) =>
          g.id === gastoId
            ? { ...g, categoriaId, monto, nota: nota.trim() }
            : g,
        )
        const categorias = sincronizarGastado(prev.categorias, gastos)
        const ingreso = ingresoMes(prev.periodo)
        const gastadoTotal = totalGastado(categorias)
        return {
          ...prev,
          periodo: { ...prev.periodo, ingreso, sueldo: ingreso - gastadoTotal },
          categorias,
          gastos,
        }
      })
      return error
    },
    [],
  )

  const agregarPlanPrevisto = useCallback((input: NuevoPlanInput) => {
    const plan = construirPlan(input)
    setState((prev) =>
      prev ? reaplicarPlanes({ ...prev, planes: [...prev.planes, plan] }) : prev,
    )
  }, [])

  const actualizarPlanPrevisto = useCallback((id: string, patch: Partial<NuevoPlanInput>) => {
    setState((prev) => {
      if (!prev) return prev
      const planes = prev.planes.map((p) =>
        p.id === id ? regenerarPlan(p, patch) : p,
      )
      return reaplicarPlanes({ ...prev, planes })
    })
  }, [])

  const eliminarPlanPrevisto = useCallback((id: string) => {
    setState((prev) =>
      prev
        ? reaplicarPlanes({
            ...prev,
            planes: prev.planes.filter((p) => p.id !== id),
            aportesPlanes: prev.aportesPlanes.filter((a) => a.planId !== id),
          })
        : prev,
    )
  }, [])

  const registrarAportePlan = useCallback((planId: string, monto: number, nota: string) => {
    if (!Number.isFinite(monto) || monto <= 0) return 'El monto debe ser mayor que cero'

    let error: string | null = null
    setState((prev) => {
      if (!prev) return prev
      if (!prev.planes.some((p) => p.id === planId)) {
        error = 'Plan no encontrado'
        return prev
      }
      const aporte = {
        id: crypto.randomUUID(),
        planId,
        monto,
        nota: nota.trim(),
        fecha: new Date().toISOString(),
      }
      return reaplicarPlanes({
        ...prev,
        aportesPlanes: [aporte, ...prev.aportesPlanes].slice(0, 400),
      })
    })
    return error
  }, [])

  const reiniciarPeriodo = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev
      const historial = periodoTieneDatosParaArchivar(prev)
        ? agregarAlHistorial(prev.historial, archivarPeriodoActual(prev))
        : prev.historial
      const ingreso = ingresoMes(prev.periodo)
      return {
        ...prev,
        historial,
        periodo: {
          ...prev.periodo,
          etiqueta: etiquetaPeriodoActual(),
          ingreso,
          sueldo: ingreso,
          inicio: new Date().toISOString(),
        },
        categorias: prev.categorias.map((c) => ({ ...c, gastado: 0 })),
        gastos: [],
      }
    })
  }, [])

  const actualizarSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) =>
      prev ? { ...prev, settings: { ...prev.settings, ...patch } } : prev,
    )
  }, [])

  const exportarJson = useCallback(
    () => JSON.stringify(stateRef.current, null, 2),
    [],
  )

  const importarJson = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>
      const version = parsed.version
      if (
        (version !== 3 && version !== 4) ||
        !Array.isArray(parsed.categorias)
      ) {
        return false
      }
      const next = normalizarEstado(parsed as unknown as AppState)
      setState(next)
      void saveStateAsync(next)
      return true
    } catch {
      return false
    }
  }, [])

  const reiniciarDatos = useCallback(() => {
    void (async () => {
      await flushPersist()
      await clearAllPersistedData()
      setState(emptyState())
    })()
  }, [])

  const value = useMemo(
    () => ({
      state,
      establecerSueldo,
      agregarCategoria,
      actualizarCategoria,
      eliminarCategoria,
      registrarGasto,
      actualizarGasto,
      agregarPlanPrevisto,
      actualizarPlanPrevisto,
      eliminarPlanPrevisto,
      registrarAportePlan,
      reiniciarPeriodo,
      actualizarSettings,
      exportarJson,
      importarJson,
      reiniciarDatos,
    }),
    [
      state,
      establecerSueldo,
      agregarCategoria,
      actualizarCategoria,
      eliminarCategoria,
      registrarGasto,
      actualizarGasto,
      agregarPlanPrevisto,
      actualizarPlanPrevisto,
      eliminarPlanPrevisto,
      registrarAportePlan,
      reiniciarPeriodo,
      actualizarSettings,
      exportarJson,
      importarJson,
      reiniciarDatos,
    ],
  )

  if (!state) {
    return <p className="page-fallback">Cargando base de datos local…</p>
  }

  return <AppContext.Provider value={value as AppContextValue}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider')
  return ctx
}