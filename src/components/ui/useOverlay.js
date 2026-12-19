import { useEffect, useRef } from 'react'

/** Open overlays, oldest first. Only the top one reacts to Escape. */
const stack = []
let previousOverflow = ''

/**
 * Behaviour shared by every popup (Modal, FileViewer):
 *  - Escape closes the TOP-most overlay only
 *  - the page behind stops scrolling while any overlay is open
 *  - focus returns to the button that opened it
 */
export function useOverlay(onClose) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const entry = {}
    const opener = document.activeElement
    if (stack.length === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    stack.push(entry)

    const onKey = e => {
      if (e.key === 'Escape' && stack[stack.length - 1] === entry) closeRef.current?.()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(entry), 1)
      if (stack.length === 0) document.body.style.overflow = previousOverflow
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])
}
