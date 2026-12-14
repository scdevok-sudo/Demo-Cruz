import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Wallet,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import ErrorState from '../components/ui/ErrorState'
import StepWizard from '../components/turnera/StepWizard'
import EspecialidadGrid from '../components/turnera/EspecialidadGrid'
import ProfCard from '../components/turnera/ProfCard'
import Calendar from '../components/turnera/Calendar'
import TimeGrid from '../components/turnera/TimeGrid'
import PacienteForm from '../components/turnera/PacienteForm'
import { useEspecialidades } from '../hooks/useEspecialidades'
import { useProfesionales } from '../hooks/useProfesionales'
import { useSlotsDisponibles } from '../hooks/useDisponibilidad'
import { useTurnos, crearTurno } from '../hooks/useTurnos'
import { getProximosTurnosDisponibles } from '../lib/slots'
import { esPacienteValido } from '../lib/validaciones'
import { buildWaLink } from '../lib/whatsapp'

const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const fechaToStr = (fecha) => {
  if (!fecha) return null
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

const formatFecha = (fecha) =>
  fecha.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })

const emptyPaciente = {
  nombre: '',
  apellido: '',
  dni: '',
  telefono: '',
  email: '',
  obraSocial: '',
  motivo: '',
  derivadoPor: '',
}

const TITULOS = {
  1: 'Elegí una especialidad',
  2: 'Elegí una profesional',
  3: 'Elegí una fecha',
  4: 'Elegí un horario',
  5: 'Tus datos',
}

