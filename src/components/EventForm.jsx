import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { toLocalInput } from '../lib/format'
import { Button, Field, Modal, inputClass, useToast } from './ui'

/** Create (no `event`) or edit (with `event`) a presentation event. */
export default function EventForm({ event, onClose, onSaved }) {
  const { session } = useAuth()
  const toast = useToast()
  const [busy, setBusy] = useState(false)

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
      : await supabase.from('events').insert({ ...payload, status: 'open', created_by: session.user.id })
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success(event ? 'Event updated.' : 'Event created.')
    onSaved()
  }

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Event name">
          <input name="title" required maxLength={120} defaultValue={event?.title} className={inputClass} placeholder="Optical Communication presentation" autoFocus />
        </Field>
        <Field label="Details (optional)">
          <textarea name="description" rows={3} defaultValue={event?.description || ''} className={inputClass} placeholder="Topic, slide count, anything members should know." />
        </Field>
        <Field label="Upload deadline (optional)" hint="After the deadline, members can no longer upload or replace files.">
          <input name="deadline" type="datetime-local" defaultValue={toLocalInput(event?.deadline)} className={inputClass} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>{event ? 'Save changes' : 'Create event'}</Button>
        </div>
      </form>
    </Modal>
  )
}
