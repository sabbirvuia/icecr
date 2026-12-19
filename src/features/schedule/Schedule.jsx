/**
 * Schedule page: Upcoming list, Calendar and weekly Routine, filterable by course.
 * Shows schedule_items plus the deadlines of assignments, lab reports and presentations (events).
 * CR / Co-CR can add, edit and delete items and routine slots.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { TYPES, buildEntries, dayKey, dayLabel, fmtTime, startOfToday } from '@/lib/schedule'
import { Button, Chip, EmptyState, Spinner, Tabs, useToast } from '@/components/ui'
import ScheduleList from './ScheduleList'
import ScheduleForm from './ScheduleForm'
import RoutineForm, { WEEKDAYS } from './RoutineForm'

const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5] // Saturday first

function MonthGrid({ month, entries, picked, onPick }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const byDay = {}
  for (const e of entries) (byDay[dayKey(e.date)] ||= []).push(e)
  const todayKey = dayKey(new Date())

  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="mb-3 grid grid-cols-7 text-center text-xs font-medium text-ink-soft">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i} className="py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((n, i) => {
          if (!n) return <div key={i} />
          const key = dayKey(new Date(month.getFullYear(), month.getMonth(), n))
          const list = byDay[key] || []
          const active = picked === key
          return (
            <button key={i} onClick={() => onPick(key)} aria-label={`${n}, ${list.length} item${list.length === 1 ? '' : 's'}`}
              className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-lg text-sm transition-colors ${active ? 'bg-ink text-white' : 'hover:bg-paper'} ${key === todayKey && !active ? 'ring-1 ring-signal' : ''}`}>
              <span>{n}</span>
              <span className="flex h-1.5 gap-0.5">{list.slice(0, 3).map((e, k) => <span key={k} className={`size-1.5 rounded-full ${TYPES[e.type]?.dot || 'bg-slate-400'}`} />)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}


function Routine({ slots, courseById, isCR, onDelete }) {
  const byDay = {}

  for (const s of slots) {
    (byDay[s.weekday] ||= []).push(s)
  }

  const days = WEEK_ORDER.filter(d => byDay[d])

  if (!days.length) {
    return (
      <EmptyState title="No routine yet">
        {isCR
          ? 'Add the weekly class slots for this semester.'
          : 'Your CR has not added the class routine yet.'}
      </EmptyState>
    )
  }

  const today = new Date().getDay()

  const getDuration = (start, end) => {
    const toMinutes = time => {
      const [hours, minutes] = time.split(':').map(Number)
      return hours * 60 + minutes
    }

    const minutes = toMinutes(end) - toMinutes(start)
    const hours = Math.floor(minutes / 60)
    const remaining = minutes % 60

    if (hours && remaining) return `${hours}h ${remaining}m`
    if (hours) return `${hours}h`
    return `${remaining}m`
  }

  const courseColors = [
    'bg-blue-50 text-blue-700 ring-blue-200',
    'bg-violet-50 text-violet-700 ring-violet-200',
    'bg-emerald-50 text-emerald-700 ring-emerald-200',
    'bg-amber-50 text-amber-700 ring-amber-200',
    'bg-rose-50 text-rose-700 ring-rose-200',
    'bg-cyan-50 text-cyan-700 ring-cyan-200',
    'bg-indigo-50 text-indigo-700 ring-indigo-200',
    'bg-orange-50 text-orange-700 ring-orange-200',
  ]

  const getCourseColor = code => {
    if (!code) return courseColors[0]

    const hash = [...code].reduce(
      (total, char) => total + char.charCodeAt(0),
      0
    )

    return courseColors[hash % courseColors.length]
  }

  return (
    <div className="space-y-6">
      {days.map(d => {
        const isToday = d === today
        const daySlots = [...byDay[d]].sort((a, b) =>
          a.start_time.localeCompare(b.start_time)
        )

        return (
          <section key={d} aria-label={WEEKDAYS[d]}>
            {/* Day heading */}
            <div className="mb-3 flex items-center justify-between">
              <h3
                className={`text-sm font-bold ${
                  isToday ? 'text-signal-dark' : 'text-ink'
                }`}
              >
                {WEEKDAYS[d]}
              </h3>

              <div className="flex items-center gap-2">
                {isToday && (
                  <span className="rounded-full bg-signal-tint px-2.5 py-1 text-[10px] font-semibold text-signal-dark">
                    Today
                  </span>
                )}
                <span className="text-xs text-ink-soft">
                  {daySlots.length} {daySlots.length === 1 ? 'class' : 'classes'}
                </span>
              </div>
            </div>

            {/* Classes */}
            <div className="space-y-2">
              {daySlots.map(s => {
                const c = courseById[s.course_id]
                const courseCode = c?.code || 'COURSE'
                const courseTitle = c?.title || 'Course'
                const duration = getDuration(s.start_time, s.end_time)

                return (
                  <div
                    key={s.id}
                    className="group flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-3 transition-all hover:border-slate-300 hover:shadow-sm sm:gap-4 sm:px-4"
                  >
                    {/* Time */}
                    
{/* Time */}
<div className="w-28 shrink-0 space-y-1.5 sm:w-32">
  <div className="flex items-center gap-1.5">
    <span className="rounded bg-emerald-50 px-1 py-0.5 text-[9px] font-bold text-emerald-700">
      IN
    </span>
    <span className="text-xs font-semibold tabular-nums text-ink">
      {fmtTime(s.start_time)}
    </span>
  </div>

  <div className="flex items-center gap-1.5">
    <span className="rounded bg-rose-50 px-1 py-0.5 text-[9px] font-bold text-rose-700">
      OUT
    </span>
    <span className="text-xs font-semibold tabular-nums text-ink">
      {fmtTime(s.end_time)}
    </span>
  </div>

  <span className="inline-block text-[10px] font-medium text-ink-soft">
    {duration}
  </span>
</div>


                    {/* Course information */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Course code with clickable/hoverable title */}
                        <details className="group/course relative">
                          <summary
                            className={`inline-flex cursor-pointer list-none items-center rounded-md px-2.5 py-1 text-xs font-bold ring-1 ring-inset transition hover:brightness-95 [&::-webkit-details-marker]:hidden ${getCourseColor(courseCode)}`}
                            title={courseTitle}
                          >
                            {courseCode}
                          </summary>

                          {/* Course title tooltip */}
                          <div className="absolute bottom-full left-0 z-20 mb-2 hidden min-w-48 max-w-64 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-ink shadow-lg group-hover/course:block group-focus-within/course:block group-open/course:block">
                            {courseTitle}
                          </div>
                        </details>

                        {s.room && (
                          <span className="truncate text-xs text-ink-soft">
                            Room {s.room} •
                          </span>
                        )}
                        {s.teacher_ini && (
                          <span className="truncate text-xs text-ink-soft">
                            Faculty: {s.teacher_ini}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* CR action */}
                    {isCR && (
                      <button
                        type="button"
                        onClick={() => onDelete(s)}
                        className="shrink-0 rounded-lg p-2 text-ink-soft transition hover:bg-danger-tint hover:text-danger"
                        aria-label={`Remove ${courseCode} class`}
                        title="Remove class"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}


export default function Schedule() {
  const { isCR } = useAuth()
  const toast = useToast()
  const [data, setData] = useState(null)
  const [view, setView] = useState('upcoming')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState(null)
  const [slotForm, setSlotForm] = useState(false)
  const [showPast, setShowPast] = useState(false)
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [picked, setPicked] = useState(() => dayKey(new Date()))

  const load = useCallback(async () => {
    const [b, c, it, ev, rs] = await Promise.all([
      supabase.from('batches').select('*').maybeSingle(),
      supabase.from('courses').select('*').order('title'),
      supabase.from('schedule_items').select('*'),
      supabase.from('events').select('id,title,deadline,status,kind,course_id').not('deadline', 'is', null),
      supabase.from('routine_slots').select('*'),
    ])
    const err = [b, c, it, ev, rs].find(r => r.error)
    if (err) toast.error(`Could not load the schedule: ${err.error.message}`)
    setData({ batch: b.data, courses: c.data || [], items: it.data || [], events: ev.data || [], slots: rs.data || [] })
  }, [toast])
  useEffect(() => { load() }, [load])

  const derived = useMemo(() => {
    if (!data) return null
    const current = data.batch?.current_semester
    const courses = data.courses.filter(c => c.semester_no === current)
    const ids = new Set(courses.map(c => c.id))
    const courseById = Object.fromEntries(data.courses.map(c => [c.id, c]))
    const ok = cid => !cid || ids.has(cid)
    const match = cid => filter === 'all' || cid === filter
    const entries = buildEntries(data.items.filter(i => ok(i.course_id)), data.events.filter(e => ok(e.course_id)))
      .filter(e => match(e.courseId))
    const slots = data.slots.filter(s => ids.has(s.course_id) && match(s.course_id))
    return { current, courses, courseById, entries, slots }
  }, [data, filter])

  async function removeItem(entry) {
    if (!window.confirm(`Delete "${entry.title}"?`)) return
    const { error } = await supabase.from('schedule_items').delete().eq('id', entry.id)
    if (error) return toast.error(error.message)
    load()
  }
  async function removeSlot(slot) {
    if (!window.confirm('Remove this class from the routine?')) return
    const { error } = await supabase.from('routine_slots').delete().eq('id', slot.id)
    if (error) return toast.error(error.message)
    load()
  }

  if (!derived) return <Spinner label="Loading schedule…" />
  const { current, courses, courseById, entries, slots } = derived
  const today = startOfToday()
  const upcoming = entries.filter(e => e.date >= today)
  const past = entries.filter(e => e.date < today).reverse()
  const dayEntries = entries.filter(e => dayKey(e.date) === picked)

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Schedule</h1>
          <p className="mt-1 text-ink-soft">{current ? `Semester ${current} · ` : ''}quizzes, exams, deadlines and class routine.</p>
        </div>
        {isCR && (view === 'routine'
          ? <Button variant="signal" onClick={() => setSlotForm(true)} disabled={!courses.length}><Plus size={18} />Add class</Button>
          : <Button variant="signal" onClick={() => setForm('new')}><Plus size={18} />Add to schedule</Button>)}
      </div>

      <Tabs value={view} onChange={setView} className="mb-4" tabs={[{ id: 'upcoming', label: 'Upcoming' }, { id: 'calendar', label: 'Calendar' }, { id: 'routine', label: 'Routine' }]} />

      {courses.length > 0 && (
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filter by course">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>All courses</Chip>
          {courses.map(c => <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>{c.code || c.title}</Chip>)}
        </div>
      )}

      {view === 'upcoming' && (
        <>
          {upcoming.length === 0
            ? <EmptyState title="Nothing coming up" action={isCR && <Button variant="signal" onClick={() => setForm('new')}><Plus size={18} />Add the first item</Button>}>
                {isCR ? 'Add quizzes, vivas, exams and notes. Members see them here instead of scrolling through chat.' : 'No quizzes, exams or deadlines are scheduled right now.'}
              </EmptyState>
            : <ScheduleList entries={upcoming} courseById={courseById} isCR={isCR} onEdit={e => setForm(e.raw)} onDelete={removeItem} />}
          {past.length > 0 && (
            <div className="mt-8">
              <button onClick={() => setShowPast(s => !s)} className="text-sm font-medium text-ink-soft underline-offset-2 hover:underline">{showPast ? 'Hide' : 'Show'} past ({past.length})</button>
              {showPast && <div className="mt-4 opacity-70"><ScheduleList entries={past} courseById={courseById} isCR={isCR} onEdit={e => setForm(e.raw)} onDelete={removeItem} /></div>}
            </div>
          )}
        </>
      )}

      {view === 'calendar' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
            <div className="flex gap-1">
              <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))} className="rounded-lg border border-line bg-white p-2 hover:bg-paper" aria-label="Previous month"><ChevronLeft size={18} /></button>
              <Button variant="secondary" className="py-2!" onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setPicked(dayKey(d)) }}>Today</Button>
              <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))} className="rounded-lg border border-line bg-white p-2 hover:bg-paper" aria-label="Next month"><ChevronRight size={18} /></button>
            </div>
          </div>
          <MonthGrid month={month} entries={entries} picked={picked} onPick={setPicked} />
          {dayEntries.length === 0
            ? <p className="rounded-xl bg-ink/5 px-4 py-3 text-sm text-ink-soft">Nothing on {dayLabel(new Date(picked + 'T00:00:00'))}.</p>
            : <ScheduleList entries={dayEntries} courseById={courseById} isCR={isCR} onEdit={e => setForm(e.raw)} onDelete={removeItem} />}
        </div>
      )}

      {view === 'routine' && <Routine slots={slots} courseById={courseById} isCR={isCR} onDelete={removeSlot} />}

      {form && <ScheduleForm item={form === 'new' ? null : form} courses={courses} defaultCourse={filter !== 'all' ? filter : ''} onClose={() => setForm(null)} onSaved={() => { setForm(null); load() }} />}
      {slotForm && <RoutineForm courses={courses} onClose={() => setSlotForm(false)} onSaved={() => { setSlotForm(false); load() }} />}
    </div>
  )
}
