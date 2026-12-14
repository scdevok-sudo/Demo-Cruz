import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FlaskConical, RotateCcw, X } from 'lucide-react'
import { getDb, resetDb } from './store'

const PROFESIONAL_ID_KEY = 'cds_profesional_id'
const ROL_KEY = 'cds_rol'

// Barra flotante del modo demo: indicador, cambio de rol y reseteo de datos.
// También muestra los toasts de acciones simuladas (WhatsApp, etc.).
export default function DemoBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [abierta, setAbierta] = useState(true)
  const [confirmaReset, setConfirmaReset] = useState(false)
  const [toasts, setToasts] = useState([])
  const [profId, setProfId] = useState(() => localStorage.getItem(PROFESIONAL_ID_KEY) ?? '')
  const profesionales = getDb().profesionales

  useEffect(() => {
    const onToast = (e) => {
      const id = Math.random()
      setToasts((t) => [...t.slice(-2), { id, texto: e.detail }])
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
    }
    window.addEventListener('demo:toast', onToast)
    return () => window.removeEventListener('demo:toast', onToast)
  }, [])

  const rol = pathname.startsWith('/admin')
    ? 'admin'
    : pathname.startsWith('/secretaria')
      ? 'secretaria'
      : pathname.startsWith('/agenda')
        ? 'profesional'
        : 'paciente'

  const irA = (ruta) => {
    // AgendaPage lee el profesional solo al montarse: si ya estamos ahí, la remontamos.
    if (pathname.startsWith(ruta)) {
      navigate('/turno')
      setTimeout(() => navigate(ruta), 0)
    } else navigate(ruta)
  }

  const elegirRol = (nuevo) => {
    if (nuevo === 'paciente') return navigate('/turno')
    if (nuevo === 'secretaria') {
      localStorage.setItem(ROL_KEY, 'admin')
      return navigate('/secretaria')
    }
    if (nuevo === 'admin') {
      localStorage.setItem(ROL_KEY, 'admin')
      return navigate('/admin')
    }
    const id = profId || profesionales[0]?.id
    setProfId(id)
    localStorage.setItem(ROL_KEY, 'profesional')
    localStorage.setItem(PROFESIONAL_ID_KEY, id)
    irA('/agenda')
  }

  const elegirProfesional = (id) => {
    setProfId(id)
    localStorage.setItem(ROL_KEY, 'profesional')
    localStorage.setItem(PROFESIONAL_ID_KEY, id)
    irA('/agenda')
  }

  // Doble click para confirmar (evita diálogos nativos del navegador).
  const restablecer = () => {
    if (!confirmaReset) {
      setConfirmaReset(true)
      setTimeout(() => setConfirmaReset(false), 3000)
      return
    }
    resetDb()
    window.location.reload()
  }

  const ROLES = [
    ['paciente', 'Paciente'],
    ['secretaria', 'Secretaría'],
    ['profesional', 'Profesional'],
    ['admin', 'Admin'],
  ]

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto rounded-xl bg-dark px-4 py-2.5 text-sm font-medium text-cream shadow-lg"
          >
            {t.texto}
          </div>
        ))}
      </div>

      <div className="fixed bottom-3 left-1/2 z-[60] w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2">
        {abierta ? (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-white/10 bg-dark/95 px-3 py-2 text-xs text-cream shadow-xl backdrop-blur">
            <span className="flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-1 font-semibold text-amber-300">
              <FlaskConical size={13} /> Modo demo
            </span>

            <div className="flex items-center gap-1" role="group" aria-label="Cambiar de rol">
              {ROLES.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => elegirRol(id)}
                  aria-pressed={rol === id}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium ${
                    rol === id ? 'bg-teal text-white' : 'text-cream/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {rol === 'profesional' && (
              <select
                aria-label="Profesional de la demo"
                value={profId}
                onChange={(e) => elegirProfesional(e.target.value)}
                className="max-w-[170px] rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-cream"
              >
                {profesionales.map((p) => (
                  <option key={p.id} value={p.id} className="text-dark">
                    {p.nombre} {p.apellido}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={restablecer}
              className="flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-cream/70 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw size={12} /> {confirmaReset ? '¿Seguro? Click para confirmar' : 'Restablecer datos'}
            </button>
            <button
              type="button"
              onClick={() => setAbierta(false)}
              aria-label="Minimizar barra demo"
              className="cursor-pointer rounded-lg p-1 text-cream/50 hover:bg-white/10 hover:text-white"
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAbierta(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-dark/95 px-3 py-1.5 text-xs font-semibold text-amber-300 shadow-lg"
          >
            <FlaskConical size={13} /> Modo demo
          </button>
        )}
      </div>
    </>
  )
}
