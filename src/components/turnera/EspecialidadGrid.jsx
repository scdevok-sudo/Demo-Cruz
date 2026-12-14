import { Check, Stethoscope } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

export default function EspecialidadGrid({ especialidades, selected, onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {especialidades.map((esp) => {
        const isSelected = selected?.id === esp.id
        return (
          <motion.button
            key={esp.id}
            onClick={() => onSelect(esp)}
            aria-pressed={isSelected}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
            className={`relative flex cursor-pointer items-center gap-4 rounded-[14px] border-[1.5px] p-5 text-left ${
              isSelected
                ? 'shadow-[var(--teal-shadow)]'
                : 'border-border bg-white shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]'
            }`}
            style={
              isSelected
                ? { borderColor: esp.color, backgroundColor: `${esp.color}14` }
                : undefined
            }
          >
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${esp.color}1f`, color: esp.color }}
            >
              <Stethoscope size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold tracking-tight text-dark">{esp.nombre}</p>
              <p className="mt-0.5 text-sm text-dark/50">Turnos de {esp.duracion_turno} min</p>
            </div>
            <AnimatePresence>
              {isSelected && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: esp.color }}
                >
                  <Check size={14} strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
}
