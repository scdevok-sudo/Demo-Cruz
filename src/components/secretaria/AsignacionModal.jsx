import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'

const MAX_REFERENCIAL = 8

export default function AsignacionModal({ turno, profesionales, cargaPorProfesional, onAsignar, onClose }) {
  const [asignando, setAsignando] = useState(null)

  const recomendadaId = useMemo(() => {
    if (!profesionales.length) return null
    return [...profesionales].sort(
      (a, b) => (cargaPorProfesional[a.id] ?? 0) - (cargaPorProfesional[b.id] ?? 0),
    )[0].id
  }, [profesionales, cargaPorProfesional])

  const handleAsignar = async (profesional) => {
    setAsignando(profesional.id)
    try {
      await onAsignar(turno, profesional)
    } finally {
      setAsignando(null)
    }
  }

  return (
    <Modal open={!!turno} onClose={onClose} title="Asignar profesional">
      {turno && (
        <>
          <div className="mb-5 rounded-[var(--radius-md)] border border-border bg-[var(--bg-subtle)] p-4 text-sm">
            <p className="font-semibold text-dark">
              {turno.paciente?.nombre} {turno.paciente?.apellido}
              <span className="tabular ml-2 font-medium text-dark/50">
                {turno.hora?.slice(0, 5)} hs
              </span>
            </p>
            <p className="mt-0.5 text-dark/55">{turno.motivo || 'Sin motivo especificado'}</p>
          </div>

          <div className="space-y-3">
            {profesionales.map((p) => {
              const carga = cargaPorProfesional[p.id] ?? 0
              const pct = Math.min(100, Math.round((carga / MAX_REFERENCIAL) * 100))
              const esRecomendada = p.id === recomendadaId

              return (
                <div
                  key={p.id}
                  className={`rounded-[14px] border-[1.5px] p-4 ${
                    esRecomendada
                      ? 'border-teal bg-teal-light shadow-[var(--teal-shadow)]'
                      : 'border-border bg-white shadow-[var(--shadow-sm)] hover:border-teal/50 hover:shadow-[var(--shadow-md)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex shrink-0 rounded-full border-2 ${
                        esRecomendada ? 'border-teal' : 'border-border'
                      }`}
                    >
                      <Avatar
                        nombre={p.nombre}
                        apellido={p.apellido}
                        fotoUrl={p.foto_url}
                        size={40}
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-dark">
                          {p.nombre} {p.apellido}
                        </p>
                        {esRecomendada && (
                          <span className="shrink-0 rounded-full bg-teal px-2 py-0.5 text-[10px] font-semibold text-cream">
                            Recomendada
                          </span>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                        <motion.div
                          className="h-full rounded-full bg-teal"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-dark/45">
                        {carga} turno{carga === 1 ? '' : 's'} hoy
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant={esRecomendada ? 'primary' : 'secondary'}
                      onClick={() => handleAsignar(p)}
                      disabled={asignando === p.id}
                    >
                      {asignando === p.id ? 'Asignando...' : 'Asignar'}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </Modal>
  )
}
