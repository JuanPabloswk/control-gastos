import { memo } from 'react'
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Inicio', icon: '🏠', end: true, fab: false },
  { to: '/categorias', label: 'Categ.', icon: '📂', end: false, fab: false },
  { to: '/gasto', label: 'Gasto', icon: '+', end: false, fab: true },
  { to: '/planes', label: 'Planes', icon: '📅', end: false, fab: false },
  { to: '/historial', label: 'Hist.', icon: '📊', end: false, fab: false },
  { to: '/ajustes', label: 'Más', icon: '⚙️', end: false, fab: false },
] as const

export const BottomNav = memo(function BottomNav() {
  return (
    <nav className="bottom-nav bottom-nav--6" aria-label="Navegación principal">
      {links.map((link) =>
        link.fab ? (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive ? 'bottom-nav__fab bottom-nav__fab--active' : 'bottom-nav__fab'
            }
            aria-label="Registrar gasto"
          >
            <span className="bottom-nav__fab-icon" aria-hidden>
              {link.icon}
            </span>
            <span>{link.label}</span>
          </NavLink>
        ) : (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              isActive ? 'bottom-nav__link bottom-nav__link--active' : 'bottom-nav__link'
            }
          >
            <span className="bottom-nav__icon" aria-hidden>
              {link.icon}
            </span>
            <span>{link.label}</span>
          </NavLink>
        ),
      )}
    </nav>
  )
})