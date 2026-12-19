/**
 * Schedule helpers: item types + colours, date utilities, merging items with event deadlines,
 * and the WhatsApp share text.
 */
export const TYPES = {
  quiz:       { label: 'Quiz',        cls: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  class_test: { label: 'Class test',  cls: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  assignment: { label: 'Assignment',  cls: 'bg-amber-tint text-amber',      dot: 'bg-amber-500' },
  lab_report: { label: 'Lab report',  cls: 'bg-amber-tint text-amber',      dot: 'bg-amber-500' },
  submission: { label: 'Submission',  cls: 'bg-amber-tint text-amber',      dot: 'bg-amber-500' },
  lab_viva:   { label: 'Lab viva',    cls: 'bg-rose-100 text-rose-700',     dot: 'bg-rose-500' },
  mid:        { label: 'Mid exam',    cls: 'bg-rose-100 text-rose-700',     dot: 'bg-rose-500' },
  final:      { label: 'Final exam',  cls: 'bg-rose-100 text-rose-700',     dot: 'bg-rose-500' },
  class:      { label: 'Class',       cls: 'bg-signal-tint text-signal-dark', dot: 'bg-signal' },
  notice:     { label: 'Notice',      cls: 'bg-ink/10 text-ink',            dot: 'bg-slate-400' },
  other:      { label: 'Other',       cls: 'bg-ink/10 text-ink',            dot: 'bg-slate-400' },
}
export const ITEM_TYPES = ['quiz', 'class_test', 'assignment', 'lab_report', 'lab_viva', 'mid', 'final', 'class', 'notice', 'other']

const pad = n => String(n).padStart(2, '0')
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
export const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const dayDiff = date => Math.round((date - startOfToday()) / 864e5)

export function dayLabel(date) {
  const base = date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
  const diff = dayDiff(date)
  if (diff === 0) return `Today · ${base}`
  if (diff === 1) return `Tomorrow · ${base}`
  if (diff === -1) return `Yesterday · ${base}`
  return base
}

export function inDays(date) {
  const diff = dayDiff(date)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff > 1) return `in ${diff} days`
  return `${-diff} day${diff === -1 ? '' : 's'} ago`
}

export function fmtTime(t) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`
}

/** Merge schedule items and submission deadlines (events) into one sorted list. */
export function buildEntries(items, events) {
  const out = []
  for (const it of items) {
    out.push({ key: `i${it.id}`, source: 'item', id: it.id, type: it.type, title: it.title, courseId: it.course_id,
      date: parseDate(it.due_date), time: it.due_time ? it.due_time.slice(0, 5) : null,
      topics: it.topics, details: it.details, bring: it.bring, raw: it })
  }
  for (const ev of events) {
    if (!ev.deadline) continue
    const d = new Date(ev.deadline)
    out.push({ key: `e${ev.id}`, source: 'event', id: ev.id, courseId: ev.course_id, title: ev.title,
      type: ev.kind === 'lab_report' ? 'lab_report' : ev.kind === 'assignment' ? 'assignment' : 'submission',
      date: new Date(d.getFullYear(), d.getMonth(), d.getDate()), time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      href: `/events/${ev.id}`, closed: ev.status === 'closed', raw: ev })
  }
  return out.sort((a, b) => a.date - b.date || (a.time || '99').localeCompare(b.time || '99'))
}

export function whatsappText(entry, course) {
  const lines = [`📌 ${TYPES[entry.type]?.label}: ${entry.title}`]
  if (course) lines.push(`📚 ${course.code ? `${course.code} · ` : ''}${course.title}`)
  lines.push(`📅 ${entry.date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}${entry.time ? `, ${fmtTime(entry.time)}` : ''}`)
  if (entry.topics) lines.push(`📝 Topics: ${entry.topics}`)
  if (entry.details) lines.push(`ℹ️ ${entry.details}`)
  if (entry.bring) lines.push(`🎒 Bring: ${entry.bring}`)
  return lines.join('\n')
}
