/**
 * POST /api/members - member management, main CR only.
 * Actions: create, reset-password, update-member, set-role, delete.
 * Uses the service-role key (via _lib/admin.js) because creating logins is an Auth admin task.
 */
import { BUCKET, generatePassword, requireCR } from './_lib/admin.js'
import { fail, parseBody } from './_lib/http.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_PER_REQUEST = 25

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })

  const ctx = await requireCR(req)
  if (ctx.error) return res.status(ctx.status).json({ error: ctx.error })
  const { admin, user } = ctx

  const body = parseBody(req)

  try {
    switch (body.action) {
      case 'create': return res.status(200).json(await createMembers(admin, body))
      case 'reset-password': return res.status(200).json(await resetPassword(admin, body))
      case 'update-member': return res.status(200).json(await updateMember(admin, body))
      case 'set-role': return res.status(200).json(await setRole(admin, user, body))
      case 'delete': return res.status(200).json(await deleteMember(admin, user, body))
      default: return res.status(400).json({ error: 'Unknown action.' })
    }
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Something went wrong.' })
  }
}

async function createMembers(admin, { members, defaultPassword, role }) {
  const newRole = role === 'co_cr' ? 'co_cr' : 'member'
  if (!Array.isArray(members) || members.length === 0) throw fail(400, 'Add at least one member.')
  if (members.length > MAX_PER_REQUEST) throw fail(400, `Send at most ${MAX_PER_REQUEST} members per request.`)
  if (defaultPassword && String(defaultPassword).length < 6) throw fail(400, 'Password must be at least 6 characters.')

  const results = []
  for (const m of members) {
    const full_name = String(m.full_name || '').trim()
    const email = String(m.email || '').trim().toLowerCase()
    const student_id = String(m.student_id || '').trim()
    const password = defaultPassword ? String(defaultPassword) : generatePassword()

    if (!full_name || !EMAIL_RE.test(email)) {
      results.push({ full_name, email, ok: false, error: 'Needs a name and a valid student ID.' })
      continue
    }
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, student_id },
    })
    if (error) {
      const msg = /already|registered|exists/i.test(error.message)
        ? 'This email already has an account.'
        : error.message
      results.push({ full_name, email, ok: false, error: msg })
    } else {
      if (newRole !== 'member') await admin.from('profiles').update({ role: newRole }).eq('email', email)
      results.push({ full_name, email, student_id, password, ok: true })
    }
  }
  return { results }
}

async function resetPassword(admin, { userId, password }) {
  if (!userId) throw fail(400, 'Missing member.')
  const next = password ? String(password) : generatePassword()
  if (next.length < 6) throw fail(400, 'Password must be at least 6 characters.')
  const { error } = await admin.auth.admin.updateUserById(userId, { password: next })
  if (error) throw fail(400, error.message)
  return { password: next }
}

async function setRole(admin, me, { userId, role }) {
  if (!userId || !['cr', 'co_cr', 'member'].includes(role)) throw fail(400, 'Invalid request.')
  if (userId === me.id) throw fail(400, 'You cannot change your own role.')
  const { error } = await admin.from('profiles').update({ role }).eq('id', userId)
  if (error) throw fail(400, error.message)
  return { ok: true }
}

async function deleteMember(admin, me, { userId }) {
  if (!userId) throw fail(400, 'Missing member.')
  if (userId === me.id) throw fail(400, 'You cannot delete your own account.')

  // Remove their uploaded files first, then the login (profile + submissions cascade).
  const { data: subs } = await admin.from('submissions').select('storage_path').eq('member_id', userId)
  const paths = (subs || []).map(s => s.storage_path)
  if (paths.length) await admin.storage.from(BUCKET).remove(paths)

  const { error } = await admin.auth.admin.deleteUser(userId)
  if (error) throw fail(400, error.message)
  return { ok: true }
}

async function updateMember(admin, { userId, full_name, student_id, email }) {
  const name = String(full_name || '').trim()
  if (!userId || !name) throw fail(400, 'A name is required.')
  const sid = String(student_id || '').trim()

  const { data: cur } = await admin.from('profiles').select('email').eq('id', userId).maybeSingle()
  if (!cur) throw fail(404, 'Member not found.')
  const newEmail = email ? String(email).trim().toLowerCase() : cur.email
  if (!EMAIL_RE.test(newEmail)) throw fail(400, 'That student ID is not valid.')

  // The login email follows the student ID, so keep Auth and the profile in sync.
  const { error } = await admin.auth.admin.updateUserById(userId, {
    email: newEmail, email_confirm: true, user_metadata: { full_name: name, student_id: sid },
  })
  if (error) throw fail(400, /already|registered|exists/i.test(error.message) ? 'That student ID is already used by another account.' : error.message)

  const { error: dbError } = await admin.from('profiles').update({ full_name: name, student_id: sid || null, email: newEmail }).eq('id', userId)
  if (dbError) throw fail(400, dbError.message)
  return { ok: true }
}
