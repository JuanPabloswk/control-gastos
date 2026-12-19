import { useNetworkStatus } from '../hooks/useNetworkStatus'

export function OfflineBanner() {
  const online = useNetworkStatus()

  if (online) return null

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      Sin conexión — puedes seguir registrando gastos; los datos se guardan en este dispositivo.
    </div>
  )
}