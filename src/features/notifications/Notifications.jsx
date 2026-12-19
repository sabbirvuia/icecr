/**
 * Notifications page: a chat-style feed of announcements from the CRs.
 * Oldest at the top, newest at the bottom, grouped by day, with a "New" divider where the
 * unread ones start. CR / Co-CR also see a composer at the bottom (and edit/delete on each message).
 * Everyone else can only read.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Pencil, Send, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { pushApi } from '@/lib/api'
import { roleLabel } from '@/lib/roles'
import { dayKey, dayLabel } from '@/lib/schedule'
import { fmtClock } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { Button, EmptyState, Spinner, inputClass, useToast } from '@/components/ui'
import { useNotifications } from './NotificationsContext'
import AnnouncementForm from './AnnouncementForm'
import Linkified from './Linkified'
import { PushPrompt } from './PushToggle'

/** Message box for CR / Co-CR. Saves the announcement, then asks the server to push an alert. */
function Composer({ onPosted }) {
  const { session } = useAuth()
  const toast = useToast()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [withTitle, setWithTitle] = useState(false)
  const [busy, setBusy] = useState(false)

  async function send(e) {
    e?.preventDefault()
    const text = body.trim()
    if (!text || busy) return
    setBusy(true)
    const { data, error } = await supabase
      .from('announcements')
      .insert({ title: title.trim() || null, body: text, created_by: session.user.id })
      .select('id')
      .single()
    if (error) { setBusy(false); return toast.error(error.message) }

    setTitle(''); setBody(''); setWithTitle(false)
    onPosted()

    // The push alert is best effort: the announcement is already saved and visible to everyone.
    try {
      const res = await pushApi({ action: 'send', announcementId: data.id })
      toast.success(res.sent ? `Posted. Push alert sent to ${res.sent} device${res.sent === 1 ? '' : 's'}.` : 'Announcement posted.')
    } catch (err) {
      toast.error(`Posted, but the push alert failed: ${err.message}`)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={send} className="sticky bottom-3 z-10 mt-4 rounded-2xl border border-blue-100 bg-white p-3 shadow-lg shadow-blue-950/10">
      {withTitle && (
        <input value={title} onChange={e => setTitle(e.target.value)} maxLength={120} placeholder="Title (optional)" aria-label="Title"
          className={`${inputClass} mb-2 py-2`} />
      )}
      <div className="flex items-end gap-2">
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={2} maxLength={2000} aria-label="Announcement message"
          placeholder="Write an announcement for the whole batch…"
          onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(e) }}
          className={`${inputClass} max-h-40 min-h-12 resize-y py-2.5`} />
        <Button type="submit" variant="signal" busy={busy} disabled={!body.trim()} aria-label="Post announcement" className="h-12 shrink-0 px-4!">
          <Send size={18} />
        </Button>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-ink-soft">
        <button type="button" onClick={() => setWithTitle(v => !v)} className="font-medium text-signal-dark hover:underline">
          {withTitle ? 'Remove title' : 'Add a title'}
        </button>
        <span className="hidden sm:inline">Ctrl + Enter to post · {body.length}/2000</span>
      </div>
    </form>
  )
}

/** One announcement, drawn like a received chat message. */
function Bubble({ item, canManage, onEdit, onDelete }) {
  return (
    <li className="flex">
      <article className="max-w-[94%] rounded-2xl rounded-tl-md border border-blue-100 bg-white px-4 py-3 shadow-sm sm:max-w-[82%]">
        <p className="flex flex-wrap items-center gap-x-2 text-xs">
          <span className="font-bold text-signal-dark">{item.author?.full_name || 'CR'}</span>
          <span className="text-ink-soft">{roleLabel(item.author?.role)}</span>
        </p>
        {item.title && <h3 className="mt-1 font-display text-base font-bold leading-snug">{item.title}</h3>}
        <p className="mt-1 whitespace-pre-line break-words text-[15px] leading-6"><Linkified text={item.body} /></p>
        <div className="mt-2 flex items-center justify-end gap-2 text-[11px] text-ink-soft">
          {item.edited_at && <span>edited</span>}
          <span>{fmtClock(item.created_at)}</span>
          {canManage && (
            <>
              <button onClick={() => onEdit(item)} aria-label="Edit announcement" className="rounded p-1 hover:bg-ink/5"><Pencil size={13} /></button>
              <button onClick={() => onDelete(item)} aria-label="Delete announcement" className="rounded p-1 text-danger hover:bg-danger-tint"><Trash2 size={13} /></button>
            </>
          )}
        </div>
      </article>
    </li>
  )
}

