import { Check, Clock, CreditCard } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Avatar from '../ui/Avatar'

const DIAS_ABREV = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function resumenHorario(disponibilidad = []) {
  if (!disponibilidad.length) return null
  const dias = [...new Set(disponibilidad.map((d) => d.dia_semana))].sort()
  const diasTexto = dias.map((d) => DIAS_ABREV[d === 7 ? 0 : d]).join(', ')
  const { hora_inicio, hora_fin } = disponibilidad[0]
  return `${diasTexto} · ${hora_inicio.slice(0, 5)} a ${hora_fin.slice(0, 5)}`
}

export default function ProfCard({ profesional, turnosHoy = 0, selected, onSelect }) {
  const horario = resumenHorario(profesional.disponibilidad)

  return (
    <motion.button
      onClick={() => onSelect(profesional)}
      aria-pressed={!!selected}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className={`relative flex w-full cursor-pointer items-start gap-4 rounded-[14px] border-[1.5px] p-5 text-left ${
        selected
          ? 'border-teal bg-teal-light shadow-[var(--teal-shadow)]'
          : 'border-border bg-white shadow-[var(--shadow-sm)] hover:border-teal/60 hover:shadow-[var(--shadow-md)]'
      }`}
    >
      <span
        className={`inline-flex shrink-0 rounded-full border-2 ${
          selected ? 'border-teal' : 'border-border'
        }`}
      >
        <Avatar
          nombre={profesional.nombre}
          apellido={profesional.apellido}
          fotoUrl={profesional.foto_url}
          size={60}
          fontSize={20}
        />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold tracking-tight text-dark">
              {profesional.nombre} {profesional.apellido}
            </p>
            <p className="text-sm text-dark/55">
              {profesional.especialidad?.nombre ?? 'Odontología'}
            </p>
          </div>
          {profesional.atiende_obra_social ? (
            <span className="shrink-0 rounded-full border border-teal-mid bg-teal-light px-2 py-0.5 text-[10px] font-semibold text-teal-dark">
              Obra social
            </span>
          ) : (
            <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600">
              Particular
            </span>
          )}
        </div>

        <div className="mt-2.5 space-y-1.5 text-xs text-dark/55">
          {horario && (
            <p className="flex items-center gap-1.5">
              <Clock size={13} className="shrink-0 text-dark/35" />
              <span className="truncate">{horario}</span>
            </p>
          )}
          {profesional.precio_consulta != null && (
            <p className="flex items-center gap-1.5">
              <CreditCard size={13} className="shrink-0 text-dark/35" />
              <span className="font-semibold text-dark">
                ${profesional.precio_consulta.toLocaleString('es-AR')}
              </span>
              <span>la consulta</span>
            </p>
          )}
          <p className="text-dark/40">
            {turnosHoy} turno{turnosHoy === 1 ? '' : 's'} hoy
          </p>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="absolute right-4 bottom-4 flex h-6 w-6 items-center justify-center rounded-full bg-teal text-cream"
          >
            <Check size={14} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
