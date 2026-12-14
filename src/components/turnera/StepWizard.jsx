import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'

const PASOS = ['Especialidad', 'Profesional', 'Fecha', 'Horario', 'Datos', 'Confirmación']

const POP = { type: 'spring', stiffness: 400, damping: 25 }

export default function StepWizard({ step }) {
  return (
    <div className="mb-8 flex items-start justify-between" aria-label="Progreso de la reserva">
      {PASOS.map((label, i) => {
        const n = i + 1
        const active = n === step
        const done = n < step
        return (
          <div key={label} className="flex flex-1 items-center">
            <div className="flex w-9 shrink-0 flex-col items-center gap-2 sm:w-16">
              <motion.div
                aria-current={active ? 'step' : undefined}
                animate={
                  done || active
                    ? { boxShadow: 'var(--teal-shadow)' }
                    : { boxShadow: '0 0 0 0 rgba(0,0,0,0)' }
                }
                transition={{ duration: 0.2 }}
                className={`no-transition flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                  done
                    ? 'bg-teal text-cream'
                    : active
                      ? 'bg-teal text-cream ring-4 ring-teal-light'
                      : 'border border-border bg-white text-dark/35'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={done ? 'check' : 'num'}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={POP}
                    className="flex items-center justify-center"
                  >
                    {done ? <Check size={16} strokeWidth={3} /> : n}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
              <span
                className={`hidden text-center text-xs sm:block ${
                  active
                    ? 'font-semibold text-teal-dark'
                    : done
                      ? 'font-medium text-dark/60'
                      : 'font-medium text-dark/35'
                }`}
              >
                {label}
              </span>
            </div>

            {n < PASOS.length && (
              <div className="mx-1.5 mt-4 h-0.5 flex-1 self-start overflow-hidden rounded-full bg-border sm:mx-2">
                <motion.div
                  className="h-full rounded-full bg-teal"
                  initial={false}
                  animate={{ width: done ? '100%' : '0%' }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
