// Estado de carga estándar de la app.
export default function Spinner({ label, size = 32, className = 'py-12' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div
        className="no-transition animate-spin rounded-full border-2 border-teal border-t-transparent"
        style={{ width: size, height: size }}
      />
      {label && <p className="text-sm text-dark/50">{label}</p>}
    </div>
  )
}
