/**
 * Modal form to add or edit one schedule item (quiz, exam, class, notice...).
 */
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { ITEM_TYPES, TYPES } from '@/lib/schedule'
import { Button, Field, Modal, inputClass, useToast } from '@/components/ui'

/** Add or edit a schedule item (quiz, assignment, viva, mid, class, notice...). */
export default function ScheduleForm({ item, courses, defaultCourse = '', onClose, onSaved }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const payload = {
      type: f.get('type'),
      course_id: f.get('course') || null,
      title: f.get('title').trim(),
      due_date: f.get('date'),
      due_time: f.get('time') || null,
      topics: f.get('topics').trim() || null,
      details: f.get('details').trim() || null,
      bring: f.get('bring').trim() || null,
    }
    setBusy(true)
    const { error } = item
      ? await supabase.from('schedule_items').update(payload).eq('id', item.id)
      : await supabase.from('schedule_items').insert(payload)
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success(item ? 'Updated.' : 'Added to the schedule.')
    onSaved()
  }

  return (
    <Modal title={item ? 'Edit schedule item' : 'Add to schedule'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Type">
            <select name="type" defaultValue={item?.type || 'quiz'} className={inputClass}>
              {ITEM_TYPES.map(t => <option key={t} value={t}>{TYPES[t].label}</option>)}
            </select>
          </Field>
          <Field label="Course">
            <select name="course" defaultValue={item?.course_id || defaultCourse} className={inputClass}>
              <option value="">General (no course)</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.code ? `${c.code} · ` : ''}{c.title}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Title"><input name="title" required maxLength={140} defaultValue={item?.title} className={inputClass} placeholder="Physics quiz" autoFocus /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date"><input name="date" type="date" required defaultValue={item?.due_date} className={inputClass} /></Field>
          <Field label="Time (optional)"><input name="time" type="time" defaultValue={item?.due_time?.slice(0, 5) || ''} className={inputClass} /></Field>
        </div>
        <Field label="Topics / syllabus (optional)"><input name="topics" maxLength={300} defaultValue={item?.topics || ''} className={inputClass} placeholder="Young modulus, effective mass" /></Field>
        <Field label="Details (optional)"><textarea name="details" rows={3} defaultValue={item?.details || ''} className={inputClass} placeholder="Rules, marks, how to submit…" /></Field>
        <Field label="Bring / prepare (optional)"><input name="bring" maxLength={200} defaultValue={item?.bring || ''} className={inputClass} placeholder="8 previous lab reports" /></Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>{item ? 'Save changes' : 'Add'}</Button>
        </div>
      </form>
    </Modal>
  )
}
