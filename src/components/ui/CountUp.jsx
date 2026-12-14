import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'

const prefiereQuieto = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Número que cuenta desde el valor anterior hasta el nuevo.
 * Se usa en los KPI de secretaría y en el header del admin.
 */
export default function CountUp({ value = 0, duration = 0.6, className = '' }) {
  const objetivo = Number.isFinite(value) ? value : 0
  const [display, setDisplay] = useState(prefiereQuieto() ? objetivo : 0)
  const desde = useRef(prefiereQuieto() ? objetivo : 0)

  useEffect(() => {
    if (prefiereQuieto()) {
      desde.current = objetivo
      setDisplay(objetivo)
      return
    }
    const controls = animate(desde.current, objetivo, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
      onComplete: () => {
        desde.current = objetivo
      },
    })
    return () => controls.stop()
  }, [objetivo, duration])

  return <span className={`tabular ${className}`}>{display}</span>
}
