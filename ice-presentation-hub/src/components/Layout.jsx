import { NavLink, Outlet } from 'react-router-dom'
import { BookOpen, CalendarDays, LogOut, Presentation, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { initials } from '../lib/format'

const navClass = ({ isActive }) =>
  `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`

export default function Layout() {
  const { profile, isMainCR, role, signOut } = useAuth()
  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <div className="font-display text-lg font-bold tracking-tight">ICE Presentation Hub</div>
          <nav className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto" aria-label="Main">
            <NavLink to="/" end className={navClass}><CalendarDays size={16} />Schedule</NavLink>
            <NavLink to="/resources" className={navClass}><BookOpen size={16} />Resources</NavLink>
            <NavLink to="/events" className={navClass}><Presentation size={16} />Events</NavLink>
            {isMainCR && <NavLink to="/members" className={navClass}><Users size={16} />Members</NavLink>}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <div className="text-sm font-medium">{profile.full_name}</div>
              <div className="text-xs text-white/60">{role === 'cr' ? 'CR' : role === 'co_cr' ? 'Co-CR' : 'Member'}</div>
            </div>
            <div className="grid size-8 place-items-center rounded-full bg-signal text-xs font-semibold" aria-hidden>{initials(profile.full_name)}</div>
            <button onClick={signOut} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
