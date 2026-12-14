import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

export default function Modal({ open, onClose, title, children, className = '' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute inset-0 bg-dark/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[var(--radius-xl)] bg-white shadow-[var(--shadow-lg)] ${className}`}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white/95 px-6 py-4 backdrop-blur">
              <h2 className="text-lg font-semibold tracking-tight text-dark">{title}</h2>
              <button
                onClick={onClose}
                aria-label="Cerrar"
                className="cursor-pointer rounded-full p-1.5 text-dark/40 hover:bg-[var(--bg-subtle)] hover:text-dark"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 pt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
