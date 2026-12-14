export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-border bg-[var(--bg-card)] shadow-[var(--shadow-sm)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
