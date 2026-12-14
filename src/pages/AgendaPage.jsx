import { useEffect, useState } from 'react'
import { CalendarPlus, ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import Spinner from '../components/ui/Spinner'
import ErrorState from '../components/ui/ErrorState'
import AgendaHoy from '../components/profesional/AgendaHoy'
import VistaSemanal from '../components/profesional/VistaSemanal'
import AgendarTurnoModal from '../components/profesional/AgendarTurnoModal'
import { useProfesionales } from '../hooks/useProfesionales'
import { useTurnos } from '../hooks/useTurnos'
import { supabase } from '../lib/supabase'

const PROFESIONAL_ID_KEY = 'cds_profesional_id'

const VISTAS = [
  { key: 'hoy', label: 'Hoy' },
  { key: 'semana', label: 'Semana' },
]

const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function inicioDeSemana() {
  const d = new Date()
  const day = (d.getDay() + 6) % 7 // lunes = 0
  d.setDate(d.getDate() - day)
  d.setHours(0, 0, 0, 0)
  return d
}

const TURNO_SELECT = `*, paciente:pacientes(*), profesional:profesionales(*), especialidad:especialidades(*)`

export default function AgendaPage() {
  const [vista, setVista] = useState('hoy')
  const [profesionalId, setProfesionalId] = useState(() => localStorage.getItem(PROFESIONAL_ID_KEY) ?? '')
  const [turnosSemana, setTurnosSemana] = useState([])
  const [errorSemana, setErrorSemana] = useState(null)
  const [loadingSemana, setLoadingSemana] = useState(false)
  const [modalAgendarOpen, setModalAgendarOpen] = useState(false)

  const { profesionales, loading: loadingProf } = useProfesionales()
  const {
    turnos: turnosHoy,
    loading: loadingHoy,
    error: errorHoy,
    refetch: refetchHoy,
  } = useTurnos({
    fecha: todayStr(),
    profesionalId: profesionalId || undefined,
  })

  useEffect(() => {
    if (profesionales.length && !profesionalId) {
      setProfesionalId(profesionales[0].id)
    }
  }, [profesionales, profesionalId])

  const seleccionarProfesional = (id) => {
    setProfesionalId(id)
    localStorage.setItem(PROFESIONAL_ID_KEY, id)
  }

  const weekStart = inicioDeSemana()

  useEffect(() => {
    if (vista !== 'semana' || !profesionalId) return
    async function fetchSemana() {
      setLoadingSemana(true)
      const fin = new Date(weekStart)
      fin.setDate(fin.getDate() + 6)
      const { data, error } = await supabase
        .from('turnos')
        .select(TURNO_SELECT)
        .eq('profesional_id', profesionalId)
        .gte('fecha', weekStart.toISOString().slice(0, 10))
        .lte('fecha', fin.toISOString().slice(0, 10))
      setErrorSemana(error ?? null)
      setTurnosSemana(data ?? [])
      setLoadingSemana(false)
    }
    fetchSemana()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista, profesionalId])

  const profesionalActual = profesionales.find((p) => p.id === profesionalId)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <span className="inline-flex shrink-0 rounded-full border-2 border-border">
            <Avatar
              nombre={profesionalActual?.nombre}
              apellido={profesionalActual?.apellido}
              fotoUrl={profesionalActual?.foto_url}
              size={56}
              fontSize={18}
            />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-dark sm:text-2xl">
              {profesionalActual
                ? `${profesionalActual.nombre} ${profesionalActual.apellido}`
                : 'Mi agenda'}
            </h1>
            <p className="mt-0.5 text-sm text-dark/50">
              {profesionalActual
                ? (profesionalActual.especialidad?.nombre ?? 'Odontología')
                : 'Elegí una profesional'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center">
            <select
              value={profesionalId}
              onChange={(e) => seleccionarProfesional(e.target.value)}
              disabled={loadingProf}
              aria-label="Elegir profesional"
              className="min-h-11 cursor-pointer appearance-none rounded-[var(--radius-sm)] border-[1.5px] border-border bg-white py-2.5 pl-4 pr-9 text-sm font-medium text-dark hover:border-teal/50 focus:border-teal focus:outline-none focus:ring-[3px] focus:ring-teal/15"
            >
              {profesionales.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 text-dark/40" />
          </label>
          <Button onClick={() => setModalAgendarOpen(true)} disabled={!profesionalActual}>
            <CalendarPlus size={16} />
            Agendar turno
          </Button>
        </div>
      </div>

      <AgendarTurnoModal
        open={modalAgendarOpen}
        onClose={() => setModalAgendarOpen(false)}
        profesional={profesionalActual}
        onCreado={refetchHoy}
      />

      <div className="mb-5 inline-flex items-center gap-1 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-1">
        {VISTAS.map((v) => (
          <button
            key={v.key}
            onClick={() => setVista(v.key)}
            className={`relative cursor-pointer rounded-[var(--radius-sm)] px-5 py-2 text-sm font-medium ${
              vista === v.key ? 'text-cream' : 'text-dark/55 hover:text-dark'
            }`}
          >
            {vista === v.key && (
              <motion.span
                layoutId="agenda-vista"
                className="absolute inset-0 rounded-[var(--radius-sm)] bg-teal shadow-[var(--teal-shadow)]"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative">{v.label}</span>
          </button>
        ))}
      </div>

      <Card className="p-5 sm:p-6">
        {vista === 'hoy' ? (
          errorHoy ? (
            <ErrorState
              mensaje="No pudimos cargar tu agenda de hoy. Intentá de nuevo."
              onRetry={refetchHoy}
            />
          ) : (
            <AgendaHoy turnos={turnosHoy} loading={loadingHoy} />
          )
        ) : errorSemana ? (
          <ErrorState mensaje="No pudimos cargar la semana. Intentá de nuevo." />
        ) : loadingSemana ? (
          <Spinner label="Cargando semana..." />
        ) : (
          <VistaSemanal turnos={turnosSemana} weekStart={weekStart} />
        )}
      </Card>
    </div>
  )
}
