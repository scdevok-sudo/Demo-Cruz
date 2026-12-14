import { motion } from 'motion/react'
import CountUp from '../ui/CountUp'

const accents = {
  teal: 'bg-teal-light text-teal-dark',
  pending: 'bg-pending/12 text-[#b57a00]',
  cancel: 'bg-cancel/12 text-cancel',
  sand: 'bg-sand/25 text-[#7a6a55]',
}

export default function KPICard({ label, value, icon: Icon, accent = 'teal', hint }) {
  return (
    <motion.div
      whileHover={{ y: -1 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className="rounded-[var(--radius-lg)] border border-border bg-[var(--bg-card)] px-5 py-5 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] sm:px-6"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-dark/40">{label}</p>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accents[accent]}`}
          >
            <Icon size={18} />
          </div>
        )}
      </div>
      <p className="mt-2.5 text-3xl font-bold tracking-tight text-dark">
        <CountUp value={value} />
      </p>
      {hint && <p className="mt-1 text-xs text-dark/40">{hint}</p>}
    </motion.div>
  )
}
