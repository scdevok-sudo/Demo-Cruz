import { motion } from 'motion/react'

const variants = {
  primary:
    'bg-teal text-cream shadow-[var(--shadow-sm)] hover:bg-teal-dark hover:shadow-[var(--teal-shadow)] disabled:bg-teal/40 disabled:shadow-none disabled:cursor-not-allowed',
  secondary:
    'bg-white text-teal border border-teal/40 shadow-[var(--shadow-sm)] hover:border-teal hover:bg-teal-light hover:shadow-[var(--shadow-md)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed',
  ghost:
    'bg-transparent text-dark hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed',
  danger:
    'bg-cancel text-cream shadow-[var(--shadow-sm)] hover:opacity-90 hover:shadow-[var(--shadow-md)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed',
}

const sizes = {
  sm: 'min-h-9 px-3 py-1.5 text-sm',
  md: 'min-h-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 px-6 py-3 text-base',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const interactivo = !disabled

  return (
    <motion.button
      disabled={disabled}
      whileHover={interactivo ? { scale: 1.015 } : undefined}
      whileTap={interactivo ? { scale: 0.98 } : undefined}
      transition={{ duration: 0.1, ease: 'easeOut' }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
