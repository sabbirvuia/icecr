import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Presentation, ShieldCheck, Sparkles, User } from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { idToEmail } from '../lib/config'
import { Button, Field, Wave, inputClass } from '../components/ui'

const DIU_LOGO = 'https://daffodilvarsity.edu.bd/images/logo.svg'

// Tip: Facebook image links expire. Save the logo as public/ice-logo.jpg
// and change this line to: const ICE_LOGO = '/ice-logo.jpg'
const ICE_LOGO =
  'https://scontent.fdac5-2.fna.fbcdn.net/v/t39.30808-1/409087012_788245926659127_5972406224684881505_n.jpg?stp=dst-jpg_tt6&cstp=mx1080x1080&ctp=s200x200&_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=2d3e12&_nc_eui2=AeHe3TyDD1u4hK4fIx1fAMuyjHrTWuJ5J4KMetNa4nkngpm7yTvCF3Mo7lsnPGytnpJBUNaWIBBHXcXOr2ww-wOO&_nc_ohc=Ow76AuUrP1kQ7kNvwHPKGlC&_nc_oc=AdosSdDNIWfOt7lApdkB4ETORRQFrrisqUydq-kWekkh8N5KK4ZI1lGRdqhgA5zTguk&_nc_zt=24&_nc_ht=scontent.fdac5-2.fna&_nc_gid=HCA7a05oC-iM9H5INph5CQ&_nc_ss=7b3a8&oh=00_AQVD_NTyn6jaWI29E7jpg3DdOQpPe8zOzDi7h_svmnGo-g&oe=6B0E7686'

function DevCredit({ className = '' }) {
  return (
    <p className={className}>
      Developed by{' '}
      <a
        href="https://sabbirvuia.netlify.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline-offset-2 hover:underline"
      >
        SV.
      </a>
    </p>
  )
}

export default function Login() {
  const { signIn } = useAuth()

  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const { error } = await signIn(idToEmail(studentId), password)
      if (error) {
        setError(
          /invalid login/i.test(error.message)
            ? 'Student ID or password is incorrect.'
            : error.message,
        )
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
      {/* LEFT: BRANDING PANEL */}
      <section className="relative hidden overflow-hidden bg-ink px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12">
        <Wave className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-25" />

        {/* Brand header */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-xl bg-white p-2">
            <img src={ICE_LOGO} alt="ICE Department logo" className="h-full w-full object-contain" />
          </div>
          <div>
            <p className="font-display text-xl font-bold tracking-tight">ICE Presentation Hub</p>
            <p className="mt-1 text-xs tracking-[0.16em] text-white/55">DEPARTMENTAL PRESENTATION PORTAL</p>
          </div>
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-blue-100">
            <Sparkles size={15} />
            <span>One platform. Every possibility.</span>
          </div>

          <h1 className="font-display text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
            Your academic life
            <span className="mt-2 block text-blue-300">organized.</span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-8 text-white/65 xl:text-lg">
            A unified digital platform for the Department of ICE to manage academic activities, share resources,
            coordinate batch communication, and simplify everyday student tasks — with room to grow into a smarter
            online CR platform.
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 p-4">
              <Presentation className="mb-3 text-blue-300" size={22} />
              <p className="text-sm font-semibold">Presentation Events</p>
              <p className="mt-1 text-xs text-white/50">Organized academic activities</p>
            </div>
            <div className="rounded-xl border border-white/10 p-4">
              <ShieldCheck className="mb-3 text-blue-300" size={22} />
              <p className="text-sm font-semibold">Secure Access</p>
              <p className="mt-1 text-xs text-white/50">Role-based access control</p>
            </div>
          </div>
        </div>

        {/* Bottom branding */}
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-5 border-t border-white/10 pt-6">
            <div>
              <p className="text-sm font-medium text-white/80">Department of Information & Communication Engineering</p>
              <p className="mt-1 text-xs text-white/45">Daffodil International University</p>
            </div>
            <img
              src={DIU_LOGO}
              alt="Daffodil International University logo"
              className="h-12 w-auto rounded bg-white p-1.5 object-contain"
            />
          </div>
          <DevCredit className="mt-5 text-xs text-white/40 [&_a]:text-blue-300 [&_a:hover]:text-white" />
        </div>
      </section>

      {/* RIGHT: LOGIN PANEL */}
      <section className="flex min-h-screen items-center justify-center bg-paper px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="mb-8 flex items-center justify-center gap-4 lg:hidden">
            <img
              src={ICE_LOGO}
              alt="ICE Department logo"
              className="size-14 rounded-xl bg-white object-contain p-1.5 ring-1 ring-line"
            />
            <div>
              <h1 className="font-display text-xl font-bold text-ink">ICE Presentation Hub</h1>
              <p className="mt-1 text-xs text-ink-soft">Department of ICE · DIU</p>
            </div>
          </div>

          {/* Login card */}
          <div className="rounded-2xl border border-line bg-white p-7 shadow-sm sm:p-9">
            <div className="mb-8">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-ink">
                <span className="size-2 rounded-full bg-emerald-500" />
                SECURE STUDENT PORTAL
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink">Welcome back.</h2>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Sign in to access your presentation dashboard and departmental events.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <Field label="Student ID">
                <div className="relative">
                  <User size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                  <input
                    className={`${inputClass} pl-11`}
                    type="text"
                    placeholder="e.g. 262-50-001"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={studentId}
                    onChange={e => setStudentId(e.target.value)}
                  />
                </div>
              </Field>

              <Field label="Password">
                <div className="relative">
                  <LockKeyhole size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                  <input
                    className={`${inputClass} pl-11 pr-11`}
                    type={show ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(s => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>

              {error && (
                <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2.5 text-sm text-danger">
                  {error}
                </p>
              )}

              <Button type="submit" busy={busy} className="w-full">
                Sign in to your account
                <ArrowRight size={17} />
              </Button>

              <p className="flex items-start gap-2.5 rounded-lg bg-paper p-3.5 text-xs leading-5 text-ink-soft">
                <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                Your account is managed by your Batch CR. If you don't have login credentials, contact your CR to get
                your account created.
              </p>
            </form>
          </div>

          {/* Footer */}
          <div className="mt-7 text-center">
            <div className="mb-3 flex items-center justify-center gap-3 lg:hidden">
              <img src={DIU_LOGO} alt="DIU logo" className="h-8 w-auto object-contain" />
              <span className="text-xs font-medium text-ink-soft">Daffodil International University</span>
            </div>
            <p className="text-xs text-ink-soft/70">© {new Date().getFullYear()} ICE Presentation Hub</p>
            <p className="mt-1 text-xs text-ink-soft/50">Department of Information & Communication Engineering</p>
            <DevCredit className="mt-3 text-xs text-ink-soft/60 [&_a]:text-ink" />
          </div>
        </div>
      </section>
    </main>
  )
}
