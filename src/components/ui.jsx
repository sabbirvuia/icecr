import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react'

export const inputClass =
  'w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink-soft/60 shadow-sm transition focus:border-signal focus:outline-none focus:ring-4 focus:ring-signal/10 disabled:bg-paper'

const buttonStyles = {
  primary: 'bg-gradient-to-r from-blue-800 to-blue-700 text-white shadow-md shadow-blue-900/10 hover:-translate-y-0.5 hover:from-blue-700 hover:to-teal-600',
  signal: 'bg-gradient-to-r from-blue-700 to-teal-500 text-white shadow-md shadow-teal-900/10 hover:-translate-y-0.5 hover:from-blue-800 hover:to-teal-600',
  secondary: 'border border-blue-100 bg-white text-ink shadow-sm hover:border-teal-200 hover:bg-teal-50',
  danger: 'border border-danger/20 bg-white text-danger hover:bg-danger-tint',
  ghost: 'text-ink-soft hover:bg-blue-50 hover:text-blue-800',
}

export function Button({ variant = 'primary', busy, className = '', children, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${buttonStyles[variant]} ${className}`}
    >
      {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function Spinner({ label }) {
  return (
    <span className="inline-flex items-center gap-2 text-ink-soft" role="status">
      <Loader2 size={18} className="animate-spin" aria-hidden />
      {label}
    </span>
  )
}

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
export function Badge({ tone = 'neutral', children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}>{children}</span>
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-14 text-center shadow-sm">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-ink/50 p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} rounded-3xl border border-blue-100 bg-white p-6 shadow-2xl shadow-blue-950/15`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-soft hover:bg-ink/5"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}

/* Toasts ---------------------------------------------------------------- */
const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((message, type = 'ok') => {
    const id = crypto.randomUUID()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), type === 'error' ? 7000 : 3500)
  }, [])
  const api = useMemo(() => ({
    success: m => push(m, 'ok'),
    error: m => push(m, 'error'),
  }), [push])
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`pointer-events-auto flex max-w-md items-start gap-2 rounded-lg px-4 py-3 text-sm shadow-lg ${t.type === 'error' ? 'bg-danger text-white' : 'bg-ink text-white'}`}>
            {t.type === 'error' ? <XCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

/* Signal wave used on the login screen ---------------------------------- */
export function Wave({ className = '' }) {
  const paths = useMemo(() => {
    const make = (amp, freq, phase, w = 2400, mid = 60) => {
      let d = ''
      for (let x = 0; x <= w; x += 8) {
        const y = mid + Math.sin((x / w) * Math.PI * 2 * freq + phase) * amp
        d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `
      }
      return d
    }
    return [make(38, 8, 0), make(22, 12, 1.6), make(12, 20, 3.1)]
  }, [])
  const strokes = ['#2fc4c6', 'rgba(47,196,198,.5)', 'rgba(255,255,255,.35)']
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 2400 120" className="wave-drift h-full w-[200%]" preserveAspectRatio="none">
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={strokes[i]} strokeWidth={i === 0 ? 3 : 2} vectorEffect="non-scaling-stroke" />)}
      </svg>
    </div>
  )
}

/* Segmented tabs --------------------------------------------------------- */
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

/* Small filter chip ---------------------------------------------------------- */
export function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft hover:border-ink/40'}`}>
      {children}
    </button>
  )
}