export default function Notifications() {
  const { session, isCR } = useAuth()
  const toast = useToast()
  const { items, error, unreadCount, readSince, markAllRead, reload } = useNotifications()
  const uid = session.user.id
  const [editing, setEditing] = useState(null)
  const [cutoff, setCutoff] = useState(null)
  const dividerRef = useRef(null)
  const endRef = useRef(null)
  const scrolled = useRef(false)

  // Remember what was unread when the page opened (so the "New" divider survives marking as read),
  // then mark everything read. Also covers messages that arrive while the page is open.
  useEffect(() => {
    if (!items) return
    setCutoff(c => c ?? readSince)
    if (unreadCount > 0 && document.visibilityState === 'visible') markAllRead()
  }, [items, unreadCount, readSince, markAllRead])

  // First paint: jump to the first unread message, or to the newest one.
  useEffect(() => {
    if (!items || scrolled.current) return
    scrolled.current = true
    requestAnimationFrame(() => {
      const target = dividerRef.current ?? endRef.current
      target?.scrollIntoView({ block: dividerRef.current ? 'center' : 'end' })
    })
  }, [items])

  const divider = cutoff ?? readSince
  const { feed, newCount } = useMemo(() => {
    const out = []
    let lastDay = ''
    let placed = false
    let count = 0
    for (const it of items ?? []) {
      const d = new Date(it.created_at)
      const k = dayKey(d)
      if (k !== lastDay) { out.push({ type: 'day', key: `d${k}`, date: d }); lastDay = k }
      const isNew = it.created_by !== uid && Date.parse(it.created_at) > divider
      if (isNew) count++
      if (isNew && !placed) { out.push({ type: 'new', key: 'new' }); placed = true }
      out.push({ type: 'item', key: it.id, item: it })
    }
    return { feed: out, newCount: count }
  }, [items, uid, divider])

  async function remove(item) {
    if (!window.confirm('Delete this announcement for everyone?')) return
    const { error: delError } = await supabase.from('announcements').delete().eq('id', item.id)
    if (delError) return toast.error(delError.message)
    toast.success('Announcement deleted.')
    reload()
  }

  async function afterPost() {
    await reload()
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 120)
  }

  const missingSetup = /schema cache|does not exist|relation/i.test(error)

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5">
        <h1 className="font-display text-3xl font-bold">Notifications</h1>
        <p className="mt-1 text-ink-soft">{isCR ? 'Post announcements for the whole batch. Everyone sees them here.' : 'Announcements from your CRs.'}</p>
      </div>

      <PushPrompt />

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-danger-tint px-4 py-3 text-sm text-danger">
          Could not load announcements: {error}
          {missingSetup && ' Run supabase/schema-v5.sql in the Supabase SQL Editor, then reload.'}
        </p>
      )}

      {items === null ? (
        <Spinner label="Loading notifications…" />
      ) : items.length === 0 && !error ? (
        <EmptyState title="No announcements yet">
          {isCR ? 'Write the first one below. Members get a popup and, if they turned it on, a push alert.' : 'When a CR posts something, it shows up here.'}
        </EmptyState>
      ) : (
        <ol className="space-y-2 rounded-3xl border border-blue-100/80 bg-blue-50/50 p-3 sm:p-5" aria-label="Announcements">
          {items.length >= 100 && <li className="pb-2 text-center text-xs text-ink-soft">Showing the latest 100 announcements.</li>}
          {feed.map(row =>
            row.type === 'day' ? (
              <li key={row.key} className="flex justify-center py-2">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-soft shadow-sm">{dayLabel(row.date)}</span>
              </li>
            ) : row.type === 'new' ? (
              <li key={row.key} ref={dividerRef} className="flex items-center gap-3 py-1 text-xs font-bold text-signal-dark">
                <span className="h-px flex-1 bg-signal/30" />
                <span className="inline-flex items-center gap-1"><Bell size={12} />{newCount} new</span>
                <span className="h-px flex-1 bg-signal/30" />
              </li>
            ) : (
              <Bubble key={row.key} item={row.item} canManage={isCR} onEdit={setEditing} onDelete={remove} />
            ),
          )}
        </ol>
      )}

      <div ref={endRef} className="scroll-mb-40" />
      {isCR && <Composer onPosted={afterPost} />}
      {editing && <AnnouncementForm announcement={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload() }} />}
    </div>
  )
}
