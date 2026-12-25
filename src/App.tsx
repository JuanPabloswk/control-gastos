import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'

const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })),
)
const Categorias = lazy(() =>
  import('./pages/Categorias').then((m) => ({ default: m.Categorias })),
)
const Planes = lazy(() => import('./pages/Planes').then((m) => ({ default: m.Planes })))
const PlanAporte = lazy(() =>
  import('./pages/PlanAporte').then((m) => ({ default: m.PlanAporte })),
)
const Gasto = lazy(() => import('./pages/Gasto').then((m) => ({ default: m.Gasto })))
const Ajustes = lazy(() =>
  import('./pages/Ajustes').then((m) => ({ default: m.Ajustes })),
)
const Historial = lazy(() =>
  import('./pages/Historial').then((m) => ({ default: m.Historial })),
)
const HistorialDetalle = lazy(() =>
  import('./pages/HistorialDetalle').then((m) => ({ default: m.HistorialDetalle })),
)

function PageFallback() {
  return <p className="page-fallback">Cargando…</p>
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="categorias" element={<Categorias />} />
              <Route path="planes" element={<Planes />} />
              <Route path="planes/:planId/aporte" element={<PlanAporte />} />
              <Route path="gasto/:gastoId" element={<Gasto />} />
              <Route path="gasto" element={<Gasto />} />
              <Route path="ajustes" element={<Ajustes />} />
              <Route path="historial" element={<Historial />} />
              <Route path="historial/:periodoId" element={<HistorialDetalle />} />
              <Route path="sistemas" element={<Navigate to="/categorias" replace />} />
              <Route path="movimiento" element={<Navigate to="/gasto" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  )
}