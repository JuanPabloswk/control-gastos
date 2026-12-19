import type { AppState } from '../types'
import { mirrorStateToLocalStorage, saveStateAsync } from './storage'

let pending: AppState | null = null
let scheduled = false

/** Guarda en el mismo tick (agrupa varios cambios seguidos, sin retraso visible). */
export function schedulePersist(state: AppState): void {
  pending = state
  if (scheduled) return
  scheduled = true
  queueMicrotask(() => {
    scheduled = false
    void flushPersist()
  })
}

export async function flushPersist(): Promise<void> {
  if (!pending) return
  const snapshot = pending
  pending = null
  await saveStateAsync(snapshot)
}

/** Escritura inmediata al disco del navegador (sincrónica) antes de cerrar la PWA. */
export function flushPersistSync(): void {
  if (!pending) return
  const snapshot: AppState = {
    ...pending,
    ultimaPersistencia: new Date().toISOString(),
  }
  mirrorStateToLocalStorage(snapshot)
}

function onSalidaApp(): void {
  flushPersistSync()
  void flushPersist()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', onSalidaApp)
  window.addEventListener('beforeunload', onSalidaApp)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') onSalidaApp()
  })
}