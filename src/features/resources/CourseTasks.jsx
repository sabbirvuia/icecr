/**
 * Assignments (theory courses) or lab reports (lab courses) of a course.
 * They are rows in `events` with kind assignment / lab_report; uploads happen on the event page.
 */
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, ChevronRight, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { eventState, fmtDateTime } from '@/lib/format'
import { Badge, Button, EmptyState, Spinner, useToast } from '@/components/ui'
import EventForm from '@/features/events/EventForm'

/** Assignments (theory courses) or lab reports (lab courses): the upload system, per course. */
export default function CourseTasks({ course, isCR }) {
  const { session } = useAuth()
  const toast = useToast()
  const kind = course.type === 'lab' ? 'lab_report' : 'assignment'
  const noun = course.type === 'lab' ? 'lab report' : 'assignment'
  const [events, setEvents] = useState(null)
  const [subs, setSubs] = useState([])
  const [memberCount, setMemberCount] = useState(0)
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    const ev = await supabase.from('events').select('*').eq('course_id', course.id).eq('kind', kind).order('created_at', { ascending: false })
    if (ev.error) { toast.error(ev.error.message); setEvents([]); return }
    setEvents(ev.data)
    const ids = ev.data.map(e => e.id)
    if (ids.length) {
      const sb = await supabase.from('submissions').select('event_id, member_id').in('event_id', ids)
      setSubs(sb.data || [])
    } else setSubs([])
    if (isCR) {
      const pr = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'member')
      setMemberCount(pr.count || 0)
    }
  }, [course.id, kind, isCR, toast])
  useEffect(() => { load() }, [load])

  if (events === null) return <Spinner label="Loading…" />
  return (
    <div>
      {isCR && <div className="mb-4 flex justify-end"><Button variant="signal" onClick={() => setCreating(true)}><Plus size={18} />New {noun}</Button></div>}
      {events.length === 0 ? (
        <EmptyState title={`No ${noun}s yet`}>{isCR ? `Create a ${noun} with a deadline. Members upload their file to it.` : `Nothing to submit right now.`}</EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {events.map(ev => {
            const st = eventState(ev)
            const mine = subs.some(s => s.event_id === ev.id && s.member_id === session.user.id)
            const done = subs.filter(s => s.event_id === ev.id).length
            return (
              <li key={ev.id}>
                <Link to={`/events/${ev.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-paper">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold">{ev.title}</h3>
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {isCR ? <Badge tone="signal">{done} / {memberCount} submitted</Badge> : <Badge tone={mine ? 'ok' : 'warn'}>{mine ? 'Submitted' : 'Not submitted'}</Badge>}
                    </div>
                    {ev.description && <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{ev.description}</p>}
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-soft"><CalendarClock size={14} />{ev.deadline ? `Deadline ${fmtDateTime(ev.deadline)}` : 'No deadline'}</p>
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-ink-soft" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      {creating && <EventForm fixed={{ course_id: course.id, kind }} onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load() }} />}
    </div>
  )
}
