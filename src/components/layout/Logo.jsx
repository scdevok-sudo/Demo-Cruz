export default function Logo({ size = 38, showText = true }) {
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0 drop-shadow-[0_2px_6px_rgba(77,142,162,0.25)]">
        <circle cx="20" cy="20" r="18" fill="#4D8EA2" />
        <g stroke="#FFFCF5" strokeWidth="2.5" strokeLinecap="round">
          <line x1="20" y1="8" x2="20" y2="32" />
          <line x1="8" y1="20" x2="32" y2="20" />
          <line x1="12" y1="12" x2="28" y2="28" />
          <line x1="28" y1="12" x2="12" y2="28" />
        </g>
        <circle cx="20" cy="20" r="4.5" fill="#FFFCF5" />
      </svg>
      {showText && (
        <div className="hidden leading-tight sm:block">
          <p className="text-[15px] font-bold tracking-tight text-dark">Cruz del Sur</p>
          <p className="-mt-0.5 text-[11px] font-medium tracking-wide text-dark/45">Consultorios Médicos</p>
        </div>
      )}
    </div>
  )
}
