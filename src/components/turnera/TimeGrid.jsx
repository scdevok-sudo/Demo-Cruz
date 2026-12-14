const MANANA_LIMITE = '12:00'

const Grupo = ({ titulo, items, selected, onSelect }) =>
  items.length ? (
    <div>
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-dark/40">
        {titulo}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => onSelect(slot)}
            aria-pressed={selected === slot}
            className={`tabular min-h-11 cursor-pointer rounded-[var(--radius-sm)] px-4 py-2 text-sm font-medium ${
              selected === slot
                ? 'border border-teal bg-teal text-cream shadow-[var(--teal-shadow)]'
                : 'border border-border bg-white text-dark hover:border-teal hover:bg-teal-light hover:text-teal-dark'
            }`}
          >
            {slot}
          </button>
        ))}
      </div>
    </div>
  ) : null

export default function TimeGrid({ slots, selected, onSelect, loading }) {
  if (loading) {
    return <p className="py-10 text-center text-sm text-dark/50">Buscando horarios disponibles...</p>
  }

  if (!slots.length) {
    return (
      <p className="py-10 text-center text-sm text-dark/50">
        No hay horarios disponibles para esta fecha. Probá con otro día.
      </p>
    )
  }

  const manana = slots.filter((s) => s < MANANA_LIMITE)
  const tarde = slots.filter((s) => s >= MANANA_LIMITE)

  return (
    <div className="space-y-6">
      <Grupo titulo="Mañana" items={manana} selected={selected} onSelect={onSelect} />
      <Grupo titulo="Tarde" items={tarde} selected={selected} onSelect={onSelect} />
    </div>
  )
}
