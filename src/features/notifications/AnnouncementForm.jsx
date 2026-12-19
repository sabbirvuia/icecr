import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button, Field, Modal, inputClass, useToast } from '@/components/ui'

/** Edit an existing announcement (CR / Co-CR). New ones are posted from the composer on the page. */
export default function AnnouncementForm({ announcement, onClose, onSaved }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = f.get('body').trim()
    if (!body) return toast.error('The message cannot be empty.')
    setBusy(true)
    const { error } = await supabase
      .from('announcements')
      .update({ title: f.get('title').trim() || null, body })
      .eq('id', announcement.id)
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success('Announcement updated.')
    onSaved()
  }

  return (
    <Modal title="Edit announcement" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Title (optional)">
          <input name="title" maxLength={120} defaultValue={announcement.title || ''} className={inputClass} placeholder="Short heading" />
        </Field>
        <Field label="Message">
          <textarea name="body" required rows={6} maxLength={2000} defaultValue={announcement.body} className={inputClass} autoFocus />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>Save changes</Button>
        </div>
      </form>
    </Modal>
  )
}
