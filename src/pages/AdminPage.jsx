import { CalendarDays, CircleCheck, CircleX, CalendarPlus, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import Card from '../components/ui/Card'
import Avatar from '../components/ui/Avatar'
import CountUp from '../components/ui/CountUp'
import KPICard from '../components/secretaria/KPICard'
import ExcepcionesTable from '../components/admin/ExcepcionesTable'
import { useAdminData } from '../hooks/useAdminData'
import { useExcepciones } from '../hooks/useExcepciones'
import { useProfesionales } from '../hooks/useProfesionales'

function saludo() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

function fechaHoyTexto() {
  const hoy = new Date()
  const dia = DIAS[hoy.getDay()]
  const fecha = hoy.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })
  return `${dia}, ${fecha}`
}

// Tarjeta de resumen dentro del header oscuro.
function TileHeader({ label, children, tono = 'neutro' }) {
  const tonos = {
    neutro: 'bg-white/[0.06] text-white',
    confirm: 'bg-confirm/15 text-confirm',
    pending: 'bg-amber-400/15 text-amber-300',
    teal: 'bg-teal/25 text-teal-light',
  }
  return (
    <div
      className={`min-w-[104px] rounded-[var(--radius-md)] border border-white/[0.12] px-5 py-3 text-center hover:border-white/20 hover:bg-white/[0.08] ${tonos[tono]}`}
    >
      <p className="tabular text-2xl font-bold">{children}</p>
      <p className="mt-0.5 text-xs font-medium text-white/45">{label}</p>
    </div>
  )
}

const BORDES_ESTADO = {
  confirmado: 'border-l-confirm bg-confirm/[0.07]',
  pendiente: 'border-l-pending bg-pending/[0.09]',
  cancelado: 'border-l-cancel bg-cancel/[0.07] opacity-60',
  reprogramado: 'border-l-dark/40 bg-dark/[0.05]',
}

const CHIP_ESTADO = {
  confirmado: 'bg-confirm/15 text-[#1f7a52]',
  pendiente: 'bg-pending/20 text-[#b57a00]',
  cancelado: 'bg-cancel/15 text-[#b23a3a]',
  reprogramado: 'bg-dark/10 text-dark/60',
}

