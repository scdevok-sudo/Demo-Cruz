import { AlertCircle, RotateCw } from 'lucide-react'
import { motion } from 'motion/react'

const MENSAJE_GENERICO =
  'Hubo un problema cargando los datos. Intentá de nuevo o escribinos al consultorio.'

// Error visible para el paciente/usuario: nunca mostramos el detalle crudo de Supabase.
export default function ErrorState({ mensaje = MENSAJE_GENERICO, onRetry, className = '' }) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-cancel/30 bg-cancel/10 p-4 text-sm text-cancel ${className}`}
    >
      <AlertCircle size={18} className="shrink-0" />
      <span className="min-w-40 flex-1">{mensaje}</span>
      {onRetry && (
        <motion.button
          type="button"
          onClick={onRetry}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.1 }}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-cancel/40 px-3 text-sm font-semibold hover:bg-cancel/10"
        >
          <RotateCw size={14} />
          Reintentar
        </motion.button>
      )}
    </motion.div>
  )
}
