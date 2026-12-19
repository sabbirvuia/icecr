/** Shared Tailwind classes for text inputs, selects and textareas. */
export const inputClass =
  'w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink-soft/60 shadow-sm transition focus:border-signal focus:outline-none focus:ring-4 focus:ring-signal/10 disabled:bg-paper'

/** Label + control + optional hint. Wrapping the control in <label> links them for accessibility. */
export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}
