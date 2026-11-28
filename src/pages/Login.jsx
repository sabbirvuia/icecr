
import { useState } from 'react'
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Presentation,
  LockKeyhole,
  Mail,
  Sparkles,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { Button, Field, Wave, inputClass } from '../components/ui'

const DIU_LOGO = 'https://daffodilvarsity.edu.bd/images/logo.svg'

const ICE_LOGO =
  'https://scontent.fdac5-2.fna.fbcdn.net/v/t39.30808-1/409087012_788245926659127_5972406224684881505_n.jpg?stp=dst-jpg_tt6&cstp=mx1080x1080&ctp=s200x200&_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=2d3e12&_nc_eui2=AeHe3TyDD1u4hK4fIx1fAMuyjHrTWuJ5J4KMetNa4nkngpm7yTvCF3Mo7lsnPGytnpJBUNaWIBBHXcXOr2ww-wOO&_nc_ohc=Ow76AuUrP1kQ7kNvwHPKGlC&_nc_oc=AdosSdDNIWfOt7lApdkB4ETORRQFrrisqUydq-kWekkh8N5KK4ZI1lGRdqhgA5zTguk&_nc_zt=24&_nc_ht=scontent.fdac5-2.fna&_nc_gid=HCA7a05oC-iM9H5INph5CQ&_nc_ss=7b3a8&oh=00_AQVD_NTyn6jaWI29E7jpg3DdOQpPe8zOzDi7h_svmnGo-g&oe=6B0E7686'

