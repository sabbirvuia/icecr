/**
 * Modal form to create or edit an event / assignment / lab report. `fixed` pins course and kind.
 */
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { toLocalInput } from '@/lib/format'
import { Button, Field, Modal, inputClass, useToast } from '@/components/ui'

/** Create (no `event`) or edit (with `event`). `fixed` = { course_id, kind } for assignments / lab reports. */
export default function EventForm({ event, fixed, onClose, onSaved }) {
  const { session } = useAuth()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const kind = event?.kind || fixed?.kind || 'presentation'
  const noun = kind === 'lab_report' ? 'lab report' : kind === 'assignment' ? 'assignment' : 'event'

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const deadline = f.get('deadline')
    const payload = {
      title: f.get('title').trim(),
      description: f.get('description').trim() || null,
      deadline: deadline ? new Date(deadline).toISOString() : null,
    }
    setBusy(true)
    const { error } = event
      ? await supabase.from('events').update(payload).eq('id', event.id)
      : await supabase.from('events').insert({ ...payload, status: 'open', created_by: session.user.id, ...(fixed || {}) })
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success(event ? 'Updated.' : `${noun[0].toUpperCase() + noun.slice(1)} created.`)
    onSaved()
  }

  return (
    <Modal title={`${event ? 'Edit' : 'New'} ${noun}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name">
          <input name="title" required maxLength={120} defaultValue={event?.title} className={inputClass}
            placeholder={kind === 'lab_report' ? 'Lab report 3: Young modulus' : kind === 'assignment' ? 'Assignment 1' : 'Optical Communication presentation'} autoFocus />
        </Field>
        <Field label="Details (optional)">
          <textarea name="description" rows={3} defaultValue={event?.description || ''} className={inputClass} placeholder="Instructions, format, anything members should know." />
        </Field>
        <Field label="Upload deadline (optional)" hint="After the deadline, members can no longer upload or replace files.">
          <input name="deadline" type="datetime-local" defaultValue={toLocalInput(event?.deadline)} className={inputClass} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>{event ? 'Save changes' : `Create ${noun}`}</Button>
        </div>
      </form>
    </Modal>
  )
}
