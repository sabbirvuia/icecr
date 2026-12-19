import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useNotifications } from './NotificationsContext'

/** Red count pill. Renders nothing when there is nothing unread. */
export function UnreadBadge({ className = '' }) {
  const { unreadCount } = useNotifications()
  if (!unreadCount) return null
  return (
    <span className={`grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold leading-none text-white ${className}`}>
      {unreadCount > 99 ? '99+' : unreadCount}
    </span>
  )
}

/** Header bell: links to the Notifications page and shows the unread count. */
export default function NotificationBell() {
  const { unreadCount } = useNotifications()
  return (
    <Link
      to="/notifications"
      aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      title="Notifications"
      className="relative rounded-xl border border-blue-100 p-2.5 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
    >
      <Bell size={17} />
      <UnreadBadge className="absolute -right-1.5 -top-1.5" />
    </Link>
  )
}
