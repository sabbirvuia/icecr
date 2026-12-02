import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  LogOut,
  Presentation,
  Users,
  FolderOpen,
  GraduationCap,
  MessageCircle,
  ExternalLink,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { initials } from '../lib/format'
import InstallPWA from './InstallPWA'

const links = [
  { to: '/', label: 'Schedule', icon: CalendarDays, end: true },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/events', label: 'Events', icon: Presentation },
]

function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-11 place-items-center rounded-2xl bg-linear-to-br from-blue-600 to-teal-400 shadow-lg shadow-blue-950/20">
        <GraduationCap size={26} className="text-white" />
      </div>

      <div className="leading-none">
        <div className="text-2xl font-black tracking-tight">
          <span className={light ? 'text-white' : 'text-blue-950'}>
            ICE
          </span>
          <span className="text-teal-400">CR</span>
        </div>

        <p
          className={`mt-1 text-[8px] font-bold tracking-[1.6px] ${
            light ? 'text-blue-200' : 'text-slate-500'
          }`}
        >
          CONNECT · COORDINATE
        </p>
      </div>
    </div>
  )
}

function ProfileAvatar({
  profile,
  roleLabel,
  open,
  setOpen,
  mobile = false,
}) {
  return (
    <div className={`group relative shrink-0 ${mobile ? 'lg:hidden' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        onBlur={() => setOpen(false)}
        className={`grid place-items-center rounded-full bg-linear-to-br from-blue-600 to-teal-500 font-bold text-white shadow-md ring-2 ring-blue-100 transition hover:scale-105 ${
          mobile ? 'size-9 text-xs' : 'size-10 text-sm ring-white/20'
        }`}
        aria-label="Show profile details"
        aria-expanded={open}
      >
        {initials(profile?.full_name || 'Student')}
      </button>

      <div
        className={`
          pointer-events-none absolute right-0 top-full z-50 mt-3
          min-w-max rounded-xl border border-teal-400/30
          bg-linear-to-r from-blue-950 to-teal-900
          px-4 py-3 shadow-xl
          translate-y-2 opacity-0 transition-all duration-200
          group-hover:translate-y-0 group-hover:opacity-100
          ${open ? 'translate-y-0! opacity-100!' : ''}
        `}
      >
        <p className="text-sm font-bold text-white">
          {profile?.full_name || 'Student'}
        </p>

        <p className="mt-1 text-xs font-medium text-teal-300">
          {roleLabel}
        </p>
      </div>
    </div>
  )
}

function NavItems({ isMainCR, mobile = false }) {
  const navClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-linear-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-950/20'
        : mobile
          ? 'shrink-0 text-slate-500 hover:bg-blue-50 hover:text-blue-800'
          : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
    }`

  return (
    <nav
      aria-label="Main navigation"
      className={
        mobile
          ? 'flex items-center gap-1 overflow-x-auto'
          : 'space-y-1'
      }
    >
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={navClass}
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}

      {isMainCR && (
        <NavLink to="/members" className={navClass}>
          <Users size={18} />
          Members
        </NavLink>
      )}
    </nav>
  )
}

export default function Layout() {
  const [profileTipOpen, setProfileTipOpen] = useState(false)

  const { profile, isMainCR, role, signOut } = useAuth()

  const roleLabel =
    role === 'cr'
      ? 'Main CR'
      : role === 'co_cr'
        ? 'Co-CR'
        : 'Student'

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-800">

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64.5 flex-col bg-[#071b3b] px-5 py-6 text-white shadow-2xl shadow-blue-950/10 lg:flex">

        <div className="border-b border-white/10 px-1 pb-7">
          <Brand light />
        </div>

        <div className="mt-8">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[2px] text-blue-300/60">
            Workspace
          </p>

          <NavItems isMainCR={isMainCR} />
        </div>

        <div className="mt-auto rounded-2xl border border-teal-300/20 bg-linear-to-br from-blue-800/80 to-teal-800/50 p-4">
          <div className="mb-2 flex items-center gap-2 text-teal-300">
            <FolderOpen size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">
              ICECR Community
            </span>
          </div>

          <p className="text-sm font-bold">
            Together we grow.
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-100/70">
            Your shared space for academic coordination and collaboration.
          </p>
        </div>

        {/* Desktop Profile */}
        <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">

          <ProfileAvatar
            profile={profile}
            roleLabel={roleLabel}
            open={profileTipOpen}
            setOpen={setProfileTipOpen}
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              {profile?.full_name || 'Student'}
            </p>

            <p className="text-xs text-blue-200/70">
              {roleLabel}
            </p>
          </div>

          <button
            onClick={signOut}
            className="rounded-lg p-2 text-blue-200 transition hover:bg-white/10 hover:text-white"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:pl-64.5">

        {/* Header */}
        <header className="sticky top-0 z-20 border-b border-blue-100/80 bg-white/90 backdrop-blur-xl">

          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-7">

            <div className="lg:hidden">
              <Brand />
            </div>

            <div className="hidden min-w-0 lg:block">
              <p className="text-xs font-semibold uppercase tracking-[1.7px] text-teal-600">
                Daffodil International University
              </p>

              <p className="mt-0.5 text-sm font-bold text-blue-950">
                ICE Department · Batch 262
              </p>
            </div>

            <div className="ml-auto flex items-center gap-3">

              {/* Desktop Profile Name */}
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-blue-950">
                  {profile?.full_name || 'Student'}
                </p>

                <p className="text-xs text-slate-500">
                  {roleLabel}
                </p>
              </div>

              {/* Mobile Profile Avatar */}
              <ProfileAvatar
                profile={profile}
                roleLabel={roleLabel}
                open={profileTipOpen}
                setOpen={setProfileTipOpen}
                mobile
              />

              <button
                onClick={signOut}
                className="rounded-xl border border-blue-100 p-2.5 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={17} />
              </button>

              <div className="hidden items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs font-bold text-blue-800 sm:flex">
                <span className="size-2 rounded-full bg-emerald-500" />
                Portal active
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="border-t border-blue-50 px-3 py-2 lg:hidden">
            <NavItems isMainCR={isMainCR} mobile />
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto min-h-[calc(100vh-130px)] max-w-[1600px] px-4 py-7 sm:px-7 sm:py-9">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-blue-100 bg-white/80 px-4 py-5 sm:px-7">
          <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 text-xs text-slate-500 sm:flex-row">

            <p>
              <span className="font-black text-blue-950">
                ICE<span className="text-teal-500">CR</span>
              </span>
              {' '}· Academic coordination platform
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <InstallPWA />
              <a
                href="https://wa.me/8801302995368"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-teal-700"
              >
                <MessageCircle size={14} />
                Contact CR
              </a>

              <a
                href="https://sabbirvuia.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-teal-700"
              >
                Developed by Sabbir Vuia
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
