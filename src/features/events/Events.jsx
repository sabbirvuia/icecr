/**
 * Presentation events list: deadline, status, and (for CRs) how many members have submitted.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, ChevronRight, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { fmtDateTime, eventState } from '@/lib/format'
import { Badge, Button, EmptyState, Spinner, useToast } from '@/components/ui'
import EventForm from './EventForm'

export default function Events() {
  const { session, isCR } = useAuth()
  const toast = useToast()
  const [events, setEvents] = useState(null)
  const [subs, setSubs] = useState([])
  const [memberIds, setMemberIds] = useState([])
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    const [ev, sb, pr] = await Promise.all([
      supabase.from('events').select('*').eq('kind', 'presentation').order('created_at', { ascending: false }),
      supabase.from('submissions').select('event_id, member_id'),
      supabase.from('profiles').select('id').eq('role', 'member'),
    ])
    const err = ev.error || sb.error || pr.error
    if (err) { toast.error(`Could not load events: ${err.message}`); setEvents([]); return }
    setEvents(ev.data)
    setSubs(sb.data)
    setMemberIds(pr.data.map(p => p.id))
  }, [toast])

  useEffect(() => { load() }, [load])

  const stats = useMemo(() => {
    const members = new Set(memberIds)
    const byEvent = {}
    for (const s of subs) {
      const e = (byEvent[s.event_id] ||= { done: 0, mine: false })
      if (members.has(s.member_id)) e.done++
      if (s.member_id === session.user.id) e.mine = true
    }
    return byEvent
  }, [subs, memberIds, session.user.id])

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Presentation events</h1>
          <p className="mt-1 text-ink-soft">{isCR ? 'Create an event, then members upload their PPTX to it.' : 'Open an event to upload your presentation.'}</p>
        </div>
        {isCR && <Button variant="signal" onClick={() => setCreating(true)}><Plus size={18} />New event</Button>}
      </div>

      {events === null ? (
        <Spinner label="Loading events…" />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events yet"
          action={isCR && <Button variant="signal" onClick={() => setCreating(true)}><Plus size={18} />Create the first event</Button>}
        >
          {isCR ? 'Create an event with a deadline. Members will see it straight away.' : 'Your CR has not created an event yet. Check back soon.'}
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {events.map(ev => {
            const st = eventState(ev)
            const s = stats[ev.id] || { done: 0, mine: false }
            const total = memberIds.length
            const pct = total ? Math.min(100, Math.round((s.done / total) * 100)) : 0
            return (
              <li key={ev.id}>
                <Link to={`/events/${ev.id}`} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-paper">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold">{ev.title}</h2>
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {!isCR && <Badge tone={s.mine ? 'ok' : 'warn'}>{s.mine ? 'You uploaded' : 'Not uploaded'}</Badge>}
                    </div>
                    {ev.description && <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{ev.description}</p>}
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-soft">
                      <CalendarClock size={14} />{ev.deadline ? `Deadline ${fmtDateTime(ev.deadline)}` : 'No deadline'}
                    </p>
                  </div>
                  {isCR && (
                  <div className="hidden w-44 shrink-0 sm:block">
                    <div className="mb-1 flex justify-between text-xs text-ink-soft"><span>Submitted</span><span>{s.done} / {total}</span></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  )}
                  <ChevronRight size={18} className="shrink-0 text-ink-soft" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {creating && <EventForm onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load() }} />}
    </div>
  )
}
