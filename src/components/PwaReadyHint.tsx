import { useEffect, useState } from 'react'

const HINT_KEY = 'pwa-offline-ready-hint'

export function PwaReadyHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (import.meta.env.DEV) return
    if (sessionStorage.getItem(HINT_KEY)) return

    const onReady = () => {
      setVisible(true)
      sessionStorage.setItem(HINT_KEY, '1')
      window.setTimeout(() => setVisible(false), 5000)
    }

    window.addEventListener('pwa-offline-ready', onReady)
    return () => window.removeEventListener('pwa-offline-ready', onReady)
  }, [])

  if (!visible) return null

  return (
    <div className="offline-banner offline-banner--ok" role="status">
      Lista para usar sin internet en este dispositivo.
    </div>
  )
}