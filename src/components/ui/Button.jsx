import { Loader2 } from 'lucide-react'

/** Visual variants. Add a new look here and every <Button variant="..."> can use it. */
const variants = {
  primary: 'bg-gradient-to-r from-blue-800 to-blue-700 text-white shadow-md shadow-blue-900/10 hover:-translate-y-0.5 hover:from-blue-700 hover:to-teal-600',
  signal: 'bg-gradient-to-r from-blue-700 to-teal-500 text-white shadow-md shadow-teal-900/10 hover:-translate-y-0.5 hover:from-blue-800 hover:to-teal-600',
  secondary: 'border border-blue-100 bg-white text-ink shadow-sm hover:border-teal-200 hover:bg-teal-50',
  danger: 'border border-danger/20 bg-white text-danger hover:bg-danger-tint',
  ghost: 'text-ink-soft hover:bg-blue-50 hover:text-blue-800',
}

/**
 * The app's one button. `busy` shows a spinner and disables the button,
 * so a form can never be submitted twice by a double click.
 */
export function Button({ variant = 'primary', busy, className = '', children, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${variants[variant]} ${className}`}
    >
      {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
