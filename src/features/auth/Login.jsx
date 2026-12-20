/**
 * Sign-in page: student ID + password. The ID becomes ID@domain for Supabase Auth (lib/config.js).
 * Keeps the ICE / DIU branding and the "Developed by" credit.
 */
import ThemeToggle from '@/components/layout/ThemeToggle'
import { useState } from 'react'
import {
  User, Lock, Eye, EyeOff, ArrowRight,
  CalendarDays, Megaphone, Presentation,
  FolderOpen, BarChart3, Users, ShieldCheck,
  Smartphone, Zap, MessageCircle, Github,
  ExternalLink, Menu, X, GraduationCap
} from 'lucide-react'

import { useAuth } from '@/context/AuthContext'
import { idToEmail } from '@/lib/config'

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-blue-700 to-teal-400 shadow-lg">
        <GraduationCap className="h-7 w-7 text-white" />
      </div>
      <div>
        <div className="text-2xl font-black tracking-tight">
          <span className={light ? 'text-white' : 'text-blue-950'}>ICE</span>
          <span className="text-teal-500">CR</span>
        </div>
        <p className={`text-[9px] font-bold tracking-[2px] ${light ? 'text-blue-100' : 'text-slate-500'}`}>
          CONNECT · COORDINATE
        </p>
      </div>
    </div>
  )
}

const features = [
  {
    icon: Users,
    title: 'Batch Management',
    desc: 'Keep your batch members and academic community organized.',
    color: 'bg-blue-100 text-blue-700'
  },
  {
    icon: Megaphone,
    title: 'Smart Notices',
    desc: 'Stay updated with important announcements and information.',
    color: 'bg-orange-100 text-orange-600'
  },
  {
    icon: Presentation,
    title: 'Presentations',
    desc: 'Organize presentation events and share submissions.',
    color: 'bg-purple-100 text-purple-700'
  },
  {
    icon: CalendarDays,
    title: 'Events & Schedule',
    desc: 'Keep track of academic events and activities.',
    color: 'bg-teal-100 text-teal-700'
  },
  {
    icon: FolderOpen,
    title: 'Study Resources',
    desc: 'Access useful academic files and learning materials.',
    color: 'bg-amber-100 text-amber-700'
  },
  {
    icon: BarChart3,
    title: 'Polls & Feedback',
    desc: 'Collect opinions and make batch decisions together.',
    color: 'bg-pink-100 text-pink-700'
  }
]

