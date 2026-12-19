import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { OfflineBanner } from './OfflineBanner'
import { PwaReadyHint } from './PwaReadyHint'

export function Layout() {
  const { pathname } = useLocation()
  const ocultarNav =
    pathname.startsWith('/gasto') || /\/planes\/[^/]+\/aporte/.test(pathname)

  return (
    <div className="app-shell">
      <OfflineBanner />
      <PwaReadyHint />
      <main className={ocultarNav ? 'main main--full' : 'main'}>
        <Outlet />
      </main>
      {!ocultarNav && <BottomNav />}
    </div>
  )
}