export default function AdminPage() {
  const { loading, turnosHoy, totalHoy, confirmadosHoy, sinAsignar, proximoTurno, kpisSemana } =
    useAdminData()
  const { excepciones, loading: loadingExcepciones, refetch } = useExcepciones()
  const { profesionales } = useProfesionales()

  const profesionalesHoy = profesionales
    .map((prof) => ({
      ...prof,
      turnos: turnosHoy.filter((t) => t.profesional_id === prof.id),
    }))
    .filter((prof) => prof.turnos.length > 0)

  const turnosSinAsignar = turnosHoy.filter((t) => !t.profesional_id)
  const columnas = profesionalesHoy.length + (turnosSinAsignar.length > 0 ? 1 : 0)

  const kpis = [
    { label: 'Turnos esta semana', value: kpisSemana.turnosSemana, icon: CalendarDays, accent: 'teal' },
    { label: 'Confirmados', value: kpisSemana.confirmadosSemana, icon: CircleCheck, accent: 'teal' },
    { label: 'Cancelados', value: kpisSemana.canceladosSemana, icon: CircleX, accent: 'cancel' },
    { label: 'Próxima semana', value: kpisSemana.turnosProximaSemana, icon: CalendarPlus, accent: 'sand' },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-6">
        {/* SECCIÓN 1 — Header con resumen del día */}
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-dark p-6 shadow-[var(--shadow-lg)] sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(760px circle at 88% -20%, rgba(77,142,162,0.38), transparent 62%), radial-gradient(520px circle at 4% 116%, rgba(200,180,154,0.16), transparent 60%)',
            }}
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-white/40">
                Panel de administración · Cruz del Sur
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {saludo()} 👋
              </h1>
              <p className="mt-1.5 text-sm text-white/45">{fechaHoyTexto()}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <TileHeader label="Turnos hoy">
                <CountUp value={totalHoy} />
              </TileHeader>
              <TileHeader label="Confirmados" tono="confirm">
                <CountUp value={confirmadosHoy} />
              </TileHeader>
              <TileHeader label="Sin asignar" tono="pending">
                <CountUp value={sinAsignar} />
              </TileHeader>
              {proximoTurno && (
                <TileHeader label="Próximo turno" tono="teal">
                  {proximoTurno.hora.slice(0, 5)}
                </TileHeader>
              )}
            </div>
          </div>
        </div>

        {/* SECCIÓN 2 — Agenda de hoy por profesional */}
        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold tracking-tight text-dark">Agenda de hoy</h2>
          {loading ? (
            <p className="py-12 text-center text-sm text-dark/50">Cargando agenda...</p>
          ) : columnas === 0 ? (
            <p className="py-12 text-center text-sm text-dark/50">
              No hay turnos cargados para hoy.
            </p>
          ) : (
            <div
              className="-mx-1 grid gap-4 overflow-x-auto px-1 pb-1"
              style={{ gridTemplateColumns: `repeat(${Math.min(columnas, 4)}, minmax(220px, 1fr))` }}
            >
              {profesionalesHoy.map((prof) => (
                <div
                  key={prof.id}
                  className="overflow-hidden rounded-[var(--radius-lg)] border border-border shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-center gap-2.5 border-b border-border bg-[var(--bg-subtle)] px-4 py-3">
                    <Avatar
                      nombre={prof.nombre}
                      apellido={prof.apellido}
                      fotoUrl={prof.foto_url}
                      size={34}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-dark">Dra. {prof.apellido}</p>
                      <p className="text-xs text-dark/45">
                        {prof.turnos.length} turno{prof.turnos.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 p-3">
                    {prof.turnos.map((t) => (
                      <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className={`rounded-[var(--radius-sm)] border-l-[3px] px-3 py-2.5 text-sm ${
                          BORDES_ESTADO[t.estado] ?? BORDES_ESTADO.pendiente
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="tabular font-bold text-dark">{t.hora.slice(0, 5)}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              CHIP_ESTADO[t.estado] ?? CHIP_ESTADO.pendiente
                            }`}
                          >
                            {t.estado}
                          </span>
                        </div>
                        <p className="mt-1 font-medium text-dark">
                          {t.paciente?.nombre} {t.paciente?.apellido}
                        </p>
                        {t.motivo && <p className="mt-0.5 text-xs text-dark/45">{t.motivo}</p>}
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}

              {turnosSinAsignar.length > 0 && (
                <div className="overflow-hidden rounded-[var(--radius-lg)] border-2 border-dashed border-pending/60">
                  <div className="border-b border-pending/30 bg-pending/10 px-4 py-3">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#b57a00]">
                      <TriangleAlert size={14} /> Sin asignar
                    </p>
                    <p className="mt-0.5 text-xs text-[#b57a00]/70">
                      {turnosSinAsignar.length} requieren atención
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 p-3">
                    {turnosSinAsignar.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-[var(--radius-sm)] border-l-[3px] border-l-pending bg-pending/[0.09] px-3 py-2.5 text-sm"
                      >
                        <span className="tabular font-bold text-dark">{t.hora.slice(0, 5)}</span>
                        <p className="mt-1 font-medium text-dark">
                          {t.paciente?.nombre} {t.paciente?.apellido}
                        </p>
                        <p className="text-xs text-dark/45">{t.especialidad?.nombre}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* SECCIÓN 3 — KPIs de la semana */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kpis.map((k) => (
            <KPICard key={k.label} {...k} />
          ))}
        </div>

        {/* SECCIÓN 4 — Excepciones de disponibilidad */}
        <Card className="p-5 sm:p-6">
          <ExcepcionesTable
            excepciones={excepciones}
            loading={loadingExcepciones}
            profesionales={profesionales}
            refetch={refetch}
          />
        </Card>
      </div>
    </div>
  )
}
