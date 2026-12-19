/**
 * Schedule entries grouped by day. Each card expands for details; CR can share to WhatsApp, edit or delete.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Clock, ExternalLink, Pencil, Share2, Trash2 } from 'lucide-react'
import { TYPES, dayKey, dayLabel, fmtTime, inDays, startOfToday, whatsappText } from '@/lib/schedule'

function Card({ entry, course, isCR, onEdit, onDelete }) {
  const [open, setOpen] = useState(false)
  const t = TYPES[entry.type] || TYPES.other
  const hasMore = entry.topics || entry.details || entry.bring
  const share = () => window.open(`https://wa.me/?text=${encodeURIComponent(whatsappText(entry, course))}`, '_blank', 'noopener')

  return (
    <li className="rounded-xl border border-line bg-white">
      <button onClick={() => setOpen(o => !o)} className="flex w-full items-start gap-3 p-4 text-left" aria-expanded={open}>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${t.cls}`}>{entry.source === 'event' ? `${t.label} due` : t.label}</span>
            {course && <span className="text-xs font-medium text-ink-soft">{course.code || course.title}</span>}
            {entry.closed && <span className="text-xs text-ink-soft">Closed</span>}
          </div>
          <p className="mt-1.5 font-medium">{entry.title}</p>
          {entry.topics && !open && <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{entry.topics}</p>}
          <p className="mt-1.5 flex items-center gap-3 text-xs text-ink-soft">
            <span>{inDays(entry.date)}</span>
            {entry.time && <span className="inline-flex items-center gap-1"><Clock size={12} />{fmtTime(entry.time)}</span>}
          </p>
        </div>
        {hasMore && <ChevronDown size={18} className={`mt-1 shrink-0 text-ink-soft transition-transform ${open ? 'rotate-180' : ''}`} />}
      </button>

      {(open || entry.source === 'event' || isCR) && (
        <div className="space-y-3 border-t border-line px-4 py-3 text-sm">
          {open && entry.topics && <p><span className="font-medium">Topics: </span>{entry.topics}</p>}
          {open && entry.details && <p className="whitespace-pre-line">{entry.details}</p>}
          {open && entry.bring && <p className="rounded-lg bg-amber-tint px-3 py-2 text-amber"><span className="font-medium">Bring / prepare: </span>{entry.bring}</p>}
          <div className="flex flex-wrap gap-2">
            {entry.source === 'event' && <Link to={entry.href} className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-sm font-medium text-white"><ExternalLink size={14} />Open &amp; submit</Link>}
            {isCR && entry.source === 'item' && <>
              <button onClick={share} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 hover:bg-paper"><Share2 size={14} />Share to WhatsApp</button>
              <button onClick={() => onEdit(entry)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 hover:bg-paper"><Pencil size={14} />Edit</button>
              <button onClick={() => onDelete(entry)} className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 px-3 py-1.5 text-danger hover:bg-danger-tint"><Trash2 size={14} />Delete</button>
            </>}
          </div>
        </div>
      )}
    </li>
  )
}

/** Entries grouped by day, nearest first. */
export default function ScheduleList({ entries, courseById, isCR, onEdit, onDelete }) {
  const groups = []
  for (const e of entries) {
    const k = dayKey(e.date)
    const last = groups[groups.length - 1]
    if (last && last.key === k) last.items.push(e)
    else groups.push({ key: k, date: e.date, items: [e] })
  }
  const today = startOfToday()
  return (
    <div className="space-y-6">
      {groups.map(g => {
        const soon = (g.date - today) / 864e5 <= 1 && g.date >= today
        return (
          <section key={g.key} aria-label={dayLabel(g.date)}>
            <h3 className={`mb-2 text-sm font-semibold ${soon ? 'text-amber' : 'text-ink-soft'}`}>{dayLabel(g.date)}</h3>
            <ul className="space-y-2">
              {g.items.map(e => <Card key={e.key} entry={e} course={courseById[e.courseId]} isCR={isCR} onEdit={onEdit} onDelete={onDelete} />)}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
