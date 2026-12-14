import { CalendarDays } from 'lucide-react'
import { motion } from 'motion/react'
import Badge from '../ui/Badge'

const SEPARADOR = {
  confirmado: 'bg-confirm',
  pendiente: 'bg-pending',
  cancelado: 'bg-cancel',
  reprogramado: 'bg-dark/30',
}

export default function AgendaHoy({ turnos, loading }) {
  if (loading) {
    return <p className="py-12 text-center text-sm text-dark/50">Cargando agenda...</p>
  }

  if (!turnos.length) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--bg-subtle)]">
          <CalendarDays size={30} strokeWidth={1.5} className="text-dark/25" />
        </div>
        <p className="text-lg font-medium text-dark/55">No tenés turnos para hoy.</p>
        <p className="mt-1 text-sm text-dark/40">
          Cuando lleguen, aparecerán acá automáticamente.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2.5">
      {turnos.map((t, i) => (
        <motion.div
          key={t.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.03, ease: 'easeOut' }}
          className={`flex items-center gap-4 rounded-[var(--radius-md)] border border-border bg-white px-5 py-4 shadow-[var(--shadow-sm)] hover:border-teal/40 hover:shadow-[var(--shadow-md)] ${
            t.estado === 'cancelado' ? 'opacity-60' : ''
          }`}
        >
          <p className="tabular w-16 shrink-0 text-lg font-bold text-dark">{t.hora?.slice(0, 5)}</p>

          <span
            aria-hidden
            className={`h-10 w-0.5 shrink-0 rounded-full ${
              SEPARADOR[t.estado] ?? SEPARADOR.pendiente
            }`}
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-medium text-dark">
                {t.paciente?.nombre} {t.paciente?.apellido}
              </p>
              {t.paciente?.obra_social && <Badge>{t.paciente.obra_social}</Badge>}
            </div>
            {t.motivo && <p className="mt-0.5 truncate text-sm text-dark/45">{t.motivo}</p>}
          </div>

          <Badge estado={t.estado} className="shrink-0" />
        </motion.div>
      ))}
    </div>
  )
}
