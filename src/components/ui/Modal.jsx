import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useOverlay } from './useOverlay'

/**
 * Centered dialog.
 *
 * Why it looks the way it does:
 *  - It is rendered into <body> with a portal. Pages are wrapped in an animated
 *    element, and a CSS transform on any ancestor turns `position: fixed` into
 *    "fixed to that ancestor" - which pushed popups off-screen on long pages.
 *  - `.app-overlay` (index.css) pins it to the MAIN area: on desktop that is the
 *    space right of the sidebar and below the header, on phones the whole screen.
 *  - The dialog never grows taller than that area; its body scrolls instead.
 */
export function Modal({ title, onClose, children, wide }) {
  const dialogRef = useRef(null)
  useOverlay(onClose)

  // Put keyboard focus inside the dialog unless a field already grabbed it (autoFocus).
  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.contains(document.activeElement)) el.focus()
  }, [])

  return createPortal(
    <div
      className="app-overlay fixed z-40 flex items-center justify-center bg-ink/50 p-3 sm:p-6"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-full w-full flex-col outline-none ${wide ? 'max-w-2xl' : 'max-w-lg'} rounded-3xl border border-blue-100 bg-white shadow-2xl shadow-blue-950/15`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-soft hover:bg-ink/5"><X size={20} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4 sm:px-6 sm:pb-6">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
