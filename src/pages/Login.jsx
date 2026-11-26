import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Button, Field, Wave, inputClass } from '../components/ui'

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
    const { error } = await signIn(email, password)
    if (error) {
      setError(/invalid login/i.test(error.message) ? 'Email or password is incorrect.' : error.message)
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="font-display text-xl font-bold">ICE Presentation Hub</div>
        <div className="relative z-10 max-w-md">
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight">Upload your slides. Present on time.</h1>
          <p className="mt-5 text-lg text-white/70">Every event, every deadline and every presentation file for the department, in one place.</p>
        </div>
        <Wave className="absolute inset-x-0 bottom-24 h-56 opacity-90" />
        <div className="text-sm text-white/50">Department of ICE</div>
      </section>

      <section className="flex items-center justify-center bg-paper p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div>
            <h2 className="font-display text-3xl font-bold">Sign in</h2>
            <p className="mt-1 text-sm text-ink-soft">Use the email and password your CR gave you.</p>
          </div>

          <Field label="Email">
            <input className={inputClass} type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
          </Field>

          <Field label="Password">
            <div className="relative">
              <input className={`${inputClass} pr-11`} type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow(s => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-soft hover:bg-ink/5" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          {error && <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}

          <Button type="submit" busy={busy} className="w-full">Sign in</Button>
          <p className="text-center text-xs text-ink-soft">No account yet? Ask your CR to create one for you.</p>
        </form>
      </section>
    </div>
  )
}
