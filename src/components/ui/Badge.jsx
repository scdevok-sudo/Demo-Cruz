const ESTADOS = {
  pendiente: {
    label: 'Pendiente',
    bg: '#fff8e6',
    fg: '#b57a00',
    dot: '#f0a500',
    border: 'rgba(240,165,0,0.30)',
  },
  confirmado: {
    label: 'Confirmado',
    bg: '#e9f7f0',
    fg: '#1f7a52',
    dot: '#2e9e6b',
    border: 'rgba(46,158,107,0.30)',
  },
  cancelado: {
    label: 'Cancelado',
    bg: '#fdeeee',
    fg: '#b23a3a',
    dot: '#d94f4f',
    border: 'rgba(217,79,79,0.30)',
  },
  reprogramado: {
    label: 'Reprogramado',
    bg: '#f2f3f0',
    fg: '#5c6055',
    dot: '#8a8d82',
    border: 'rgba(53,56,47,0.18)',
  },
}

export default function Badge({ estado, children, className = '' }) {
  if (estado && ESTADOS[estado]) {
    const s = ESTADOS[estado]
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${className}`}
        style={{ backgroundColor: s.bg, color: s.fg, borderColor: s.border }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.dot }} />
        {s.label}
      </span>
    )
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border border-teal-mid bg-teal-light px-2.5 py-1 text-xs font-semibold text-teal-dark ${className}`}
    >
      {children}
    </span>
  )
}
