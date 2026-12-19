/**
 * Upload page for presentations, assignments and lab reports.
 * A member uploads or replaces their own file until the deadline and sees only their own.
 * CR / Co-CR also see every submission and who has not submitted, and can close or delete the event.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarClock, CloudUpload, Download, Eye, FileText, Lock, Pencil, RefreshCw, Trash2, Unlock } from 'lucide-react'
import { BUCKET, MAX_FILE_SIZE, supabase } from '@/lib/supabase'
import { canPreview, checkFile, downloadFile, safeName } from '@/lib/files'
import FileViewer from '@/components/files/FileViewer'
import { useAuth } from '@/context/AuthContext'
import { eventState, fmtDateTime, fmtSize } from '@/lib/format'
import { Badge, Button, EmptyState, Spinner, inputClass, useToast } from '@/components/ui'
import EventForm from './EventForm'

export default function EventDetail() {
  const { id } = useParams()
  const { session, isCR } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const fileInput = useRef(null)

  const [event, setEvent] = useState(undefined) // undefined = loading, null = not found
  const [subs, setSubs] = useState([])
  const [people, setPeople] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [editing, setEditing] = useState(false)
  const [query, setQuery] = useState('')
  const [viewing, setViewing] = useState(null)

  const uid = session.user.id

  const load = useCallback(async () => {
    const [ev, sb, pr] = await Promise.all([
      supabase.from('events').select('*').eq('id', id).maybeSingle(),
      supabase.from('submissions').select('*').eq('event_id', id).order('uploaded_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, student_id, role').order('full_name'),
    ])
    const err = ev.error || sb.error || pr.error
    if (err) toast.error(`Could not load this event: ${err.message}`)
    setEvent(ev.data ?? null)
    setSubs(sb.data || [])
    setPeople(pr.data || [])
  }, [id, toast])

  useEffect(() => { load() }, [load])

  const byId = useMemo(() => Object.fromEntries(people.map(p => [p.id, p])), [people])
  const mine = subs.find(s => s.member_id === uid)
  const state = event ? eventState(event) : null

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return subs.filter(s => {
      if (!q) return true
      const p = byId[s.member_id]
      return [p?.full_name, p?.student_id, s.file_name].some(v => v?.toLowerCase().includes(q))
    })
  }, [subs, byId, query])

  const missing = useMemo(() => {
    const done = new Set(subs.map(s => s.member_id))
    return people.filter(p => p.role === 'member' && !done.has(p.id))
  }, [people, subs])

  async function upload(file) {
    if (!file) return
    const problem = checkFile(file, MAX_FILE_SIZE)
    if (problem) return toast.error(problem)

    setUploading(true)
    const path = `${id}/${uid}/${Date.now()}-${safeName(file.name)}`
    const oldPath = mine?.storage_path

    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false })
    if (up.error) { setUploading(false); return toast.error(`Upload failed: ${up.error.message}`) }

    const { error } = await supabase.from('submissions').upsert(
      { event_id: id, member_id: uid, file_name: file.name, storage_path: path, file_size: file.size, uploaded_at: new Date().toISOString() },
      { onConflict: 'event_id,member_id' },
    )
    if (error) {
      await supabase.storage.from(BUCKET).remove([path])
      setUploading(false)
      return toast.error(`Could not save your submission: ${error.message}`)
    }
    if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath])

    setUploading(false)
    toast.success(oldPath ? 'File replaced.' : 'Presentation uploaded.')
    load()
  }

  async function download(sub) {
    try { await downloadFile(BUCKET, sub.storage_path, sub.file_name) }
    catch (e) { toast.error(`Could not download: ${e.message}`) }
  }

  async function removeSub(sub, own) {
    const who = own ? 'your file' : `${byId[sub.member_id]?.full_name || 'this member'}'s file`
    if (!window.confirm(`Remove ${who} (${sub.file_name})?`)) return
    const { error } = await supabase.from('submissions').delete().eq('id', sub.id)
    if (error) return toast.error(error.message)
    await supabase.storage.from(BUCKET).remove([sub.storage_path])
    toast.success('File removed.')
    load()
  }

  async function toggleStatus() {
    const next = event.status === 'open' ? 'closed' : 'open'
    const { error } = await supabase.from('events').update({ status: next }).eq('id', id)
    if (error) return toast.error(error.message)
    toast.success(next === 'closed' ? 'Uploads closed.' : 'Uploads reopened.')
    load()
  }

  async function deleteEvent() {
    if (!window.confirm(`Delete "${event.title}" and all ${subs.length} uploaded file(s)? This cannot be undone.`)) return
    const paths = subs.map(s => s.storage_path)
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths)
    const { error } = await supabase.from('events').delete().eq('id', id)
    if (error) return toast.error(error.message)
    toast.success('Event deleted.')
    navigate(event.course_id ? `/resources/${event.course_id}` : '/events')
  }

  if (event === undefined) return <Spinner label="Loading event…" />
  if (event === null) {
    return (
      <EmptyState title="Event not found" action={<Link to="/events" className="text-sm font-medium text-signal-dark underline">Back to events</Link>}>
        It may have been deleted by your CR.
      </EmptyState>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to={event.course_id ? `/resources/${event.course_id}` : '/events'} className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={16} />{event.course_id ? 'Back to course' : 'All events'}</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold">{event.title}</h1>
              <Badge tone={state.tone}>{state.label}</Badge>
            </div>
            {event.description && <p className="mt-2 max-w-2xl whitespace-pre-line text-ink-soft">{event.description}</p>}
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft"><CalendarClock size={16} />{event.deadline ? `Deadline ${fmtDateTime(event.deadline)}` : 'No deadline'}</p>
          </div>
          {isCR && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={16} />Edit</Button>
              <Button variant="secondary" onClick={toggleStatus}>{event.status === 'open' ? <><Lock size={16} />Close uploads</> : <><Unlock size={16} />Reopen uploads</>}</Button>
              <Button variant="danger" onClick={deleteEvent}><Trash2 size={16} />Delete</Button>
            </div>
          )}
        </div>
      </div>

      {/* Your upload */}
      <section aria-labelledby="your-file">
        <h2 id="your-file" className="mb-3 font-display text-xl font-bold">{event.kind === 'presentation' ? 'Your presentation' : 'Your submission'}</h2>
        <input ref={fileInput} type="file" hidden
          onChange={e => { upload(e.target.files[0]); e.target.value = '' }} />

        {mine && (
          <div className="mb-3 flex flex-wrap items-center gap-4 rounded-xl border border-line bg-white p-4">
            <div className="grid size-11 place-items-center rounded-lg bg-signal-tint text-signal-dark"><FileText size={22} /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{mine.file_name}</p>
              <p className="text-sm text-ink-soft">{fmtSize(mine.file_size)} · uploaded {fmtDateTime(mine.uploaded_at)}</p>
            </div>
            <div className="flex gap-2">
              {canPreview(mine.file_name) && <Button variant="secondary" onClick={() => setViewing(mine)}><Eye size={16} />View</Button>}
              <Button variant="secondary" onClick={() => download(mine)}><Download size={16} />Download</Button>
              {!state.closed && <Button variant="danger" onClick={() => removeSub(mine, true)}><Trash2 size={16} />Remove</Button>}
            </div>
          </div>
        )}

        {state.closed ? (
          <p className="rounded-xl bg-ink/5 px-4 py-3 text-sm text-ink-soft">
            Uploads are closed for this event.{!mine && ' You did not upload a file. Ask your CR to reopen uploads if you need more time.'}
          </p>
        ) : (
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files[0]) }}
            className={`rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${dragging ? 'border-signal bg-signal-tint' : 'border-line bg-white'}`}
          >
            <CloudUpload size={30} className="mx-auto text-signal" />
            <p className="mt-2 font-medium">{mine ? 'Upload a new version' : 'Drop your file here'}</p>
            <p className="text-sm text-ink-soft">Any file type, up to {fmtSize(MAX_FILE_SIZE)}.{mine && ' The new file replaces your current one.'}</p>
            <Button variant="signal" className="mt-4" busy={uploading} onClick={() => fileInput.current.click()}>
              {mine ? <><RefreshCw size={16} />Replace file</> : <><CloudUpload size={16} />Choose file</>}
            </Button>
            {uploading && <p className="mt-3 text-sm text-ink-soft">Uploading. Keep this tab open until it finishes.</p>}
          </div>
        )}
      </section>

      {/* Everyone's uploads */}
      {isCR && (
      <section aria-labelledby="all-files">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="all-files" className="font-display text-xl font-bold">Submitted files <span className="text-ink-soft">({subs.length})</span></h2>
          {subs.length > 0 && <input className={`${inputClass} max-w-60`} placeholder="Search name, ID or file" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search submissions" />}
        </div>

        {subs.length === 0 ? (
          <EmptyState title="Nothing uploaded yet">Files appear here as soon as members upload them.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-b border-line bg-paper text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="px-4 py-3 font-medium">Uploaded</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map(s => {
                  const p = byId[s.member_id]
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{p?.full_name || 'Unknown'}{s.member_id === uid && <span className="ml-2 text-xs text-signal-dark">You</span>}</div>
                        {p?.student_id && <div className="text-xs text-ink-soft">{p.student_id}</div>}
                      </td>
                      <td className="px-4 py-3"><div className="max-w-64 truncate">{s.file_name}</div><div className="text-xs text-ink-soft">{fmtSize(s.file_size)}</div></td>
                      <td className="px-4 py-3 text-ink-soft">{fmtDateTime(s.uploaded_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {canPreview(s.file_name) && <Button variant="ghost" className="px-3! py-1.5!" onClick={() => setViewing(s)} aria-label={`View ${s.file_name}`}><Eye size={16} />View</Button>}
                          <Button variant="ghost" className="px-3! py-1.5!" onClick={() => download(s)} aria-label={`Download ${s.file_name}`}><Download size={16} />Download</Button>
                          {isCR && <Button variant="ghost" className="px-2! py-1.5! text-danger" onClick={() => removeSub(s, false)} aria-label="Remove file"><Trash2 size={16} /></Button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-soft">No matches for “{query}”.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
      )}

      {isCR && (
        <section aria-labelledby="missing">
          <h2 id="missing" className="mb-3 font-display text-xl font-bold">Not submitted yet <span className="text-ink-soft">({missing.length})</span></h2>
          {missing.length === 0 ? (
            <p className="rounded-xl bg-ok-tint px-4 py-3 text-sm text-ok">Every member has uploaded a file.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {missing.map(p => <li key={p.id} className="rounded-full border border-line bg-white px-3 py-1 text-sm">{p.full_name}{p.student_id && <span className="text-ink-soft"> · {p.student_id}</span>}</li>)}
            </ul>
          )}
        </section>
      )}

      {viewing && <FileViewer bucket={BUCKET} path={viewing.storage_path} name={viewing.file_name} onClose={() => setViewing(null)} />}
      {editing && <EventForm event={event} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); load() }} />}
    </div>
  )
}
