/**
 * Modal form to add or edit a course (title, code, semester, theory/lab, teacher).
 */
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button, Field, Modal, inputClass, useToast } from '@/components/ui'

export default function CourseForm({ course, semester = 1, onClose, onSaved }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const payload = {
      code: f.get('code').trim() || null,
      title: f.get('title').trim(),
      type: f.get('type'),
      teacher: f.get('teacher').trim() || null,
      semester_no: Number(f.get('semester')),
    }
    setBusy(true)
    const { error } = course
      ? await supabase.from('courses').update(payload).eq('id', course.id)
      : await supabase.from('courses').insert(payload)
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success(course ? 'Course updated.' : 'Course added.')
    onSaved()
  }

  return (
    <Modal title={course ? 'Edit course' : 'Add course'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Course title"><input name="title" required maxLength={120} defaultValue={course?.title} className={inputClass} placeholder="Physics" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Course code (optional)"><input name="code" maxLength={20} defaultValue={course?.code || ''} className={inputClass} placeholder="PHY-101" /></Field>
          <Field label="Semester">
            <select name="semester" defaultValue={course?.semester_no ?? semester} className={inputClass}>
              {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Type" hint="Theory courses get assignments. Lab courses get lab reports.">
          <select name="type" defaultValue={course?.type || 'theory'} className={inputClass}>
            <option value="theory">Theory</option>
            <option value="lab">Lab</option>
          </select>
        </Field>
        <Field label="Teacher (optional)"><input name="teacher" maxLength={80} defaultValue={course?.teacher || ''} className={inputClass} /></Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>{course ? 'Save changes' : 'Add course'}</Button>
        </div>
      </form>
    </Modal>
  )
}
