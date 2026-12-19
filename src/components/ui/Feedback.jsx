import { Loader2 } from 'lucide-react'

/** Small inline loading indicator with a text label (also read out by screen readers). */
export function Spinner({ label }) {
  return (
    <span className="inline-flex items-center gap-2 text-ink-soft" role="status">
      <Loader2 size={18} className="animate-spin" aria-hidden />
      {label}
    </span>
  )
}

/** Centers its children on an empty full-height screen (loading / error states). */
export function FullScreen({ children }) {
  return <div className="grid min-h-screen place-items-center bg-paper p-6 text-center">{children}</div>
}

const badgeTones = {
  ok: 'bg-ok-tint text-ok',
  warn: 'bg-amber-tint text-amber',
  neutral: 'bg-ink/8 text-ink-soft',
  signal: 'bg-signal-tint text-signal-dark',
  danger: 'bg-danger-tint text-danger',
}

/** Rounded status pill. `tone`: ok | warn | neutral | signal | danger. */
export function Badge({ tone = 'neutral', children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}>{children}</span>
}

/** Dashed placeholder card shown when a list has nothing in it yet. `action` is an optional button. */
export function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-14 text-center shadow-sm">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
