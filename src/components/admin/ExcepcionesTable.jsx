import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Button from '../ui/Button'
import ExcepcionModal from './ExcepcionModal'
import { eliminarExcepcion } from '../../hooks/useExcepciones'

const TIPOS = {
  feriado: {
    label: 'Feriado',
    className: 'border-cancel/30 bg-cancel/10 text-[#b23a3a]',
    dot: 'bg-cancel',
  },
  cerrado: {
    label: 'Cerrado',
    className: 'border-dark/15 bg-dark/[0.06] text-dark/70',
    dot: 'bg-dark/40',
  },
  horario_reducido: {
    label: 'Horario reducido',
    className: 'border-pending/30 bg-pending/10 text-[#b57a00]',
    dot: 'bg-pending',
  },
}

const th = 'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-dark/40'
const td = 'px-4 py-3.5 align-middle'

const formatFecha = (fechaStr) => {
  const [y, m, d] = fechaStr.split('-').map(Number)
  const fecha = new Date(y, m - 1, d)
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  return `${dias[fecha.getDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

function EliminarButton({ onConfirm }) {
  const [confirmando, setConfirmando] = useState(false)

  const handleClick = () => {
    if (!confirmando) {
      setConfirmando(true)
      setTimeout(() => setConfirmando(false), 3000)
      return
    }
    setConfirmando(false)
    onConfirm()
  }

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.1 }}
      className={`cursor-pointer rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-semibold ${
        confirmando
          ? 'border-cancel bg-cancel text-cream shadow-[var(--shadow-sm)]'
          : 'border-transparent text-cancel hover:border-cancel/30 hover:bg-cancel/10'
      }`}
    >
      {confirmando ? '¿Confirmar?' : 'Eliminar'}
    </motion.button>
  )
}

export default function ExcepcionesTable({ excepciones, loading, profesionales, refetch }) {
  const [modalOpen, setModalOpen] = useState(false)

  const handleEliminar = async (id) => {
    await eliminarExcepcion(id)
    await refetch()
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-dark">
          Días especiales y excepciones
        </h2>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          Agregar excepción
        </Button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-dark/50">Cargando excepciones...</p>
      ) : !excepciones.length ? (
        <p className="py-12 text-center text-sm text-dark/50">No hay excepciones cargadas.</p>
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b-2 border-border text-left">
                <th className={th}>Fecha</th>
                <th className={th}>Tipo</th>
                <th className={th}>Profesional</th>
                <th className={th}>Horario</th>
                <th className={th}>Motivo</th>
                <th className={`${th} text-right`}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {excepciones.map((e) => {
                  const tipo = TIPOS[e.tipo] ?? {
                    label: e.tipo,
                    className: 'border-border bg-[var(--bg-subtle)] text-dark/70',
                    dot: 'bg-dark/30',
                  }
                  return (
                    <motion.tr
                      key={e.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="border-b border-border last:border-0 hover:bg-[var(--bg-hover)]"
                    >
                      <td className={`${td} tabular font-semibold text-dark`}>
                        {formatFecha(e.fecha)}
                      </td>
                      <td className={td}>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tipo.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${tipo.dot}`} />
                          {tipo.label}
                        </span>
                      </td>
                      <td className={`${td} text-dark/70`}>
                        {e.profesional
                          ? `${e.profesional.nombre} ${e.profesional.apellido}`
                          : 'Todo el consultorio'}
                      </td>
                      <td className={`${td} tabular text-dark/70`}>
                        {e.tipo === 'horario_reducido' && e.hora_inicio && e.hora_fin
                          ? `${e.hora_inicio.slice(0, 5)} – ${e.hora_fin.slice(0, 5)}`
                          : '—'}
                      </td>
                      <td className={`${td} text-dark/70`}>{e.motivo || '—'}</td>
                      <td className={`${td} text-right`}>
                        <EliminarButton onConfirm={() => handleEliminar(e.id)} />
                      </td>
                    </motion.tr>
                  )
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      <ExcepcionModal
        open={modalOpen}
        profesionales={profesionales}
        onCreated={refetch}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