export default function Login() {
  const { signIn } = useAuth()

  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const { error } = await signIn(idToEmail(studentId.trim()), password)

      if (error) {
        setError(
          /invalid login/i.test(error.message)
            ? 'Incorrect Student ID or password.'
            : error.message
        )
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const whatsappLink = 'https://wa.me/8801302995368'
  const githubLink = 'https://github.com/sabbirvuia'

  return (
    <div className="min-h-screen overflow-hidden bg-paper text-slate-800">

      {/* Navbar */}
      <nav className="relative z-10 border-b border-blue-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />

          <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#home" className="transition hover:text-teal-600">Home</a>
            <a href="#features" className="transition hover:text-teal-600">Features</a>
            <a href="#about" className="transition hover:text-teal-600">About</a>
            <a href="#contact" className="transition hover:text-teal-600">Contact</a>
          </div>

            <div className="flex items-center gap-3">
          
            <a
              href="#login"
              className="rounded-full bg-blue-950 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-600"
            >
              Student Login <ArrowRight className="ml-1 inline" size={15} />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute -right-40 -top-32 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />
        <div className="absolute -left-40 top-60 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">

          {/* Hero content */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold text-teal-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              A smarter way to stay connected
            </div>

            <h1 className="max-w-xl text-5xl font-black leading-[1.12] tracking-tight text-blue-950 sm:text-6xl">
              Everything your
              <span className="block text-blue-700">batch needs.</span>
              <span className="block text-teal-500">All in one LOOP.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600">
              ICECR brings students together through academic coordination,
              important notices, presentations, events and shared resources.
              Less confusion. Better coordination.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#login"
                className="rounded-xl bg-linear-to-r from-blue-700 to-teal-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1"
              >
                Get Started <ArrowRight className="ml-2 inline" size={17} />
              </a>

              <a
                href="#features"
                className="rounded-xl border border-blue-200 bg-white px-6 py-3.5 font-bold text-blue-900 transition hover:border-teal-400"
              >
                Explore Features
              </a>
            </div>

            {/* Highlights */}
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-blue-100 pt-7">
              <div>
                <Users className="mb-2 text-blue-600" size={22} />
                <p className="text-sm font-bold text-blue-950">Community</p>
                <p className="text-xs text-slate-500">Stay connected</p>
              </div>
              <div>
                <ShieldCheck className="mb-2 text-teal-600" size={22} />
                <p className="text-sm font-bold text-blue-950">Organized</p>
                <p className="text-xs text-slate-500">Clear coordination</p>
              </div>
              <div>
                <Zap className="mb-2 text-orange-500" size={22} />
                <p className="text-sm font-bold text-blue-950">Accessible</p>
                <p className="text-xs text-slate-500">One platform</p>
              </div>
            </div>
          </div>

          {/* Login card */}
          <div id="login" className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-3 rounded-4xl bg-linear-to-br from-blue-300/50 to-teal-200/50 blur-xl" />

            <div className="relative rounded-4xl border border-white bg-white/95 p-7 shadow-2xl shadow-blue-200/60 sm:p-9">

              <div className="mb-7 flex justify-center">
                <Logo />
              </div>

              <div className="mb-7 text-center">
                <h2 className="text-3xl font-black text-blue-950">
                  Welcome Back!
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Sign in to access your academic dashboard.
                </p>
              </div>

              <form onSubmit={submit} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Student ID
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={19} />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="e.g. 262-50-001"
                      value={studentId}
                      onChange={e => setStudentId(e.target.value)}
                      className="w-full rounded-xl border border-blue-100 bg-blue-50/50 py-4 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={19} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-blue-100 bg-blue-50/50 py-4 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 via-blue-600 to-teal-500 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? 'Signing in...' : 'Sign In'}
                  {!busy && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-center">
                <p className="text-sm font-bold text-blue-950">
                  Need an account?
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Contact your Batch CR for account access.
                </p>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-900"
                >
                  <MessageCircle size={17} /> Contact CR
                </a>
              </div>

              <p className="mt-5 text-center text-xs text-slate-400">
                Secure access for authorized batch members
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-black uppercase tracking-[3px] text-teal-600">
              What you can do
            </p>
            <h2 className="mt-3 text-3xl font-black text-blue-950 sm:text-4xl">
              Everything in one place.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              A shared space to make academic communication and batch
              activities simpler, more organized and accessible.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="group rounded-2xl border border-slate-100 bg-[#fbfcff] p-6 transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-blue-100/60"
              >
                <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                  <Icon size={23} />
                </div>
                <h3 className="text-lg font-extrabold text-blue-950">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-linear-to-br from-blue-950 via-blue-900 to-teal-900 px-5 py-16 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-black uppercase tracking-[3px] text-teal-300">
              About ICECR
            </p>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">
              Better coordination.
              <span className="block text-teal-300">Stronger community.</span>
            </h2>
          </div>
          <p className="text-sm leading-8 text-blue-100">
            ICECR is an academic coordination platform designed to help
            students and class representatives manage everyday batch
            activities through a shared digital space. It starts with the
            ICE community and is designed with room to grow.
          </p>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-blue-100 bg-white px-5 py-7">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 text-center sm:grid-cols-4">
          {[
            [ShieldCheck, 'Permission Based'],
            [Smartphone, 'Mobile Friendly'],
            [Users, 'Student Focused'],
            [Zap, 'Easy Coordination']
          ].map(([Icon, label]) => (
            <div key={label} className="flex items-center justify-center gap-2 text-sm font-bold text-blue-900">
              <Icon className="text-teal-600" size={21} />
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#071a38] px-5 pb-6 pt-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-7 text-blue-200">
              A connected academic space for coordination, collaboration
              and student productivity.
            </p>
            <p className="mt-4 text-xs font-bold tracking-widest text-teal-300">
              CONNECT · COORDINATE · COLLABORATE
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-extrabold">Quick Links</h3>
            <div className="space-y-3 text-sm text-blue-200">
              <a href="#home" className="block hover:text-teal-300">Home</a>
              <a href="#about" className="block hover:text-teal-300">About ICECR</a>
              <a href="#features" className="block hover:text-teal-300">Features</a>
              <a href="#login" className="block hover:text-teal-300">Student Login</a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-extrabold">Contact Your CR</h3>
            <p className="mb-4 text-sm text-blue-200">
              Need account assistance or have a question?
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 rounded-xl border border-green-400/30 bg-green-500/10 px-4 py-3 transition hover:bg-green-500/20"
            >
              <MessageCircle className="text-green-400" size={25} />
              <span>
                <span className="block text-xs text-blue-200">WhatsApp CR</span>
               
              </span>
              <ExternalLink size={14} />
            </a>
          </div>

          
<div>
  <h3 className="mb-5 font-extrabold">Developed By</h3>

  <p className="text-lg font-black text-white">
    Sabbir Vuia
  </p>

  <p className="mt-1 text-sm text-blue-200">
    Frontend Developer · ICE Batch 262
  </p>

  <p className="mt-3 text-xs leading-6 text-blue-300">
    Designed and developed with a vision to simplify
    academic coordination and student collaboration.
  </p>

  <div className="mt-5 flex flex-wrap gap-3">
    <a
      href="https://sabbirvuia.netlify.app/"
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-lg bg-teal-500/15 px-3 py-2 text-sm font-bold text-teal-300 transition hover:bg-teal-500/30"
    >
      <ExternalLink size={15} />
      Portfolio
    </a>

    <a
      href="https://github.com/sabbirvuia"
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-bold text-white transition hover:bg-white/20"
    >
      <Github size={16} />
      GitHub
    </a>
  </div>
</div>

        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-blue-300 sm:flex-row">
          <p>© {new Date().getFullYear()} ICECR Portal. All rights reserved.</p>
          <p>Daffodil International University · ICE Department</p>
          <p>Built for the ICE Community</p>
        </div>
      </footer>
    </div>
  )
}
