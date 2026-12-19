/**
 * One course page with three tabs: Materials, Assignments / Lab reports, Upcoming.
 * CR / Co-CR can edit or delete the course.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { buildEntries, startOfToday } from '@/lib/schedule'
import { Badge, Button, EmptyState, Spinner, Tabs, useToast } from '@/components/ui'
import CourseForm from './CourseForm'
import Materials from './Materials'
import CourseTasks from './CourseTasks'
import ScheduleList from '@/features/schedule/ScheduleList'
import ScheduleForm from '@/features/schedule/ScheduleForm'

function CourseUpcoming({ course, isCR }) {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [form, setForm] = useState(null)

  const load = useCallback(async () => {
    const [it, ev] = await Promise.all([
      supabase.from('schedule_items').select('*').eq('course_id', course.id),
      supabase.from('events').select('id,title,deadline,status,kind,course_id').eq('course_id', course.id).not('deadline', 'is', null),
    ])
    if (it.error || ev.error) toast.error((it.error || ev.error).message)
    setData({ items: it.data || [], events: ev.data || [] })
  }, [course.id, toast])
  useEffect(() => { load() }, [load])

  const entries = useMemo(() => data ? buildEntries(data.items, data.events).filter(e => e.date >= startOfToday()) : [], [data])

  async function remove(entry) {
    if (!window.confirm(`Delete "${entry.title}"?`)) return
    const { error } = await supabase.from('schedule_items').delete().eq('id', entry.id)
    if (error) return toast.error(error.message)
    load()
  }

  if (!data) return <Spinner label="Loading…" />
  return (
    <div>
      {isCR && <div className="mb-4 flex justify-end"><Button variant="signal" onClick={() => setForm('new')}>Add quiz / exam / note</Button></div>}
      {entries.length === 0
        ? <EmptyState title="Nothing coming up">Quizzes, vivas, exams and deadlines for this course show here.</EmptyState>
        : <ScheduleList entries={entries} courseById={{}} isCR={isCR} onEdit={e => setForm(e.raw)} onDelete={remove} />}
      {form && <ScheduleForm item={form === 'new' ? null : form} courses={[course]} defaultCourse={course.id} onClose={() => setForm(null)} onSaved={() => { setForm(null); load() }} />}
    </div>
  )
}

export default function Course() {
  const { courseId } = useParams()
  const { isCR } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [course, setCourse] = useState(undefined)
  const [tab, setTab] = useState('materials')
  const [editing, setEditing] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('courses').select('*').eq('id', courseId).maybeSingle()
    if (error) toast.error(error.message)
    setCourse(data ?? null)
  }, [courseId, toast])
  useEffect(() => { load() }, [load])

  async function remove() {
    if (!window.confirm(`Delete "${course.title}" with ALL its materials, assignments and submissions? This cannot be undone.`)) return
    const [mf, sb] = await Promise.all([
      supabase.from('material_files').select('storage_path, materials!inner(course_id)').eq('materials.course_id', course.id),
      supabase.from('submissions').select('storage_path, events!inner(course_id)').eq('events.course_id', course.id),
    ])
    const a = (mf.data || []).map(f => f.storage_path)
    const b = (sb.data || []).map(f => f.storage_path)
    if (a.length) await supabase.storage.from('course-files').remove(a)
    if (b.length) await supabase.storage.from('presentations').remove(b)
    const { error } = await supabase.from('courses').delete().eq('id', course.id)
    if (error) return toast.error(error.message)
    toast.success('Course deleted.')
    navigate('/resources')
  }

  if (course === undefined) return <Spinner label="Loading course…" />
  if (course === null) return <EmptyState title="Course not found" action={<Link to="/resources" className="text-sm font-medium text-signal-dark underline">Back to resources</Link>}>It may have been removed by your CR.</EmptyState>

  const lab = course.type === 'lab'
  return (
    <div className="space-y-6">
      <div>
        <Link to="/resources" className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={16} />Resources</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={lab ? 'warn' : 'signal'}>{lab ? 'Lab course' : 'Theory course'}</Badge>
              <Badge>Semester {course.semester_no}</Badge>
              {course.code && <span className="text-sm font-medium text-ink-soft">{course.code}</span>}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold">{course.title}</h1>
            {course.teacher && <p className="mt-1 text-ink-soft">{course.teacher}</p>}
          </div>
          {isCR && <div className="flex gap-2"><Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={16} />Edit</Button><Button variant="danger" onClick={remove}><Trash2 size={16} />Delete</Button></div>}
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'materials', label: 'Materials' },
        { id: 'tasks', label: lab ? 'Lab reports' : 'Assignments' },
        { id: 'upcoming', label: 'Upcoming' },
      ]} />

      {tab === 'materials' && <Materials course={course} isCR={isCR} />}
      {tab === 'tasks' && <CourseTasks course={course} isCR={isCR} />}
      {tab === 'upcoming' && <CourseUpcoming course={course} isCR={isCR} />}

      {editing && <CourseForm course={course} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); load() }} />}
    </div>
  )
}
