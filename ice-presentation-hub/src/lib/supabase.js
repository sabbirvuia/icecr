import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key && !url.includes('YOUR_PROJECT'))

export const supabase = isSupabaseConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

export const BUCKET = 'presentations'
export const MAX_FILE_SIZE = 50 * 1024 * 1024
export const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'

/** Calls the CR-only serverless endpoint (needs the service-role key on the server). */
export async function membersApi(body) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  let res
  try {
    res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection.')
  }
  let json = {}
  try { json = await res.json() } catch { /* not JSON */ }
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('The member API is not running. Locally, start the app with "npx vercel dev" instead of "npm run dev".')
    }
    throw new Error(json.error || `Request failed (${res.status}).`)
  }
  return json
}
