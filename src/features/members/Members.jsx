/**
 * Members page (main CR only): create logins (one or pasted list), edit, reset password,
 * change role, delete. Every action goes through /api/members, which re-checks the caller.
 */
import { useCallback, useEffect, useState } from 'react'
import { Copy, Download, KeyRound, Pencil, Trash2, UserPlus, UsersRound, Crown, ShieldCheck, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { membersApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { fmtDate } from '@/lib/format'
import { idToEmail } from '@/lib/config'
import { Badge, Button, EmptyState, Field, Modal, Spinner, inputClass, useToast } from '@/components/ui'

const CHUNK = 20
const ROLE_LABEL = { cr: 'CR (main)', co_cr: 'Co-CR', member: 'Member' }
const ROLE_TONE = { cr: 'signal', co_cr: 'ok', member: 'neutral' }

function parseLines(text) {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const [full_name = '', student_id = ''] = line.split(/[,\t]/).map(s => s.trim())
    return { full_name, student_id, email: idToEmail(student_id) }
  })
}

export default function Members() {
  const { session } = useAuth()
  const toast = useToast()
  const [members, setMembers] = useState(null)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [credentials, setCredentials] = useState(null) // { title, rows }
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('full_name')
    if (error) { toast.error(error.message); setMembers([]); return }
    setMembers(data)
  }, [toast])
  useEffect(() => { load() }, [load])

  async function run(action, payload, success) {
    try {
      const res = await membersApi({ action, ...payload })
      if (success) toast.success(success)
      load()
      return res
    } catch (e) { toast.error(e.message) }
  }

  async function resetPassword(m) {
    if (!window.confirm(`Generate a new password for ${m.full_name}? Their old password stops working.`)) return
    const res = await run('reset-password', { userId: m.id })
    if (res) setCredentials({ title: 'New password', rows: [{ full_name: m.full_name, email: m.email, student_id: m.student_id, password: res.password }] })
  }

  async function changeRole(m, role) {
    if (role === m.role) return
    if (role === 'cr' && !window.confirm(`Make ${m.full_name} a main CR? They will be able to manage all members.`)) return load()
    run('set-role', { userId: m.id, role }, `${m.full_name} is now ${ROLE_LABEL[role]}.`)
  }

  async function remove(m) {
    if (!window.confirm(`Delete ${m.full_name}? Their login and uploaded files are removed permanently.`)) return
    run('delete', { userId: m.id }, `${m.full_name} deleted.`)
  }

  const shown = (members || []).filter(m => {
    const q = query.trim().toLowerCase()
    return !q || [m.full_name, m.email, m.student_id].some(v => v?.toLowerCase().includes(q))
  })

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
            <span className="size-2 rounded-full bg-teal-500" /> Batch administration
          </div>
          <h1 className="font-display text-3xl font-black tracking-tight text-blue-950 sm:text-4xl">Members</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">Manage your batch community, account access and member roles from one place.</p>
        </div>
        <Button variant="signal" onClick={() => setAdding(true)} className="rounded-xl! px-5! py-3!"><UserPlus size={18} />Add members</Button>
      </div>

      {members && members.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-linear-to-br from-white to-blue-50 p-4 shadow-sm">
            <div className="grid size-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><UsersRound size={23} /></div>
            <div><p className="text-2xl font-black text-blue-950">{members.length}</p><p className="text-xs font-semibold text-slate-500">Total members</p></div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-teal-100 bg-linear-to-br from-white to-teal-50 p-4 shadow-sm">
            <div className="grid size-12 place-items-center rounded-xl bg-teal-100 text-teal-700"><Crown size={23} /></div>
            <div><p className="text-2xl font-black text-blue-950">{members.filter(m => m.role === 'cr').length}</p><p className="text-xs font-semibold text-slate-500">Main CR</p></div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-violet-100 bg-linear-to-br from-white to-violet-50 p-4 shadow-sm">
            <div className="grid size-12 place-items-center rounded-xl bg-violet-100 text-violet-700"><ShieldCheck size={23} /></div>
            <div><p className="text-2xl font-black text-blue-950">{members.filter(m => m.role === 'co_cr').length}</p><p className="text-xs font-semibold text-slate-500">Co-CRs</p></div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-linear-to-br from-white to-orange-50 p-4 shadow-sm">
            <div className="grid size-12 place-items-center rounded-xl bg-orange-100 text-orange-600"><UsersRound size={23} /></div>
            <div><p className="text-2xl font-black text-blue-950">{members.filter(m => m.role === 'member').length}</p><p className="text-xs font-semibold text-slate-500">Students</p></div>
          </div>
        </div>
      )}

      {members === null ? <Spinner label="Loading members…" /> : members.length === 0 ? (
        <EmptyState title="No members yet" />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
            <div className="relative w-full max-w-md">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={`${inputClass} pl-10! shadow-none!`} placeholder="Search by name, email or student ID..." value={query} onChange={e => setQuery(e.target.value)} aria-label="Search members" />
            </div>
            <p className="px-2 text-xs font-semibold text-slate-500">Showing {shown.length} of {members.length} members</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-blue-100 bg-white shadow-sm">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="border-b border-blue-100 bg-blue-50/80 text-blue-900">
                <tr><th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Student ID</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Added</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map(m => {
                  const self = m.id === session.user.id
                  return (
                    <tr key={m.id} className="transition-colors hover:bg-blue-50/50">
                      <td className="px-4 py-3 font-medium">{m.full_name}{self && <span className="ml-2 text-xs text-signal-dark">You</span>}</td>
                      <td className="px-4 py-3 text-ink-soft">{m.student_id || m.email}</td>
                      <td className="px-4 py-3">
                        {self ? <Badge tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</Badge> : (
                          <select value={m.role} onChange={e => changeRole(m, e.target.value)} aria-label={`Role for ${m.full_name}`}
                            className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm">
                            {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-soft">{fmtDate(m.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" className="px-2! py-1.5!" onClick={() => setEditing(m)} title="Edit name / student ID" aria-label={`Edit ${m.full_name}`}><Pencil size={16} /></Button>
                          <Button variant="ghost" className="px-2! py-1.5!" onClick={() => resetPassword(m)} title="Reset password" aria-label={`Reset password for ${m.full_name}`}><KeyRound size={16} /></Button>
                          {!self && <Button variant="ghost" className="px-2! py-1.5! text-danger" onClick={() => remove(m)} title="Delete" aria-label={`Delete ${m.full_name}`}><Trash2 size={16} /></Button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {shown.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-ink-soft">No matches.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-4 rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3 text-xs leading-5 text-teal-900">Co-CRs can manage schedules, courses, materials, events, assignments and lab reports. Only the main CR can manage member accounts and roles.</p>
        </>
      )}

      {adding && <AddMembers onClose={() => setAdding(false)} onDone={rows => { setAdding(false); load(); if (rows) setCredentials({ title: 'Share these logins', rows }) }} />}
      {editing && <EditMember member={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />}
      {credentials && <Credentials {...credentials} onClose={() => setCredentials(null)} />}
    </div>
  )
}

function EditMember({ member, onClose, onSaved }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const student_id = f.get('student_id').trim()
    const changedId = student_id !== (member.student_id || '')
    setBusy(true)
    try {
      await membersApi({ action: 'update-member', userId: member.id, full_name: f.get('full_name'), student_id, email: changedId && student_id ? idToEmail(student_id) : undefined })
      toast.success('Saved.')
      onSaved()
    } catch (err) { toast.error(err.message) }
    setBusy(false)
  }

  return (
    <Modal title="Edit member" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name"><input name="full_name" required defaultValue={member.full_name} className={inputClass} autoFocus /></Field>
        <Field label="Student ID" hint="This is also their login. If you change it, they must sign in with the new ID. Their password stays the same.">
          <input name="student_id" defaultValue={member.student_id || ''} className={inputClass} placeholder="262-50-001" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>Save</Button>
        </div>
      </form>
    </Modal>
  )
}

function AddMembers({ onClose, onDone }) {
  const toast = useToast()
  const [text, setText] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('member')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  async function submit(e) {
    e.preventDefault()
    const list = parseLines(text)
    if (!list.length) return toast.error('Add at least one member.')
    setBusy(true)
    const created = []
    const failed = []
    try {
      for (let i = 0; i < list.length; i += CHUNK) {
        setProgress(`Creating ${Math.min(i + CHUNK, list.length)} of ${list.length}…`)
        const { results } = await membersApi({ action: 'create', members: list.slice(i, i + CHUNK), defaultPassword: password || undefined, role })
        for (const r of results) (r.ok ? created : failed).push(r)
      }
    } catch (err) {
      toast.error(err.message)
    }
    setBusy(false)
    if (failed.length) toast.error(`${failed.length} not created: ${failed.slice(0, 3).map(f => `${f.email || f.full_name || 'row'} (${f.error})`).join('; ')}${failed.length > 3 ? '…' : ''}`)
    if (created.length) { toast.success(`${created.length} account${created.length === 1 ? '' : 's'} created.`); onDone(created) }
    else if (!failed.length) onClose()
  }

  return (
    <Modal title="Add members" onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <Field label="One person per line" hint="Format: Full name, student ID. Members sign in with the student ID. You can paste straight from a spreadsheet.">
          <textarea rows={7} required value={text} onChange={e => setText(e.target.value)} className={`${inputClass} font-mono text-sm`} placeholder={'Rahim Uddin, 262-50-001\nSadia Akter, 262-50-002'} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Role for these accounts">
            <select value={role} onChange={e => setRole(e.target.value)} className={inputClass}>
              <option value="member">Member</option>
              <option value="co_cr">Co-CR</option>
            </select>
          </Field>
          <Field label="Same password for everyone (optional)" hint="Leave empty for a random password each.">
            <input value={password} onChange={e => setPassword(e.target.value)} minLength={6} className={inputClass} placeholder="At least 6 characters" />
          </Field>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          {progress && busy && <span className="text-sm text-ink-soft">{progress}</span>}
          <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>Create logins</Button>
        </div>
      </form>
    </Modal>
  )
}

function Credentials({ title, rows, onClose }) {
  const toast = useToast()
  const idOf = r => r.student_id || r.email
  const asText = rows.map(r => `${r.full_name}\t${idOf(r)}\t${r.password}`).join('\n')

  async function copy() {
    try { await navigator.clipboard.writeText(asText); toast.success('Copied. Paste into a spreadsheet or chat.') }
    catch { toast.error('Copy failed. Select the table and copy it manually.') }
  }
  function csv() {
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`
    const body = ['Name,Student ID,Password', ...rows.map(r => [r.full_name, idOf(r), r.password].map(esc).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }))
    a.download = 'ice-hub-logins.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <Modal title={title} onClose={onClose} wide>
      <p className="mb-3 rounded-lg bg-amber-tint px-3 py-2 text-sm text-amber">Passwords are shown only now. Copy or download them before closing this window.</p>
      <div className="max-h-72 overflow-auto rounded-lg border border-line">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-paper text-ink-soft"><tr><th className="px-3 py-2 font-medium">Name</th><th className="px-3 py-2 font-medium">Student ID</th><th className="px-3 py-2 font-medium">Password</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map(r => <tr key={r.email}><td className="px-3 py-2">{r.full_name}</td><td className="px-3 py-2">{idOf(r)}</td><td className="px-3 py-2 font-mono">{r.password}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={copy}><Copy size={16} />Copy all</Button>
        <Button variant="secondary" onClick={csv}><Download size={16} />Download CSV</Button>
        <Button onClick={onClose}>Done</Button>
      </div>
    </Modal>
  )
}
