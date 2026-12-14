const ESTADO_COLOR = {
  pendiente: 'border-l-pending bg-pending/10 text-[#8a6200]',
  confirmado: 'border-l-confirm bg-confirm/10 text-[#1f7a52]',
  cancelado: 'border-l-cancel bg-cancel/10 text-[#b23a3a] opacity-60',
  reprogramado: 'border-l-dark/30 bg-dark/[0.06] text-dark/60',
}

function formatFecha(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function esHoy(date) {
  return date.toDateString() === new Date().toDateString()
}

export default function VistaSemanal({ turnos, weekStart }) {
  const dias = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })

  const turnosPorDia = (dia) => {
    const fechaStr = formatFecha(dia)
    return turnos
      .filter((t) => t.fecha === fechaStr)
      .sort((a, b) => a.hora.localeCompare(b.hora))
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
      {dias.map((dia) => {
        const delDia = turnosPorDia(dia)
        const hoy = esHoy(dia)
        return (
          <div
            key={dia.toISOString()}
            className={`overflow-hidden rounded-[var(--radius-md)] border ${
              hoy ? 'border-teal/40 bg-teal-light/30' : 'border-border bg-[var(--bg-subtle)]/60'
            }`}
          >
            <p
              className={`border-b px-2 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider ${
                hoy ? 'border-teal/20 text-teal-dark' : 'border-border text-dark/45'
              }`}
            >
              {dia.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric' })}
            </p>
            <div className="space-y-1.5 p-2">
              {delDia.length === 0 && (
                <p className="py-5 text-center text-xs text-dark/25">Sin turnos</p>
              )}
              {delDia.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-[var(--radius-sm)] border-l-[3px] bg-white px-2.5 py-2 text-xs shadow-[var(--shadow-sm)] ${
                    ESTADO_COLOR[t.estado] ?? ESTADO_COLOR.pendiente
                  }`}
                >
                  <p className="tabular font-bold">{t.hora?.slice(0, 5)}</p>
                  <p className="truncate font-medium text-dark">
                    {t.paciente?.nombre} {t.paciente?.apellido}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
