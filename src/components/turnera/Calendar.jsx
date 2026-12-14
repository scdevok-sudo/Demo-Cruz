import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const DIAS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do']
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

function isSameDay(a, b) {
  return a.toDateString() === b.toDateString()
}

function startOfDay(d) {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function toFechaStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Determina el estado de un día a partir de las excepciones cargadas para el mes.
function getEstadoDia(fechaStr, profesionalId, excepciones) {
  const excepcion = excepciones.find(
    (e) => e.fecha === fechaStr && (e.profesional_id === profesionalId || e.profesional_id === null),
  )
  if (!excepcion) return { estado: 'disponible', excepcion: null }
  if (excepcion.tipo === 'feriado' || excepcion.tipo === 'cerrado') {
    return { estado: 'cerrado', excepcion }
  }
  if (excepcion.tipo === 'horario_reducido') {
    return { estado: 'reducido', excepcion }
  }
  return { estado: 'disponible', excepcion: null }
}

const navBtn =
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-dark/50 hover:bg-[var(--bg-hover)] hover:text-teal'

export default function Calendar({ selected, onSelect, profesionalId }) {
  const today = startOfDay(new Date())
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [excepciones, setExcepciones] = useState([])
  const [cargandoExc, setCargandoExc] = useState(true)

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()

  const firstOfMonth = new Date(year, month, 1)
  const startOffset = (firstOfMonth.getDay() + 6) % 7 // lunes = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  useEffect(() => {
    let cancelado = false
    async function fetchExcepciones() {
      setCargandoExc(true)
      const primerDiaMes = toFechaStr(new Date(year, month, 1))
      const ultimoDiaMes = toFechaStr(new Date(year, month + 1, 0))
      const { data, error } = await supabase
        .from('excepciones_disponibilidad')
        .select('fecha, tipo, profesional_id, hora_inicio, hora_fin')
        .gte('fecha', primerDiaMes)
        .lte('fecha', ultimoDiaMes)
      // la tabla puede no existir todavía si no se corrió la migración v2
      if (cancelado) return
      setExcepciones(error ? [] : (data ?? []))
      setCargandoExc(false)
    }
    fetchExcepciones()
    return () => {
      cancelado = true
    }
  }, [year, month])

  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))

  const isDisabled = (date) => {
    if (!date) return true
    const day = date.getDay()
    return date < today || day === 0 || day === 6
  }

  const diaSeleccionadoInfo = selected
    ? getEstadoDia(toFechaStr(selected), profesionalId, excepciones)
    : null

  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-white p-4 shadow-[var(--shadow-sm)] sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Mes anterior"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className={navBtn}
        >
          <ChevronLeft size={18} />
        </button>
        <p className="font-semibold tracking-tight text-dark">
          {MESES[month]} <span className="text-dark/50">{year}</span>
        </p>
        <button
          type="button"
          aria-label="Mes siguiente"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className={navBtn}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-dark/40">
        {DIAS.map((d) => (
          <div key={d} className="pb-2">
            {d}
          </div>
        ))}
      </div>

      <div
        className={`grid grid-cols-7 gap-1 ${cargandoExc ? 'pointer-events-none opacity-40' : ''}`}
      >
        {cells.map((date, i) => {
          if (!date) return <div key={i} />
          const fueraDeRango = isDisabled(date)
          const isSelected = selected && isSameDay(date, selected)
          const esHoy = isSameDay(date, today)
          const fechaStr = toFechaStr(date)
          const { estado, excepcion } = fueraDeRango
            ? { estado: 'disponible', excepcion: null }
            : getEstadoDia(fechaStr, profesionalId, excepciones)
          const cerrado = estado === 'cerrado'
          const reducido = estado === 'reducido'
          const disabled = fueraDeRango || cerrado

          const title = cerrado
            ? excepcion?.motivo || 'Sin atención este día'
            : reducido
              ? `Horario reducido: ${excepcion.hora_inicio?.slice(0, 5)} a ${excepcion.hora_fin?.slice(0, 5)}`
              : undefined

          return (
            <button
              key={i}
              disabled={disabled}
              onClick={() => !cerrado && onSelect(date)}
              title={title}
              aria-current={esHoy ? 'date' : undefined}
              className={`cd tabular relative flex aspect-square min-h-10 items-center justify-center rounded-[var(--radius-sm)] text-sm font-medium ${
                cerrado
                  ? 'cerrado cursor-not-allowed font-semibold'
                  : reducido
                    ? 'reducido cursor-pointer font-semibold'
                    : disabled
                      ? 'cursor-not-allowed text-dark/25'
                      : isSelected
                        ? 'cursor-pointer bg-teal font-semibold text-cream shadow-[var(--teal-shadow)]'
                        : 'cursor-pointer text-dark hover:bg-teal-light hover:text-teal-dark'
              }`}
            >
              {date.getDate()}
              {esHoy && !isSelected && (
                <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-teal" />
              )}
            </button>
          )
        })}
      </div>

      {diaSeleccionadoInfo?.estado === 'reducido' && (
        <p className="mt-3 flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-pending/10 px-3 py-2 text-xs font-medium text-[#8a6200]">
          <TriangleAlert size={13} className="shrink-0" />
          Horario reducido: {diaSeleccionadoInfo.excepcion.hora_inicio?.slice(0, 5)} a{' '}
          {diaSeleccionadoInfo.excepcion.hora_fin?.slice(0, 5)}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-4 border-t border-border pt-3 text-xs text-dark/45">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-cancel bg-[#fdeaea]" />
          Sin atención
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-[#c47f00] bg-[#fff8e6]" />
          Horario reducido
        </span>
      </div>
    </div>
  )
}
