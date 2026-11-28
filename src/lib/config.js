// Student IDs are stored as ID@domain in Supabase Auth (an email is just an identifier there).
// No email is ever sent, so the domain only needs to be consistent.
export const ID_EMAIL_DOMAIN = import.meta.env.VITE_STUDENT_EMAIL_DOMAIN || 'diu.edu.bd'

/** "262-50-001" -> "262-50-001@diu.edu.bd". A full email is left as it is. */
export function idToEmail(value) {
  const v = String(value || '').trim().toLowerCase().replace(/\s+/g, '')
  if (!v) return ''
  return v.includes('@') ? v : `${v}@${ID_EMAIL_DOMAIN}`
}
