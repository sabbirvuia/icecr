/**
 * Web Push (phone / desktop alerts) - browser side. No React in here.
 *
 * How it works:
 *  1. The user taps "Turn on" -> the browser asks permission and creates a
 *     PushSubscription at its push service (Google / Mozilla / Apple).
 *  2. We store that subscription on the server (POST /api/push, action "subscribe").
 *  3. When a CR posts an announcement, /api/push (action "send") pushes to every
 *     stored subscription; public/push-sw.js shows the notification.
 *
 * Needs VITE_VAPID_PUBLIC_KEY (see README). Without it the feature hides itself.
 */
import { pushApi } from './api'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || ''

export const PUSH_CONFIGURED = Boolean(VAPID_PUBLIC_KEY)

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

const browserSupportsPush = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

/** VAPID keys are base64url text; pushManager.subscribe wants bytes. */
function urlBase64ToUint8Array(base64) {
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

/** Service worker registration, or an error if the app is not ready within a few seconds. */
async function readyRegistration() {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('The app is still getting ready. Reload the page and try again.')), 8000))
  return Promise.race([navigator.serviceWorker.ready, timeout])
}

/**
 * Where does this device stand?
 *  'unconfigured' - server keys missing         'unsupported' - browser cannot do push
 *  'ios-install'  - iPhone: add to Home Screen   'denied'      - user blocked notifications
 *  'on' / 'off'   - subscribed or not
 */
export async function getPushStatus() {
  if (!PUSH_CONFIGURED) return 'unconfigured'
  if (!browserSupportsPush()) return isIOS() && !isStandalone() ? 'ios-install' : 'unsupported'
  if (Notification.permission === 'denied') return 'denied'
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = await reg?.pushManager.getSubscription()
  return sub ? 'on' : 'off'
}

/** Ask permission, subscribe, and register the device with the server. Throws a readable Error. */
export async function enablePush() {
  if (!PUSH_CONFIGURED || !browserSupportsPush()) throw new Error('Push notifications are not available on this device.')

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Notifications are blocked. Allow them for this site in your browser settings, then try again.')
  }

  const reg = await readyRegistration()
  const sub = (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }))

  await pushApi({ action: 'subscribe', subscription: sub.toJSON(), userAgent: navigator.userAgent.slice(0, 200) })
}

/** Stop alerts on this device (server record first, then the browser subscription). */
export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = await reg?.pushManager.getSubscription()
  if (!sub) return
  try { await pushApi({ action: 'unsubscribe', endpoint: sub.endpoint }) } catch { /* the browser side still gets removed below */ }
  await sub.unsubscribe()
}

/**
 * After sign-in: if this browser already has a subscription, point it at the signed-in
 * account. Covers two people using the same device one after another. Never prompts.
 */
export async function syncPush() {
  try {
    if (!PUSH_CONFIGURED || !browserSupportsPush() || Notification.permission !== 'granted') return
    const reg = await navigator.serviceWorker.getRegistration()
    const sub = await reg?.pushManager.getSubscription()
    if (sub) await pushApi({ action: 'subscribe', subscription: sub.toJSON(), userAgent: navigator.userAgent.slice(0, 200) })
  } catch { /* silent: alerts are a convenience, never block the app */ }
}

/** Used on sign-out so the next person on a shared device does not get the previous user's alerts. */
export async function disablePushQuietly() {
  try {
    if (!browserSupportsPush()) return
    await Promise.race([disablePush(), new Promise(resolve => setTimeout(resolve, 3000))])
  } catch { /* ignore */ }
}
