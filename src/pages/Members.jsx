import { useCallback, useEffect, useState } from 'react'
import { Copy, Download, KeyRound, ShieldCheck, ShieldOff, Trash2, UserPlus } from 'lucide-react'
import { membersApi, supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { fmtDate } from '../lib/format'
import { idToEmail } from '../lib/config'
import { Badge, Button, EmptyState, Field, Modal, Spinner, inputClass, useToast } from '../components/ui'

const CHUNK = 20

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
  const toggleRole = m => run('set-role', { userId: m.id, role: m.role === 'cr' ? 'member' : 'cr' }, m.role === 'cr' ? `${m.full_name} is now a member.` : `${m.full_name} is now a CR.`)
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
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Members</h1>
          <p className="mt-1 text-ink-soft">Create logins for your batch. Share each student ID and password with the member.</p>
        </div>
        <Button variant="signal" onClick={() => setAdding(true)}><UserPlus size={18} />Add members</Button>
      </div>

      {members === null ? <Spinner label="Loading members…" /> : members.length === 0 ? (
        <EmptyState title="No members yet" />
      ) : (
        <>
          <input className={`${inputClass} mb-3 max-w-xs`} placeholder="Search name or student ID" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search members" />
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-paper text-ink-soft">
                <tr><th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Student ID</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Added</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map(m => {
                  const self = m.id === session.user.id
                  return (
                    <tr key={m.id}>
                      <td className="px-4 py-3"><div className="font-medium">{m.full_name}{self && <span className="ml-2 text-xs text-signal-dark">You</span>}</div></td>
                      <td className="px-4 py-3 text-ink-soft">{m.student_id || m.email}</td>
                      <td className="px-4 py-3"><Badge tone={m.role === 'cr' ? 'signal' : 'neutral'}>{m.role === 'cr' ? 'CR' : 'Member'}</Badge></td>
                      <td className="px-4 py-3 text-ink-soft">{fmtDate(m.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" className="!px-2 !py-1.5" onClick={() => resetPassword(m)} title="Reset password" aria-label={`Reset password for ${m.full_name}`}><KeyRound size={16} /></Button>
                          {!self && <>
                            <Button variant="ghost" className="!px-2 !py-1.5" onClick={() => toggleRole(m)} title={m.role === 'cr' ? 'Make member' : 'Make CR'} aria-label={m.role === 'cr' ? `Make ${m.full_name} a member` : `Make ${m.full_name} a CR`}>{m.role === 'cr' ? <ShieldOff size={16} /> : <ShieldCheck size={16} />}</Button>
                            <Button variant="ghost" className="!px-2 !py-1.5 text-danger" onClick={() => remove(m)} title="Delete" aria-label={`Delete ${m.full_name}`}><Trash2 size={16} /></Button>
                          </>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {shown.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-ink-soft">No matches.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {adding && <AddMembers onClose={() => setAdding(false)} onDone={rows => { setAdding(false); load(); if (rows) setCredentials({ title: 'Share these logins', rows }) }} />}
      {credentials && <Credentials {...credentials} onClose={() => setCredentials(null)} />}
    </div>
  )
}

function AddMembers({ onClose, onDone }) {
  const toast = useToast()
  const [text, setText] = useState('')
  const [password, setPassword] = useState('')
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
        const { results } = await membersApi({ action: 'create', members: list.slice(i, i + CHUNK), defaultPassword: password || undefined })
        for (const r of results) (r.ok ? created : failed).push(r)
      }
    } catch (err) {
      toast.error(err.message)
    }
    setBusy(false)
    if (failed.length) toast.error(`${failed.length} not created: ${failed.slice(0, 3).map(f => `${f.email || f.full_name || 'row'} (${f.error})`).join('; ')}${failed.length > 3 ? '…' : ''}`)
    if (created.length) { toast.success(`${created.length} member${created.length === 1 ? '' : 's'} created.`); onDone(created) }
    else if (!failed.length) onClose()
  }

  return (
    <Modal title="Add members" onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <Field label="One member per line" hint="Format: Full name, student ID. Members sign in with the student ID. You can paste straight from a spreadsheet.">
          <textarea rows={8} required value={text} onChange={e => setText(e.target.value)} className={`${inputClass} font-mono text-sm`} placeholder={'Rahim Uddin, 262-50-001\nSadia Akter, 262-50-002'} />
        </Field>
        <Field label="Same password for everyone (optional)" hint="Leave empty to give each member a different random password. Members cannot change it themselves, so ask the CR to reset it if forgotten.">
          <input value={password} onChange={e => setPassword(e.target.value)} minLength={6} className={inputClass} placeholder="At least 6 characters" />
        </Field>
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
