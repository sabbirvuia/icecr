import { useState } from 'react'
import { BellOff, BellRing, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { usePush } from './usePush'

/** Explains why alerts can't be turned on, in plain words. Returns null when push is simply not set up. */
const BLOCKED_TEXT = {
  unsupported: 'This browser does not support push alerts. Try Chrome, Edge or Firefox, or install the app.',
  'ios-install': 'On iPhone or iPad: tap Share, choose "Add to Home Screen", open ICECR from the Home Screen, then turn alerts on here.',
  denied: 'Notifications are blocked for this site. Allow them in your browser settings, then reload the page.',
}

/** Row used in the profile popup: shows status and an on/off button. */
export function PushToggle() {
  const { status, busy, enable, disable } = usePush()
  if (status === 'unconfigured') return null

  return (
    <div className="rounded-2xl border border-blue-100 bg-paper/60 p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-signal-tint text-signal-dark">
          {status === 'on' ? <BellRing size={18} /> : <BellOff size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Push alerts on this device</p>
          <p className="mt-0.5 text-xs leading-5 text-ink-soft">
            {status === null && 'Checking…'}
            {status === 'on' && 'On. You will get an alert when a CR posts an announcement.'}
            {status === 'off' && 'Off. Turn on to get an alert even when the app is closed.'}
            {BLOCKED_TEXT[status]}
          </p>
        </div>
      </div>
      {(status === 'on' || status === 'off') && (
        <Button variant={status === 'on' ? 'secondary' : 'signal'} busy={busy} onClick={status === 'on' ? disable : enable} className="mt-3 w-full">
          {status === 'on' ? 'Turn off' : 'Turn on alerts'}
        </Button>
      )}
    </div>
  )
}

const DISMISS_KEY = 'icecr:push-prompt-dismissed'
const readDismissed = () => { try { return localStorage.getItem(DISMISS_KEY) === '1' } catch { return false } }

/** Slim banner on the Notifications page. Only shows while alerts are available but off. */
export function PushPrompt() {
  const { status, busy, enable } = usePush()
  const [dismissed, setDismissed] = useState(readDismissed)
  if (status !== 'off' || dismissed) return null

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, '1') } catch { /* private mode: fine, it just shows again */ }
    setDismissed(true)
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-teal-200 bg-signal-tint px-4 py-3">
      <BellRing size={20} className="shrink-0 text-signal-dark" />
      <p className="min-w-0 flex-1 text-sm text-ink">Get an alert on this device when a CR posts something new.</p>
      <Button variant="signal" busy={busy} onClick={enable} className="px-3! py-1.5!">Turn on</Button>
      <button onClick={dismiss} aria-label="Not now" className="rounded-md p-1 text-ink-soft hover:bg-ink/5"><X size={18} /></button>
    </div>
  )
}