export default function Login() {
  const { signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const { error } = await signIn(email.trim(), password)

      if (error) {
        setError(
          /invalid login/i.test(error.message)
            ? 'Email or password is incorrect.'
            : error.message
        )
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-page grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">

      <style>{`
        @keyframes login-fade-up {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes login-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }

        @keyframes login-pulse {
          0%, 100% { opacity: .35; transform: scale(1); }
          50% { opacity: .65; transform: scale(1.08); }
        }

        @keyframes login-shine {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }

        .login-enter {
          animation: login-fade-up .75s cubic-bezier(.2,.8,.2,1) both;
        }

        .login-delay-1 { animation-delay: .12s; }
        .login-delay-2 { animation-delay: .24s; }
        .login-delay-3 { animation-delay: .36s; }

        .login-float {
          animation: login-float 7s ease-in-out infinite;
        }

        .login-float-slow {
          animation: login-float 10s ease-in-out infinite;
          animation-delay: -3s;
        }

        .login-orb {
          animation: login-pulse 8s ease-in-out infinite;
        }

        .login-input {
          transition: border-color .2s ease, box-shadow .2s ease,
            background .2s ease;
        }

        .login-input:focus-within {
          border-color: #6479b5;
          box-shadow: 0 0 0 4px rgba(100,121,181,.12);
          background: white;
        }

        .login-logo {
          transition: transform .25s ease;
        }

        .login-logo:hover {
          transform: translateY(-3px);
        }

        .login-submit {
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .login-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(22,35,75,.18);
        }

        @media (prefers-reduced-motion: reduce) {
          .login-page *,
          .login-page *::before,
          .login-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* LEFT: BRANDING PANEL */}
      <section className="relative hidden overflow-hidden bg-ink px-10 py-9 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12">

        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="login-orb absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="login-float absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,.8) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        {/* Brand header */}
        <div className="relative z-10 login-enter">
          <div className="flex items-center gap-4">
            <div className="login-logo flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-lg">
              <img
                src={ICE_LOGO}
                alt="ICE Department logo"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="font-display text-xl font-bold tracking-tight">
                ICE Presentation Hub
              </p>
              <p className="mt-1 text-xs tracking-[0.16em] text-white/55">
                DEPARTMENTAL PRESENTATION PORTAL
              </p>
            </div>
          </div>
        </div>

        {/* Main hero */}
        <div className="relative z-10 max-w-xl">
          <div className="login-enter login-delay-1 mb-6 mt-1 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm text-blue-100">
            <Sparkles size={15} />
            <span>One platform. Every possibility.</span>
          </div>

          <h1 className="login-enter login-delay-1 font-display text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
           Your academic life 
            <span className="mt-2 block text-blue-300">
              organized.
            </span>
          </h1>

          <p className="login-enter login-delay-2 mt-7 max-w-md text-base leading-8 text-white/65 xl:text-lg">
            A unified digital platform for the Department of ICE to manage academic activities, share resources, coordinate batch communication, and simplify everyday student tasks — with room to grow into a smarter online CR platform.
          </p>

          {/* Feature cards */}
          <div className="login-enter login-delay-3 mt-10 grid max-w-lg grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
              <Presentation className="mb-3 text-blue-300" size={22} />
              <p className="text-sm font-semibold">Presentation Events</p>
              <p className="mt-1 text-xs text-white/50">
                Organized academic activities
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
              <ShieldCheck className="mb-3 text-blue-300" size={22} />
              <p className="text-sm font-semibold">Secure Access</p>
              <p className="mt-1 text-xs text-white/50">
                Role-based access control
              </p>
            </div>
          </div>
        </div>

        {/* Bottom branding */}
        <div className="relative z-10">
          <Wave className="pointer-events-none absolute -bottom-5 left-0 h-36 w-full opacity-35" />

          <div className="relative flex items-center justify-between gap-5 border-t border-white/10 pt-6">
            <div>
              <p className="text-sm font-medium text-white/80">
                Department of Information & Communication Engineering
              </p>
              <p className="mt-1 text-xs text-white/45">
                Daffodil International University
              </p>
            </div>

            <img
              src={DIU_LOGO}
              alt="Daffodil International University logo"
              className="h-12 w-auto rounded bg-white p-1.5 object-contain"
            />
          </div>

          <p className="mt-5 text-xs text-white/35">
            Developed by{' '}
            <a
              href="https://sabbirvuia.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-300 transition hover:text-white hover:underline"
            >
              SV.
            </a>
          </p>
        </div>
      </section>

      {/* RIGHT: LOGIN PANEL */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-5 py-10 sm:px-8">

        {/* Mobile background decoration */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl lg:hidden" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-indigo-200/25 blur-3xl lg:hidden" />

        <div className="relative z-10 w-full max-w-md">

          {/* Mobile branding */}
          <div className="login-enter mb-10 flex items-center justify-center gap-4 lg:hidden">
            <img
              src={ICE_LOGO}
              alt="ICE Department logo"
              className="h-14 w-14 rounded-xl bg-white p-1.5 object-contain shadow-sm"
            />
            <div>
              <h1 className="font-display text-xl font-bold text-ink">
                ICE Presentation Hub
              </h1>
              <p className="mt-1 text-xs text-ink-soft">
                Department of ICE · DIU
              </p>
            </div>
          </div>

          {/* Login card */}
          <div className="login-enter login-delay-1 rounded-[28px] border border-white bg-white/90 p-7 shadow-[0_20px_70px_rgba(25,39,75,0.09)] backdrop-blur-xl sm:p-10">

            {/* Card header */}
            <div className="mb-9">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-ink">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  SECURE STUDENT PORTAL
                </div>

                <LockKeyhole size={19} className="text-ink-soft/60" />
              </div>

              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Welcome back.
              </h2>

              <p className="mt-3 text-sm leading-6 text-ink-soft">
                Sign in to access your presentation dashboard and
                departmental events.
              </p>
            </div>

            {/* Login form */}
            <form onSubmit={submit} className="space-y-6">

              <Field label="University Email">
                <div className="login-input relative flex items-center rounded-xl border-none outline-0 border-gray-200 bg-gray-50">
                  <Mail
                    size={18}
                    className="ml-4 shrink-0 text-ink-soft/60"
                  />
                  <input
                    className={`${inputClass}`}
                    type="email"
                    placeholder="yourid@diu.edu.bd"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </Field>

              <Field label="Password">
                <div className="login-input relative flex items-center rounded-xl border border-gray-200 bg-gray-50">
                  <LockKeyhole
                    size={18}
                    className="ml-4 shrink-0 text-ink-soft/60"
                  />
                  <input
                    className={`${inputClass}  pr-12`}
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
                    className="absolute right-3 rounded-lg p-2 text-ink-soft transition hover:bg-ink/5 hover:text-ink"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-100 bg-danger-tint px-4 py-3 text-sm text-danger"
                >
                  {error}
                </div>
              )}

              <div className="login-submit pt-1">
                <Button
                  type="submit"
                  busy={busy}
                  className="w-full"
                >
                  <span className="flex items-center justify-center gap-2">
                    Sign in to your account
                    <ArrowRight size={17} />
                  </span>
                </Button>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-blue-50/70 p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-ink-soft"
                />
                <p className="text-xs leading-5 text-ink-soft">
                  Your account is managed by your Batch CR.
                  If you don't have login credentials, contact your CR
                  to get your account created.
                </p>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="login-enter login-delay-2 mt-7 text-center">
            <div className="mb-3 flex items-center justify-center gap-3 lg:hidden">
              <img src={DIU_LOGO} alt="DIU logo" className="h-8 w-auto object-contain" />
              <span className="text-xs font-medium text-ink-soft">
                Daffodil International University
              </span>
            </div>

            <p className="text-xs text-ink-soft/70">
              © {new Date().getFullYear()} ICE Presentation Hub
            </p>
            <p className="mt-1 text-xs text-ink-soft/50">
              Department of Information & Communication Engineering
            </p>
            <p className="mt-3 text-xs text-ink-soft/60">
              Developed by{' '}
              <a
                href="https://sabbirvuia.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink hover:underline"
              >
                SV.
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
