/**
 * POST /api/push - phone / desktop push alerts.
 *
 * Actions (every one needs a signed-in user):
 *   subscribe    { subscription, userAgent }   register THIS device for the caller
 *   unsubscribe  { endpoint }                  remove this device
 *   send         { announcementId }            CR / Co-CR only: push an announcement to the batch
 *
 * The push_subscriptions table has no browser access at all (see schema-v5.sql); only this
 * route, running with the service-role key, reads or writes it.
 */
import { requireStaff, requireUser } from './_lib/admin.js'
import { fail, parseBody } from './_lib/http.js'
import { isAllowedEndpoint, pushReady, sendToSubscriptions } from './_lib/push.js'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_DEVICES_PER_USER = 10
const SEND_WINDOW_MS = 15 * 60 * 1000 // an announcement can only be pushed within 15 minutes of posting

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })

  const body = parseBody(req)
  // Sending is staff-only; subscribing/unsubscribing is for any signed-in user.
  const ctx = body.action === 'send' ? await requireStaff(req) : await requireUser(req)
  if (ctx.error) return res.status(ctx.status).json({ error: ctx.error })

  try {
    switch (body.action) {
      case 'subscribe': return res.status(200).json(await subscribe(ctx, body))
      case 'unsubscribe': return res.status(200).json(await unsubscribe(ctx, body))
      case 'send': return res.status(200).json(await sendAnnouncement(ctx, body))
      default: return res.status(400).json({ error: 'Unknown action.' })
    }
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Something went wrong.' })
  }
}

async function subscribe({ admin, user }, { subscription, userAgent }) {
  const endpoint = String(subscription?.endpoint || '')
  const p256dh = String(subscription?.keys?.p256dh || '')
  const auth = String(subscription?.keys?.auth || '')
  if (!endpoint || !p256dh || !auth) throw fail(400, 'That device subscription is incomplete.')
  if (endpoint.length > 2000) throw fail(400, 'That device subscription is too long.')
  if (!isAllowedEndpoint(endpoint)) throw fail(400, "This browser's push service is not supported.")

  // One row per device. If another person used this browser before, the device moves to the caller.
  const { error } = await admin.from('push_subscriptions').upsert(
    { user_id: user.id, endpoint, p256dh, auth, user_agent: String(userAgent || '').slice(0, 200) || null },
    { onConflict: 'endpoint' },
  )
  if (error) throw fail(500, error.message)

  // Keep only the newest few devices per person.
  const { data: rows } = await admin.from('push_subscriptions').select('id').eq('user_id', user.id).order('created_at', { ascending: false })
  const extra = (rows || []).slice(MAX_DEVICES_PER_USER).map(r => r.id)
  if (extra.length) await admin.from('push_subscriptions').delete().in('id', extra)

  return { ok: true }
}

async function unsubscribe({ admin, user }, { endpoint }) {
  if (!endpoint) throw fail(400, 'Missing device.')
  // Scoped to the caller so nobody can remove someone else's device.
  const { error } = await admin.from('push_subscriptions').delete().eq('endpoint', String(endpoint)).eq('user_id', user.id)
  if (error) throw fail(500, error.message)
  return { ok: true }
}

async function sendAnnouncement({ admin, user }, { announcementId }) {
  if (!UUID_RE.test(String(announcementId || ''))) throw fail(400, 'Missing announcement.')
  if (!pushReady()) return { sent: 0, skipped: true, reason: 'Push alerts are not set up on the server yet.' }

  // Claim it: only the author, only once, only soon after posting. This stops repeat sends.
  const { data: ann, error: claimError } = await admin
    .from('announcements')
    .update({ pushed_at: new Date().toISOString() })
    .eq('id', announcementId)
    .eq('created_by', user.id)
    .is('pushed_at', null)
    .gte('created_at', new Date(Date.now() - SEND_WINDOW_MS).toISOString())
    .select('id, title, body, batch_id')
    .maybeSingle()
  if (claimError) throw fail(500, claimError.message)
  if (!ann) throw fail(409, 'This announcement was already sent, is too old, or is not yours.')

  // Every device in the same batch except the author's own.
  const { data: subs, error: subError } = await admin
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth, profiles!inner(batch_id)')
    .eq('profiles.batch_id', ann.batch_id)
    .neq('user_id', user.id)
    .limit(2000)
  if (subError) throw fail(500, subError.message)

  const text = ann.body.length > 140 ? `${ann.body.slice(0, 137)}…` : ann.body
  const { sent, failed, gone } = await sendToSubscriptions(subs || [], {
    title: ann.title || 'New announcement',
    body: text,
    url: '/notifications',
    tag: `announcement-${ann.id}`,
  })

  // Clean out devices that no longer exist.
  if (gone.length) await admin.from('push_subscriptions').delete().in('id', gone)
  return { sent, failed, removed: gone.length }
}
