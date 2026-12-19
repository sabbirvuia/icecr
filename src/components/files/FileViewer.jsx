import { lazy, Suspense, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, X } from 'lucide-react'
import { downloadFile, isImage, isPdf, signedUrl } from '@/lib/files'
import { Spinner, useOverlay } from '@/components/ui'

const PdfPages = lazy(() => import('./PdfPages'))

/**
 * Reader for PDFs and images, with a Download button.
 * Like Modal it is portalled to <body> and pinned to the main area (.app-overlay),
 * so on desktop the sidebar stays visible and usable.
 */
export default function FileViewer({ bucket, path, name, onClose }) {
  const [url, setUrl] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    signedUrl(bucket, path).then(setUrl).catch(e => setError(e.message))
  }, [bucket, path])

  useOverlay(onClose) // Escape to close, lock page scroll, restore focus

  return createPortal(
    <div className="app-overlay fixed z-50 flex flex-col bg-ink/95" role="dialog" aria-modal="true" aria-label={name}>
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 text-white">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{name}</p>
        <button onClick={() => downloadFile(bucket, path, name).catch(e => setError(e.message))}
          className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20">
          <Download size={16} />Download
        </button>
        <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 hover:bg-white/10"><X size={20} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {error && <p className="p-8 text-center text-white">{error}</p>}
        {!url && !error && <div className="grid h-full place-items-center text-white"><Spinner label="Loading…" /></div>}
        {url && isPdf(name) && <Suspense fallback={<div className="grid place-items-center py-20 text-white"><Spinner label="Loading viewer…" /></div>}><PdfPages url={url} /></Suspense>}
        {url && isImage(name) && <img src={url} alt={name} className="mx-auto max-h-full max-w-full object-contain p-2" />}
      </div>
    </div>,
    document.body,
  )
}
