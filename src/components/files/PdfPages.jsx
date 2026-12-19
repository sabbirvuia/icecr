/**
 * Renders every page of a PDF onto canvases. Works on phones (no iframe needed).
 */
import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { Spinner } from '@/components/ui'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

/** Renders every page of a PDF to canvases. Works on phones (no iframe needed). */
export default function PdfPages({ url }) {
  const holder = useRef(null)
  const canvases = useRef([])
  const [doc, setDoc] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    let loaded
    ;(async () => {
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error('Could not load the file.')
        const data = new Uint8Array(await res.arrayBuffer())
        loaded = await pdfjs.getDocument({ data }).promise
        if (!cancelled) setDoc(loaded)
      } catch (e) {
        if (!cancelled) setError(e.message || 'Could not display this PDF. Try downloading it.')
      }
    })()
    return () => { cancelled = true; loaded?.destroy() }
  }, [url])

  useEffect(() => {
    if (!doc) return
    let cancelled = false
    ;(async () => {
      const width = Math.min(holder.current?.clientWidth || 800, 1000)
      const ratio = window.devicePixelRatio || 1
      for (let i = 1; i <= doc.numPages; i++) {
        if (cancelled) return
        const page = await doc.getPage(i)
        const canvas = canvases.current[i - 1]
        if (!canvas) continue
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: (width / base.width) * ratio })
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.style.width = `${width}px`
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
      }
    })().catch(() => {})
    return () => { cancelled = true }
  }, [doc])

  if (error) return <p className="p-8 text-center text-white">{error}</p>
  return (
    <div ref={holder} className="mx-auto w-full max-w-4xl px-2 py-4">
      {!doc && <div className="grid place-items-center py-20 text-white"><Spinner label="Opening PDF…" /></div>}
      {doc && Array.from({ length: doc.numPages }, (_, i) => (
        <canvas key={i} ref={el => { canvases.current[i] = el }} className="mx-auto mb-3 max-w-full bg-white shadow-lg" />
      ))}
    </div>
  )
}
