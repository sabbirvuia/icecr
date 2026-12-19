/**
 * Browser -> our own serverless functions (/api/*).
 *
 * These endpoints need the Supabase service-role key, which must never reach the
 * browser, so the browser sends its login token and the server checks who it is.
 * Locally `npm run dev` serves /api through a Vite middleware (see vite.config.js),
 * on Vercel the files in /api run as serverless functions. Never use `vercel dev`.
 */
import { supabase } from './supabase'

/**
 * POST JSON to one of our API routes and return the parsed JSON.
 * Throws an Error whose message is the server's real error text.
 */
export async function callApi(path, body) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  let res
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection.')
  }

  let json = {}
  try { json = await res.json() } catch { /* the body was not JSON */ }

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`The API route ${path} was not found. Locally, stop the app and start it again with "npm run dev"; on Vercel, redeploy.`)
    }
    throw new Error(json.error || `Request failed (${res.status}).`)
  }
  return json
}

/** Main-CR-only member management (create logins, reset passwords, change roles...). */
export const membersApi = body => callApi('/api/members', body)

/** Web-push: subscribe / unsubscribe this device, or send an announcement alert. */
export const pushApi = body => callApi('/api/push', body)
