/**
 * Web Push helpers (server side).
 *
 * Environment variables (generate the key pair once with `npm run vapid`):
 *   VITE_VAPID_PUBLIC_KEY  - public key, also used by the browser
 *   VAPID_PRIVATE_KEY      - secret, server only (NEVER a VITE_ prefix)
 *   VAPID_SUBJECT          - "mailto:you@example.com" (push services use it to contact you)
 */
import { sendNotification, setVapidDetails } from 'web-push' // web-push 4.x is ESM: named exports only

let configured = null // null = not tried yet, true/false afterwards

/** True when the VAPID keys are present and valid. Sets up the web-push library on first use. */
export function pushReady() {
  if (configured !== null) return configured
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT || 'mailto:admin@icecr.app'
  try {
    if (!publicKey || !privateKey) throw new Error('missing')
    setVapidDetails(subject, publicKey, privateKey)
    configured = true
  } catch {
    configured = false
  }
  return configured
}

/**
 * Only real browser push services are accepted as subscription endpoints. Otherwise any member
 * could register an arbitrary URL and make this server send requests to it.
 */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,                  // Chrome, Edge, Brave, Opera, Samsung Internet, Android
  /^android\.googleapis\.com$/,              // older Chrome / Android
  /(^|\.)push\.services\.mozilla\.com$/,     // Firefox
  /(^|\.)push\.apple\.com$/,                 // Safari / iPhone / iPad (web.push.apple.com)
  /(^|\.)notify\.windows\.com$/,             // older Edge
]

export function isAllowedEndpoint(endpoint) {
  try {
    const url = new URL(endpoint)
    return url.protocol === 'https:' && PUSH_HOSTS.some(re => re.test(url.hostname))
  } catch {
    return false
  }
}

/**
 * Send one payload to many subscriptions.
 * Returns { sent, failed, gone } where `gone` lists subscription ids the push service says no
 * longer exist (user uninstalled / revoked permission), so the caller can delete them.
 */
export async function sendToSubscriptions(subs, payload) {
  const body = JSON.stringify(payload)
  let sent = 0
  let failed = 0
  const gone = []

  const BATCH = 25 // stay polite to the push services and the serverless time limit
  for (let i = 0; i < subs.length; i += BATCH) {
    const results = await Promise.allSettled(
      subs.slice(i, i + BATCH).map(s =>
        sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 60 * 60 * 24 }),
      ),
    )
    results.forEach((r, k) => {
      if (r.status === 'fulfilled') sent++
      else {
        failed++
        if ([404, 410].includes(r.reason?.statusCode)) gone.push(subs[i + k].id)
      }
    })
  }
  return { sent, failed, gone }
}
