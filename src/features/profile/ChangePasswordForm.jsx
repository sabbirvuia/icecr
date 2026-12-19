import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { Button, Field, inputClass, useToast } from '@/components/ui'

const MIN_LENGTH = 8

/**
 * Any signed-in user changes their OWN password here.
 * The current password is checked first, so someone who finds an unlocked phone cannot change it.
 * (CR-side "reset password" on the Members page still exists for people who forgot theirs.)
 */
export default function ChangePasswordForm() {
  const { session } = useAuth()
  const toast = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (next.length < MIN_LENGTH) return setError(`The new password needs at least ${MIN_LENGTH} characters.`)
    if (next !== confirm) return setError('The two new passwords do not match.')
    if (next === current) return setError('The new password must be different from the current one.')

    setBusy(true)
    // 1) prove they know the current password  2) set the new one
    const check = await supabase.auth.signInWithPassword({ email: session.user.email, password: current })
    if (check.error) {
      setBusy(false)
      return setError(/invalid login/i.test(check.error.message) ? 'The current password is incorrect.' : check.error.message)
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: next })
    setBusy(false)
    if (updateError) return setError(updateError.message)

    setCurrent(''); setNext(''); setConfirm('')
    toast.success('Password changed. Use the new one next time you sign in.')
  }

  const type = show ? 'text' : 'password'
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Current password">
        <input type={type} value={current} onChange={e => setCurrent(e.target.value)} required autoComplete="current-password" className={inputClass} />
      </Field>
      <Field label="New password" hint={`At least ${MIN_LENGTH} characters.`}>
        <input type={type} value={next} onChange={e => setNext(e.target.value)} required minLength={MIN_LENGTH} autoComplete="new-password" className={inputClass} />
      </Field>
      <Field label="Confirm new password">
        <input type={type} value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={MIN_LENGTH} autoComplete="new-password" className={inputClass} />
      </Field>

      {error && <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2.5 text-sm text-danger">{error}</p>}

      <div className="flex items-center justify-between gap-3 pt-1">
        <button type="button" onClick={() => setShow(s => !s)} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}{show ? 'Hide' : 'Show'} passwords
        </button>
        <Button type="submit" variant="signal" busy={busy}>Change password</Button>
      </div>
    </form>
  )
}
