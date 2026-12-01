import { createClient } from '@supabase/supabase-js'
import { randomInt } from 'node:crypto'

export const BUCKET = 'presentations'

export function adminClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
}

/** Returns { admin, user } for a signed-in CR, or { error, status }. */
export async function requireCR(req) {
  const admin = adminClient()
  if (!admin) return { status: 500, error: 'Server is missing SUPABASE_SERVICE_ROLE_KEY (or the Supabase URL).' }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!token) return { status: 401, error: 'You are not signed in.' }

  const { data, error } = await admin.auth.getUser(token)
  if (error || !data?.user) return { status: 401, error: 'Your session has expired. Sign in again.' }

  const { data: me, error: meError } = await admin.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
  if (meError) return { status: 500, error: `Could not check your role: ${meError.message}` }
  if (me?.role !== 'cr') return { status: 403, error: 'Only the main CR can manage members.' }

  return { admin, user: data.user }
}

const CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function generatePassword(length = 10) {
  let out = ''
  for (let i = 0; i < length; i++) out += CHARS[randomInt(CHARS.length)]
  return out
}
