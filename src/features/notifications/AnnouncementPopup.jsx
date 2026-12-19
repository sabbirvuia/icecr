import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Modal } from '@/components/ui'
import { fmtClock } from '@/lib/format'
import { useNotifications } from './NotificationsContext'
import Linkified from './Linkified'

const SEEN_KEY = 'icecr:popup-seen' // sessionStorage: newest announcement already shown in this browser session
const SHOWN = 3

const readSeen = () => { try { return sessionStorage.getItem(SEEN_KEY) } catch { return null } }
const writeSeen = v => { try { sessionStorage.setItem(SEEN_KEY, v) } catch { /* ignore */ } }

/**
 * "You have new announcements" popup.
 * Appears once per visit when something unread exists, except while the user is already
 * on the Notifications page. It uses the shared Modal, so it stays inside the main area.
 */
export default function AnnouncementPopup() {
  const { unread, markAllRead } = useNotifications()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const newest = unread.length ? unread[unread.length - 1].created_at : null

  useEffect(() => {
    if (!newest || pathname.startsWith('/notifications')) return
    if (readSeen() === newest) return
    setOpen(true)
  }, [newest, pathname])

  if (!open || !unread.length) return null

  const latest = [...unread].reverse().slice(0, SHOWN)
  const hidden = unread.length - latest.length

  function dismiss() {
    if (newest) writeSeen(newest)
    setOpen(false)
  }

  return (
    <Modal title={unread.length === 1 ? 'New announcement' : `${unread.length} new announcements`} onClose={dismiss}>
      <ul className="space-y-3">
        {latest.map(a => (
          <li key={a.id} className="rounded-2xl border border-blue-100 bg-paper/60 p-4">
            <p className="flex items-center justify-between gap-2 text-xs text-ink-soft">
              <span className="font-bold text-signal-dark">{a.author?.full_name || 'CR'}</span>
              <span>{fmtClock(a.created_at)}</span>
            </p>
            {a.title && <p className="mt-1 font-display font-bold leading-snug">{a.title}</p>}
            <p className="mt-1 line-clamp-4 whitespace-pre-line break-words text-sm leading-6"><Linkified text={a.body} /></p>
          </li>
        ))}
      </ul>
      {hidden > 0 && <p className="mt-3 text-sm text-ink-soft">and {hidden} more…</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={dismiss}>Later</Button>
        <Button variant="secondary" onClick={() => { markAllRead(); dismiss() }}>Mark as read</Button>
        <Button variant="signal" onClick={() => { dismiss(); navigate('/notifications') }}>Open notifications</Button>
      </div>
    </Modal>
  )
}
