export type Moneda = 'COP' | 'USD' | 'EUR' | 'MXN'

/** Categoría a la que asignas parte del sueldo (Servicios, Comida, etc.) */
export interface Categoria {
  id: string
  nombre: string
  icono: string
  color: string
  /** Monto del sueldo destinado a esta categoría */
  presupuesto: number
  /** Suma de gastos registrados en el período */
  gastado: number
  creadoEn: string
}

export interface Gasto {
  id: string
  categoriaId: string
  monto: number
  nota: string
  fecha: string
}

export interface Periodo {
  /** Etiqueta visible, ej. "Diciembre 2026" */
  etiqueta: string
  /** Sueldo mensual ingresado (no baja con los gastos) */
  ingreso: number
  /** Saldo disponible del mes (ingreso − gastos registrados) */
  sueldo: number
  inicio: string
}

export interface AppSettings {
  moneda: Moneda
  nombreUsuario: string
}

/** Cuota de un gasto previsto (plazo de pago / ahorro) */
export interface CuotaPlan {
  numero: number
  monto: number
  /** Fecha objetivo de esa cuota (AAAA-MM-DD) */
  fechaVencimiento: string
  pagada: boolean
}

/** Gasto futuro planeado con ahorro por plazos */
export interface GastoPrevisto {
  id: string
  nombre: string
  icono: string
  color: string
  montoTotal: number
  /** Fecha en que necesitas el dinero (AAAA-MM-DD) */
  fechaObjetivo: string
  numPlazos: number
  cuotaMensual: number
  cuotas: CuotaPlan[]
  ahorrado: number
  completado: boolean
  creadoEn: string
}

export interface AportePlan {
  id: string
  planId: string
  monto: number
  nota: string
  fecha: string
}

/** Resumen de una categoría al cerrar un mes (por si luego cambias o borras la categoría). */
export interface CategoriaEnHistorial {
  categoriaId: string
  nombre: string
  icono: string
  color: string
  presupuesto: number
  gastado: number
}

/** Mes cerrado: ingresos, gastos y detalle guardados en el dispositivo. */
export interface PeriodoHistorial {
  id: string
  etiqueta: string
  ingreso: number
  totalGastado: number
  inicio: string
  cerradoEn: string
  gastos: Gasto[]
  categorias: CategoriaEnHistorial[]
}

export interface AppState {
  version: 4
  periodo: Periodo
  categorias: Categoria[]
  gastos: Gasto[]
  planes: GastoPrevisto[]
  aportesPlanes: AportePlan[]
  historial: PeriodoHistorial[]
  settings: AppSettings
  /** Marca de tiempo ISO del último guardado local (respaldo y sincronía IDB/localStorage) */
  ultimaPersistencia?: string
}

/** Estado v3 sin historial (migración automática). */
export interface AppStateV3 {
  version: 3
  periodo: Periodo
  categorias: Categoria[]
  gastos: Gasto[]
  planes: GastoPrevisto[]
  aportesPlanes: AportePlan[]
  settings: AppSettings
  ultimaPersistencia?: string
}

/** Estado v2 sin planes (migración) */
export interface AppStateV2 {
  version: 2
  periodo: Periodo
  categorias: Categoria[]
  gastos: Gasto[]
  settings: AppSettings
}

/** Estado legado v1 (ahorros) para migración */
export interface AppStateV1 {
  version: 1
  sistemas: {
    id: string
    nombre: string
    icono: string
    color: string
    meta: number
    saldo: number
    creadoEn: string
  }[]
  movimientos: {
    id: string
    sistemaId: string
    tipo: 'ingreso' | 'retiro'
    monto: number
    nota: string
    fecha: string
  }[]
  settings: AppSettings
}