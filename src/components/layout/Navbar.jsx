import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutDashboard } from 'lucide-react'
import { motion } from 'motion/react'
import Logo from './Logo'
import { useProfesionales } from '../../hooks/useProfesionales'

const PROFESIONAL_ID_KEY = 'cds_profesional_id'
const ROL_KEY = 'cds_rol'

const links = [
  { to: '/turno', label: 'Turnera' },
  { to: '/secretaria', label: 'Secretaría' },
  { to: '/agenda', label: 'Profesional' },
]

// La navbar gana sombra recién cuando la página se despegó del tope.
function useScrolled(umbral = 8) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > umbral)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [umbral])
  return scrolled
}

export default function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { profesionales } = useProfesionales()
  const scrolled = useScrolled()

  const handleSelect = (value) => {
    if (!value) return
    localStorage.setItem(PROFESIONAL_ID_KEY, value)
    navigate('/agenda')
  }

  // El panel de admin vive dentro de la app, no en una pestaña aparte.
  const enAdmin = pathname.startsWith('/admin')
  const irAAdmin = () => {
    localStorage.setItem(ROL_KEY, 'admin')
    navigate('/admin')
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border ${
        scrolled
          ? 'bg-cream/85 shadow-[0_1px_12px_rgba(53,56,47,0.08)] backdrop-blur-md'
          : 'bg-cream'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <NavLink to="/turno" className="shrink-0 rounded-xl">
          <Logo />
        </NavLink>

        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          <nav className="flex min-w-0 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {links.map((link) => {
              const isActive = pathname.startsWith(link.to)
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`relative flex h-16 shrink-0 items-center px-2 text-sm sm:px-3.5 ${
                    isActive
                      ? 'font-semibold text-teal'
                      : 'font-medium text-dark/60 hover:text-dark'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-1.5 bottom-0 h-0.5 rounded-full bg-teal"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* En mobile el select se reduce a su chevron: el texto lo muestra el desplegable nativo. */}
          <label className="relative flex shrink-0 items-center">
            <select
              aria-label="Elegir profesional"
              defaultValue=""
              onChange={(e) => handleSelect(e.target.value)}
              className="min-h-9 w-11 cursor-pointer appearance-none rounded-[var(--radius-sm)] border border-border bg-white px-0 py-1.5 text-sm font-medium text-transparent hover:border-teal/50 hover:bg-teal-light/50 focus:outline-none sm:w-[136px] sm:pl-3 sm:pr-8 sm:text-dark/70 sm:hover:text-dark"
            >
              <option value="" disabled>
                Cambiar
              </option>
              {profesionales.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-dark/40" />
          </label>

          <button
            type="button"
            onClick={irAAdmin}
            aria-current={enAdmin ? 'page' : undefined}
            title="Panel de administración"
            className={`flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-sm font-medium sm:px-3 ${
              enAdmin
                ? 'border-teal bg-teal text-cream shadow-[var(--teal-shadow)]'
                : 'border-border bg-white text-dark/70 hover:border-teal/50 hover:bg-teal-light/50 hover:text-dark'
            }`}
          >
            <LayoutDashboard size={15} />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  )
}
