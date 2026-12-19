import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

const ToastContext = createContext({ success() {}, error() {} })

/** `const toast = useToast(); toast.success('Saved.'); toast.error(err.message)` */
export const useToast = () => useContext(ToastContext)

/** Mount once near the app root. Errors stay on screen longer than successes. */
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
      {/* Offset by --shell-left so toasts are centred in the main area, not under the desktop sidebar. */}
      <div className="pointer-events-none fixed bottom-4 left-[var(--shell-left,0px)] right-0 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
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
