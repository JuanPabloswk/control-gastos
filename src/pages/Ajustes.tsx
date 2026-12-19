import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { Moneda } from '../types'

const monedas: Moneda[] = ['COP', 'USD', 'EUR', 'MXN']

export function Ajustes() {
  const {
    state,
    actualizarSettings,
    exportarJson,
    importarJson,
    reiniciarDatos,
    reiniciarPeriodo,
  } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)

  function copiarRespaldo() {
    void navigator.clipboard.writeText(exportarJson())
    setMensaje('Respaldo copiado al portapapeles')
  }

  function descargarRespaldo() {
    const blob = new Blob([exportarJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ahorros-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMensaje('Archivo descargado')
  }

  function onImportFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importarJson(String(reader.result ?? ''))
      setMensaje(ok ? 'Respaldo importado' : 'Archivo no válido')
    }
    reader.readAsText(file)
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Ajustes</h1>
        <p className="muted">
          Datos en este dispositivo (local). Funciona sin internet tras la primera visita. Usa respaldo
          para cambiar de equipo.
        </p>
      </header>

      <section className="card form">
        <h2 className="h3">Perfil</h2>
        <label className="field">
          <span>Tu nombre</span>
          <input
            value={state.settings.nombreUsuario}
            onChange={(e) => actualizarSettings({ nombreUsuario: e.target.value })}
            placeholder="Opcional"
          />
        </label>
        <label className="field">
          <span>Moneda</span>
          <select
            value={state.settings.moneda}
            onChange={(e) => actualizarSettings({ moneda: e.target.value as Moneda })}
          >
            {monedas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="card">
        <h2 className="h3">Nuevo mes</h2>
        <p className="muted small">
          Guarda este mes en <strong>Historial</strong> (Ajustes → enlace abajo) y empieza en cero los gastos
          del mes nuevo. Se mantienen sueldo y presupuestos de categorías.
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={() => {
            if (
              confirm(
                '¿Cerrar este mes y empezar uno nuevo? El mes actual se archivará en Historial con todos tus gastos.',
              )
            ) {
              reiniciarPeriodo()
              setMensaje('Mes archivado. Puedes verlo en Historial.')
            }
          }}
        >
          Cerrar mes y empezar nuevo
        </button>
        <Link to="/historial" className="btn btn--primary btn--block btn--spaced">
          Ver historial de meses
        </Link>
      </section>

      <section className="card">
        <h2 className="h3">Instalar en el móvil</h2>
        <p className="muted small">
          En Chrome o Edge: menú <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.
          Funciona sin conexión después de la primera visita.
        </p>
      </section>

      <section className="card">
        <h2 className="h3">Respaldo</h2>
        <div className="btn-row btn-row--wrap">
          <button type="button" className="btn btn--ghost" onClick={copiarRespaldo}>
            Copiar JSON
          </button>
          <button type="button" className="btn btn--ghost" onClick={descargarRespaldo}>
            Descargar
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
            Importar
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
        <button
          type="button"
          className="btn btn--danger-ghost btn--block"
          onClick={() => {
            if (confirm('¿Borrar todos los datos en este dispositivo?')) reiniciarDatos()
          }}
        >
          Restablecer app (categorías por defecto)
        </button>
      </section>

      {mensaje && <p className="toast">{mensaje}</p>}
    </div>
  )
}