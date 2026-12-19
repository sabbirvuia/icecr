/**
 * Resources page: semester switcher (1-12) and the course cards of the chosen semester.
 * The CR can set the current semester and add courses.
 */
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, FlaskConical, BookOpen, Plus, StepForward } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { Badge, Button, EmptyState, Spinner, useToast } from '@/components/ui'
import CourseForm from './CourseForm'

function CourseCard({ course }) {
  const classes = course.materials?.[0]?.count ?? 0
  const lab = course.type === 'lab'
  return (
    <Link to={`/resources/${course.id}`} className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 transition-colors hover:border-signal">
      <div className={`grid size-11 shrink-0 place-items-center rounded-lg ${lab ? 'bg-amber-tint text-amber' : 'bg-signal-tint text-signal-dark'}`}>
        {lab ? <FlaskConical size={22} /> : <BookOpen size={22} />}
      </div>
      <div className="min-w-0 flex-1">
        {course.code && <p className="text-xs font-medium text-ink-soft">{course.code}</p>}
        <h3 className="font-display text-lg font-bold leading-snug">{course.title}</h3>
        <p className="mt-1 text-sm text-ink-soft">{course.teacher || 'Teacher not set'}</p>
        <p className="mt-2 text-xs text-ink-soft">{classes} class{classes === 1 ? '' : 'es'} of material</p>
      </div>
      <ChevronRight size={18} className="mt-1 shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

export default function Resources() {
  const { isCR } = useAuth()
  const toast = useToast()
  const [batch, setBatch] = useState(null)
  const [courses, setCourses] = useState(null)
  const [sem, setSem] = useState(null)
  const [adding, setAdding] = useState(false)

  const load = useCallback(async () => {
    const [b, c] = await Promise.all([
      supabase.from('batches').select('*').maybeSingle(),
      supabase.from('courses').select('*, materials(count)').order('code', { nullsFirst: false }).order('title'),
    ])
    const err = b.error || c.error
    if (err) { toast.error(`Could not load courses: ${err.message}`); setCourses([]); return }
    setBatch(b.data)
    setCourses(c.data)
    setSem(s => s ?? b.data?.current_semester ?? 1)
  }, [toast])
  useEffect(() => { load() }, [load])

  async function setCurrent(n) {
    if (n === batch.current_semester) return
    if (!window.confirm(`Make Semester ${n} the current semester? All other semesters stay available in the archive.`)) return
    const { error } = await supabase.from('batches').update({ current_semester: n }).eq('id', batch.id)
    if (error) return toast.error(error.message)
    toast.success(`Semester ${n} is now current.`)
    setSem(n)
    load()
  }

  if (courses === null) return <Spinner label="Loading resources…" />
  if (!batch) return <EmptyState title="No batch found">Your account is not linked to a batch yet. Run supabase/schema-v3.sql in the SQL Editor.</EmptyState>

  const current = batch.current_semester
  const inSem = courses.filter(c => c.semester_no === sem)
  const theory = inSem.filter(c => c.type === 'theory')
  const lab = inSem.filter(c => c.type === 'lab')

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Resources</h1>
          <p className="mt-1 text-ink-soft">Class materials, assignments and lab reports, course by course.</p>
        </div>
        {isCR && (
          <div className="flex flex-wrap gap-2">
            <select aria-label="Set current semester" value={current} onChange={e => setCurrent(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm">
              {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>Current: Sem {n}</option>)}
            </select>
            {current < 12 && <Button variant="secondary" onClick={() => setCurrent(current + 1)}><StepForward size={16} />Start semester {current + 1}</Button>}
            <Button variant="signal" onClick={() => setAdding(true)}><Plus size={18} />Add course</Button>
          </div>
        )}
      </div>

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Semester">
        {Array.from({ length: 12 }, (_, i) => i + 1).map(n => {
          const has = courses.some(c => c.semester_no === n)
          return (
            <button key={n} role="tab" aria-selected={sem === n} onClick={() => setSem(n)}
              className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${sem === n ? 'border-ink bg-ink text-white' : has || n === current ? 'border-line bg-white hover:border-ink/40' : 'border-line bg-white text-ink-soft/50 hover:border-ink/30'}`}>
              Sem {n}{n === current && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-emerald-400 align-middle" title="Current semester" />}
            </button>
          )
        })}
      </div>

      <div className="mb-4 flex items-center gap-2">
        <h2 className="font-display text-xl font-bold">Semester {sem}</h2>
        {sem === current ? <Badge tone="ok">Current</Badge> : <Badge>{sem < current ? 'Archive' : 'Upcoming'}</Badge>}
      </div>

      {inSem.length === 0 ? (
        <EmptyState title="No courses in this semester"
          action={isCR && <Button variant="signal" onClick={() => setAdding(true)}><Plus size={18} />Add a course</Button>}>
          {isCR ? 'Add the courses for this semester. Members will see them straight away.' : 'Courses will appear here once your CR adds them.'}
        </EmptyState>
      ) : (
        <div className="space-y-8">
          {theory.length > 0 && <section><h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Theory courses</h3><div className="grid gap-3 sm:grid-cols-2">{theory.map(c => <CourseCard key={c.id} course={c} />)}</div></section>}
          {lab.length > 0 && <section><h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Lab courses</h3><div className="grid gap-3 sm:grid-cols-2">{lab.map(c => <CourseCard key={c.id} course={c} />)}</div></section>}
        </div>
      )}

      {adding && <CourseForm semester={sem} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load() }} />}
    </div>
  )
}
