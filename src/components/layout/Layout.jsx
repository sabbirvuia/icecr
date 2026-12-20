/**
 * App shell: dark sidebar on desktop, header + horizontal menu on phones.
 * Everything signed-in lives inside <Outlet />.
 *
 * Sizes come from CSS variables in index.css (--shell-sidebar-w, --shell-header-h) so the
 * popups know which part of the screen is the "main area" (see components/ui/Modal.jsx).
 */
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ExternalLink, FolderOpen, LogOut, MessageCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { roleLabel } from '@/lib/roles'
import InstallPWA from '@/components/pwa/InstallPWA'
import { NotificationsProvider } from '@/features/notifications/NotificationsContext'
import NotificationBell from '@/features/notifications/NotificationBell'
import AnnouncementPopup from '@/features/notifications/AnnouncementPopup'
import ProfileModal from '@/features/profile/ProfileModal'
import Avatar from './Avatar'
import Brand from './Brand'
import NavItems from './NavItems'
import ThemeToggle from './ThemeToggle'

function Shell() {
  const { profile, isMainCR, role, signOut } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const openProfile = () => setProfileOpen(true)
  const name = profile?.full_name || 'Student'

  // Tell the stylesheet the sidebar/header exist, so popups stay inside the main area.
  useEffect(() => {
    document.documentElement.classList.add('has-shell')
    return () => document.documentElement.classList.remove('has-shell')
  }, [])

  return (
    <div className="min-h-screen bg-paper text-slate-800">

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-(--shell-sidebar-w) flex-col bg-[#071b3b] dark:bg-[#1f2025] px-5 py-6 text-white shadow-2xl shadow-blue-950/10 lg:flex">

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
            <span className="text-xs font-bold uppercase tracking-wider">ICECR Community</span>
          </div>

          <p className="text-sm font-bold">Together we grow.</p>

          <p className="mt-1 text-xs leading-5 text-blue-100/70">
            Your shared space for academic coordination and collaboration.
          </p>
        </div>

        {/* Desktop profile: opens the profile popup */}
        <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={openProfile}
            title="My profile"
            aria-label="Open my profile"
            className="-m-1 flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 text-left transition hover:bg-white/10"
          >
            <Avatar name={name} className="size-10 text-sm ring-2 ring-white/20" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{name}</span>
              <span className="block text-xs text-blue-200/70">{roleLabel(role)}</span>
            </span>
          </button>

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
      <div className="min-h-screen lg:pl-(--shell-sidebar-w)">

        {/* Header (fixed height on desktop so popups can sit right under it) */}
        <header className="sticky top-0 z-20 border-b border-blue-100/80 bg-white/90 backdrop-blur-xl lg:h-(--shell-header-h)">

          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-7 lg:h-full">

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

              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-blue-950">{name}</p>
                <p className="text-xs text-slate-500">{roleLabel(role)}</p>
              </div>
              <ThemeToggle />
              <NotificationBell />

              {/* Phone profile button (desktop has it in the sidebar) */}
              <button
                type="button"
                onClick={openProfile}
                title="My profile"
                aria-label="Open my profile"
                className="rounded-full transition hover:scale-105 lg:hidden"
              >
                <Avatar name={name} className="size-9 text-xs ring-2 ring-blue-100" />
              </button>

              <button
                onClick={signOut}
                className="rounded-xl border border-blue-100 p-2.5 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={17} />
              </button>

              {/* <div className="hidden items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs font-bold text-blue-800 sm:flex">
                <span className="size-2 rounded-full bg-emerald-500" />
                Portal active
              </div> */}
              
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

      {/* Popups rendered by the shell */}
      <AnnouncementPopup />
      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  )
}

/** Provides the announcements data to everything inside the shell (bell, menu badge, popup, page). */
export default function Layout() {
  return (
    <NotificationsProvider>
      <Shell />
    </NotificationsProvider>
  )
}
