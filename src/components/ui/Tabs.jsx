/**
 * Segmented tab switcher.
 * @param tabs   [{ id, label }]
 * @param value  id of the active tab
 */
export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div role="tablist" className={`inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-ink/5 p-1 ${className}`}>
      {tabs.map(t => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${value === t.id ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

/** Small round filter chip (toggle button). */
export function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft hover:border-ink/40'}`}>
      {children}
    </button>
  )
}
