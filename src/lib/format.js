/**
 * Small formatting helpers for dates, file sizes, initials and event deadline state.
 */
export function fmtDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export function fmtDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

/** "9:41 PM": time of day only (chat-style timestamps). */
export function fmtClock(value) {
  if (!value) return ''
  return new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function fmtSize(bytes) {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** ISO string -> value for <input type="datetime-local"> in local time */
export function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** { closed, label, tone } — closed if manually closed or the deadline passed. */
export function eventState(event) {
  const now = Date.now()
  const deadline = event.deadline ? new Date(event.deadline).getTime() : null
  if (event.status === 'closed') return { closed: true, label: 'Closed', tone: 'neutral' }
  if (deadline && deadline <= now) return { closed: true, label: 'Deadline passed', tone: 'neutral' }
  if (!deadline) return { closed: false, label: 'Open', tone: 'ok' }
  const hours = (deadline - now) / 36e5
  if (hours < 24) return { closed: false, label: `Due in ${Math.max(1, Math.round(hours))} h`, tone: 'warn' }
  const days = Math.ceil(hours / 24)
  return { closed: false, label: `Due in ${days} day${days === 1 ? '' : 's'}`, tone: days <= 3 ? 'warn' : 'ok' }
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('') || '?'
}
