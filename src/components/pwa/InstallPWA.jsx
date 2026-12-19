/**
 * Footer "Install app" button, using the browser's install prompt (or instructions where unsupported).
 */

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const checkInstalled = () => {
      setInstalled(
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true
      )
    }

    const handleBeforeInstall = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
      setMessage('')
    }

    const handleInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
      setMessage('')
    }

    checkInstalled()

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const handleInstall = async () => {
    setMessage('')

    if (!deferredPrompt) {
      setMessage(
        'Open your browser menu (⋮) and select Install app or Add to Home screen.'
      )
      return
    }

    try {
      await deferredPrompt.prompt()

      const { outcome } = await deferredPrompt.userChoice

      if (outcome === 'accepted') {
        setInstalled(true)
      }

      setDeferredPrompt(null)
    } catch (error) {
      console.error('PWA installation error:', error)
      setMessage('Installation is currently unavailable. Try your browser menu.')
    }
  }

  if (installed) return null

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-2 rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
      >
        <Download size={17} />
        Install ICECR
      </button>

      {message && (
        <p
          role="status"
          className="max-w-64 text-[11px] leading-4 text-slate-500"
        >
          {message}
        </p>
      )}
    </div>
  )
}