export default function TurneraPage() {
  const [step, setStep] = useState(1)
  const [especialidad, setEspecialidad] = useState(null)
  const [profesional, setProfesional] = useState(null)
  const [fecha, setFecha] = useState(null)
  const [hora, setHora] = useState(null)
  const [paciente, setPaciente] = useState(emptyPaciente)
  const [submitting, setSubmitting] = useState(false)
  const [turnoCreado, setTurnoCreado] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)
  const [proximosTurnos, setProximosTurnos] = useState([])
  const [loadingProximos, setLoadingProximos] = useState(false)

  const {
    especialidades,
    loading: loadingEsp,
    error: errorEsp,
    refetch: refetchEsp,
  } = useEspecialidades()
  const {
    profesionales,
    loading: loadingProf,
    error: errorProf,
    refetch: refetchProf,
  } = useProfesionales({ especialidadId: especialidad?.id })
  const { turnos: turnosHoy } = useTurnos({ fecha: todayStr() })
  const {
    slots,
    loading: loadingSlots,
    error: errorSlots,
    refetch: refetchSlots,
  } = useSlotsDisponibles(profesional?.id, fecha)

  useEffect(() => {
    if (!profesional?.id) {
      setProximosTurnos([])
      return
    }
    let cancelado = false
    setLoadingProximos(true)
    getProximosTurnosDisponibles(profesional.id, 3)
      .then((r) => !cancelado && setProximosTurnos(r))
      .catch(() => !cancelado && setProximosTurnos([]))
      .finally(() => !cancelado && setLoadingProximos(false))
    return () => {
      cancelado = true
    }
  }, [profesional?.id])

  const cargaPorProfesional = useMemo(() => {
    const map = {}
    for (const t of turnosHoy) {
      if (!t.profesional_id) continue
      map[t.profesional_id] = (map[t.profesional_id] ?? 0) + 1
    }
    return map
  }, [turnosHoy])

  const puedeAvanzar = {
    1: !!especialidad,
    2: !!profesional,
    3: !!fecha,
    4: !!hora,
    5: esPacienteValido(paciente),
  }[step]

  const irSiguiente = async () => {
    if (step < 5) {
      setStep(step + 1)
      return
    }
    setSubmitting(true)
    setErrorMsg(null)
    try {
      const turno = await crearTurno({
        paciente,
        fecha: fechaToStr(fecha),
        hora: `${hora}:00`,
        especialidadId: profesional.especialidad_id,
        profesionalId: profesional.id,
        motivo: paciente.motivo,
        derivadoPor: paciente.derivadoPor,
      })
      setTurnoCreado(turno)
      setStep(6)
    } catch {
      setErrorMsg(
        'No pudimos guardar tu turno. Revisá tu conexión e intentá de nuevo, o escribinos al consultorio.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const irAtras = () => setStep((s) => Math.max(1, s - 1))

  const elegirEspecialidad = (esp) => {
    setEspecialidad(esp)
    setProfesional(null)
    setFecha(null)
    setHora(null)
  }

  const elegirProximoTurno = ({ fecha: f, hora: h }) => {
    setFecha(f)
    setHora(h)
    setStep(5)
  }

  const reiniciar = () => {
    setStep(1)
    setEspecialidad(null)
    setProfesional(null)
    setFecha(null)
    setHora(null)
    setPaciente(emptyPaciente)
    setTurnoCreado(null)
    setErrorMsg(null)
  }

  // Fallback manual mientras el bot de WhatsApp no esté conectado.
  // En producción (con el bot activo) el paciente recibe el mensaje automático.
  const waLink =
    import.meta.env.VITE_APP_ENV !== 'production' && turnoCreado
      ? buildWaLink(`Hola! Hice una reserva en la turnera online. Código: ${turnoCreado.token}`)
      : null

  const resumen = turnoCreado
    ? [
        ['Especialidad', especialidad?.nombre],
        ['Profesional', `${profesional.nombre} ${profesional.apellido}`],
        [
          'Fecha',
          fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }),
        ],
        ['Horario', `${hora} hs`],
        ['Paciente', `${paciente.nombre} ${paciente.apellido}`],
      ]
    : []

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-dark sm:text-3xl">Reservá tu turno</h1>
        <p className="mt-1.5 text-dark/55">Cruz del Sur · Consultorios Médicos</p>
      </div>

      <StepWizard step={step} />

      <Card className="p-5 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {step < 6 && (
              <h2 className="mb-5 text-lg font-semibold tracking-tight text-dark">
                {TITULOS[step]}
              </h2>
            )}

            {step === 1 &&
              (loadingEsp ? (
                <Spinner label="Cargando especialidades..." />
              ) : errorEsp ? (
                <ErrorState
                  mensaje="No pudimos cargar las especialidades. Intentá de nuevo o escribinos al consultorio."
                  onRetry={refetchEsp}
                />
              ) : (
                <EspecialidadGrid
                  especialidades={especialidades}
                  selected={especialidad}
                  onSelect={elegirEspecialidad}
                />
              ))}

            {step === 2 &&
              (loadingProf ? (
                <Spinner label="Cargando profesionales..." />
              ) : errorProf ? (
                <ErrorState
                  mensaje="No pudimos cargar las profesionales. Intentá de nuevo o escribinos al consultorio."
                  onRetry={refetchProf}
                />
              ) : profesionales.length === 0 ? (
                <p className="py-10 text-center text-sm text-dark/50">
                  No hay profesionales disponibles para esta especialidad.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {profesionales.map((p) => (
                    <ProfCard
                      key={p.id}
                      profesional={p}
                      turnosHoy={cargaPorProfesional[p.id] ?? 0}
                      selected={profesional?.id === p.id}
                      onSelect={setProfesional}
                    />
                  ))}
                </div>
              ))}

            {step === 3 && (
              <div>
                {loadingProximos && <Spinner label="Buscando los turnos más próximos..." />}

                {!loadingProximos && proximosTurnos.length > 0 && (
                  <div className="mb-6">
                    <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-dark/40">
                      Próximos turnos disponibles
                      <ArrowRight size={12} />
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {proximosTurnos.map(({ fecha: f, hora: h }) => (
                        <button
                          key={`${fechaToStr(f)}-${h}`}
                          type="button"
                          onClick={() => elegirProximoTurno({ fecha: f, hora: h })}
                          className="min-h-11 cursor-pointer rounded-[var(--radius-sm)] border border-border bg-white px-4 text-sm font-medium shadow-[var(--shadow-sm)] hover:border-teal hover:bg-teal-light hover:text-teal-dark hover:shadow-[var(--shadow-md)]"
                        >
                          {formatFecha(f)} · <span className="tabular">{h}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!loadingProximos && proximosTurnos.length === 0 && (
                  <p className="mb-6 text-sm text-dark/50">
                    No hay turnos disponibles en los próximos 30 días. Comunicate al WhatsApp del
                    consultorio.
                  </p>
                )}

                <Calendar selected={fecha} onSelect={setFecha} profesionalId={profesional?.id} />
              </div>
            )}

            {step === 4 &&
              (errorSlots ? (
                <ErrorState
                  mensaje="No pudimos cargar los horarios de este día. Intentá de nuevo."
                  onRetry={refetchSlots}
                />
              ) : (
                <TimeGrid slots={slots} selected={hora} onSelect={setHora} loading={loadingSlots} />
              ))}

            {step === 5 && (
              <div>
                <PacienteForm data={paciente} onChange={setPaciente} />

                {profesional?.precio_consulta != null && (
                  <div className="mt-6 flex items-center gap-3.5 rounded-[var(--radius-md)] border border-pending/30 bg-pending/10 p-4">
                    <Wallet className="shrink-0 text-pending" size={22} />
                    <div>
                      <p className="text-sm font-medium text-dark/70">Valor de la consulta</p>
                      <p className="tabular text-2xl font-bold text-dark">
                        ${profesional.precio_consulta.toLocaleString('es-AR')} ARS
                      </p>
                      {!profesional.atiende_obra_social && (
                        <p className="mt-1 text-xs text-dark/50">
                          Atención particular · Consultar reintegro con su obra social
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 6 && turnoCreado && (
              <div className="py-6 text-center">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                  className="mb-5 flex justify-center"
                >
                  <CheckCircle2 size={64} strokeWidth={1.5} className="text-confirm" />
                </motion.div>

                <h2 className="text-xl font-bold tracking-tight text-dark">¡Turno reservado!</h2>
                <p className="mt-1.5 text-dark/55">Te esperamos en el consultorio.</p>

                <div className="mx-auto mt-7 max-w-sm rounded-[var(--radius-md)] border border-border bg-[var(--bg-subtle)] px-4 text-left text-sm">
                  {resumen.map(([label, value], i) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: 0.2 + i * 0.05, ease: 'easeOut' }}
                      className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                    >
                      <span className="shrink-0 text-dark/45">{label}</span>
                      <span className="text-right font-semibold text-dark">{value}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.45, ease: 'easeOut' }}
                  className="mx-auto mt-4 max-w-sm"
                >
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-dark/40">
                    Código de turno
                  </p>
                  <p className="rounded-[var(--radius-md)] border border-dashed border-border bg-[var(--bg-subtle)] px-4 py-3 font-mono text-base font-semibold tracking-[0.05em] text-dark">
                    {turnoCreado.token}
                  </p>
                </motion.div>

                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-teal underline underline-offset-4 hover:text-teal-dark"
                  >
                    <MessageCircle size={16} />
                    Escribir al consultorio por WhatsApp
                  </a>
                )}

                <div>
                  <Button className="mt-6" onClick={reiniciar}>
                    Reservar otro turno
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {errorMsg && <ErrorState className="mt-4" mensaje={errorMsg} />}

        {step < 6 && (
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
            <Button variant="ghost" onClick={irAtras} disabled={step === 1}>
              <ChevronLeft size={16} /> Atrás
            </Button>
            <Button onClick={irSiguiente} disabled={!puedeAvanzar || submitting}>
              {step === 5 ? (submitting ? 'Guardando...' : 'Confirmar turno') : 'Siguiente'}
              {step < 5 && <ChevronRight size={16} />}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
