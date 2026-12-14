import { AnimatePresence, motion } from 'motion/react'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

const th = 'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-dark/40'
const td = 'px-4 py-3.5 align-middle'

export default function TurnosTable({ turnos, loading, onAsignar }) {
  if (loading) {
    return <p className="py-12 text-center text-sm text-dark/50">Cargando turnos...</p>
  }

  if (!turnos.length) {
    return <p className="py-12 text-center text-sm text-dark/50">No hay turnos para este filtro.</p>
  }

  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b-2 border-border text-left">
            <th className={th}>Hora</th>
            <th className={th}>Paciente</th>
            <th className={th}>Profesional</th>
            <th className={th}>Obra social</th>
            <th className={th}>Estado</th>
            <th className={`${th} text-right`}>Acción</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {turnos.map((t) => (
              <motion.tr
                key={t.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="border-b border-border last:border-0 hover:bg-[var(--bg-hover)]"
              >
                <td className={`${td} tabular font-semibold text-dark`}>{t.hora?.slice(0, 5)}</td>
                <td className={td}>
                  <div className="flex min-h-8 items-center gap-3">
                    <Avatar
                      nombre={t.paciente?.nombre}
                      apellido={t.paciente?.apellido}
                      size={32}
                      bg="var(--teal-light)"
                      color="var(--teal-dark)"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-dark">
                        {t.paciente?.nombre} {t.paciente?.apellido}
                      </p>
                      {t.paciente?.telefono && (
                        <p className="tabular truncate text-xs text-dark/45">
                          {t.paciente.telefono}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className={`${td} text-dark/70`}>
                  {t.profesional ? `${t.profesional.nombre} ${t.profesional.apellido}` : '—'}
                </td>
                <td className={`${td} text-dark/70`}>{t.paciente?.obra_social || '—'}</td>
                <td className={td}>
                  <Badge estado={t.estado} />
                </td>
                <td className={`${td} text-right`}>
                  {t.estado === 'pendiente' ? (
                    <Button size="sm" variant="secondary" onClick={() => onAsignar(t)}>
                      Asignar
                    </Button>
                  ) : (
                    <span className="text-dark/25">—</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  )
}
