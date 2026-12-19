import { NavLink } from 'react-router-dom'
import { Bell, BookOpen, CalendarDays, Presentation, Users } from 'lucide-react'
import { UnreadBadge } from '@/features/notifications/NotificationBell'

/** Everyone sees these. To add a page to the menu, add a row here (and a <Route> in App.jsx). */
const links = [
  { to: '/', label: 'Schedule', icon: CalendarDays, end: true },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/events', label: 'Events', icon: Presentation },
  { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
]

/** The menu. `mobile` = horizontal strip under the header, otherwise the vertical sidebar list. */
export default function NavItems({ isMainCR, mobile = false }) {
  const navClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-linear-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-950/20'
        : mobile
          ? 'shrink-0 text-slate-500 hover:bg-blue-50 hover:text-blue-800'
          : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
    }`

  return (
    <nav aria-label="Main navigation" className={mobile ? 'flex items-center gap-1 overflow-x-auto' : 'space-y-1'}>
      {links.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink key={to} to={to} end={end} className={navClass}>
          <Icon size={18} />
          {label}
          {badge && <UnreadBadge className={mobile ? '' : 'ml-auto'} />}
        </NavLink>
      ))}

      {/* Only the main CR manages members. */}
      {isMainCR && (
        <NavLink to="/members" className={navClass}>
          <Users size={18} />
          Members
        </NavLink>
      )}
    </nav>
  )
}
