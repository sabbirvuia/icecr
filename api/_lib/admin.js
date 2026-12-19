/**
 * Server-only helpers: the Supabase admin client and "who is calling?" checks.
 *
 * The admin client uses the service-role key, which bypasses RLS. That is why every
 * route must first call one of the require* functions below, which verify the caller's
 * login token and role in the database (never anything the browser merely claims).
 */
import { createClient } from '@supabase/supabase-js'
import { randomInt } from 'node:crypto'

export const BUCKET = 'presentations'

export function adminClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
}

/**
 * Verifies the Bearer token and loads the caller's profile.
 * Returns { admin, user, profile } on success, or { status, error } to send back.
 */
export async function requireUser(req) {
  const admin = adminClient()
  if (!admin) return { status: 500, error: 'Server is missing SUPABASE_SERVICE_ROLE_KEY (or the Supabase URL).' }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!token) return { status: 401, error: 'You are not signed in.' }

  const { data, error } = await admin.auth.getUser(token)
  if (error || !data?.user) return { status: 401, error: 'Your session has expired. Sign in again.' }

  const { data: profile, error: profileError } = await admin
    .from('profiles').select('role, batch_id').eq('id', data.user.id).maybeSingle()
  if (profileError) return { status: 500, error: `Could not check your role: ${profileError.message}` }
  if (!profile) return { status: 403, error: 'Your account has no profile.' }

  return { admin, user: data.user, profile }
}

/** Main CR or Co-CR (everyone who may post content). */
export async function requireStaff(req) {
  const ctx = await requireUser(req)
  if (ctx.error) return ctx
  if (!['cr', 'co_cr'].includes(ctx.profile.role)) return { status: 403, error: 'Only the CR or a Co-CR can do this.' }
  return ctx
}

/** Main CR only (member management). */
export async function requireCR(req) {
  const ctx = await requireUser(req)
  if (ctx.error) return ctx
  if (ctx.profile.role !== 'cr') return { status: 403, error: 'Only the main CR can manage members.' }
  return ctx
}

const CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function generatePassword(length = 10) {
  let out = ''
  for (let i = 0; i < length; i++) out += CHARS[randomInt(CHARS.length)]
  return out
}
