/**
 * Numbered class materials of a course, each with any number of files.
 * Everyone can view/download; CR / Co-CR can add, reorder, edit and delete.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Download, Eye, FileText, FileImage, File as FileIcon, Pencil, Plus, Trash2, X } from 'lucide-react'
import { MAX_FILE_SIZE, supabase } from '@/lib/supabase'
import { canPreview, checkFile, downloadFile, isImage, safeName } from '@/lib/files'
import { fmtSize } from '@/lib/format'
import { Button, EmptyState, Field, Modal, Spinner, inputClass, useToast } from '@/components/ui'
import FileViewer from '@/components/files/FileViewer'

const CB = 'course-files'

function FileRow({ file, isCR, onView, onRemove }) {
  const toast = useToast()
  const Icon = isImage(file.file_name) ? FileImage : file.file_name.toLowerCase().endsWith('.pdf') ? FileText : FileIcon
  return (
    <li className="flex items-center gap-3 rounded-lg bg-paper px-3 py-2">
      <Icon size={18} className="shrink-0 text-signal-dark" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.file_name}</p>
        <p className="text-xs text-ink-soft">{fmtSize(file.file_size)}</p>
      </div>
      {canPreview(file.file_name) && <Button variant="secondary" className="px-3! py-1.5!" onClick={() => onView(file)}><Eye size={15} />View</Button>}
      <Button variant="secondary" className="px-3! py-1.5!" onClick={() => downloadFile(CB, file.storage_path, file.file_name).catch(e => toast.error(e.message))} aria-label={`Download ${file.file_name}`}><Download size={15} /><span className="hidden sm:inline">Download</span></Button>
      {isCR && <button onClick={() => onRemove(file)} className="rounded-md p-1.5 text-danger hover:bg-danger-tint" aria-label={`Remove ${file.file_name}`}><X size={16} /></button>}
    </li>
  )
}

function MaterialForm({ course, material, nextOrder, onClose, onSaved }) {
  const toast = useToast()
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const files = [...fileRef.current.files]
    for (const file of files) { const p = checkFile(file, MAX_FILE_SIZE); if (p) return toast.error(p) }

    setBusy(true)
    const fields = { title: f.get('title').trim(), description: f.get('description').trim() || null }
    let id = material?.id
    if (material) {
      const { error } = await supabase.from('materials').update(fields).eq('id', id)
      if (error) { setBusy(false); return toast.error(error.message) }
    } else {
      const { data, error } = await supabase.from('materials').insert({ ...fields, course_id: course.id, order_no: nextOrder }).select('id').single()
      if (error) { setBusy(false); return toast.error(error.message) }
      id = data.id
    }

    let failed = 0
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setProgress(`Uploading ${i + 1} of ${files.length}…`)
      const path = `${course.id}/${id}/${Date.now()}-${i}-${safeName(file.name)}`
      const up = await supabase.storage.from(CB).upload(path, file, { contentType: file.type || 'application/octet-stream' })
      if (up.error) { failed++; continue }
      const ins = await supabase.from('material_files').insert({ material_id: id, file_name: file.name, storage_path: path, file_size: file.size, mime_type: file.type || null })
      if (ins.error) { failed++; await supabase.storage.from(CB).remove([path]) }
    }
    setBusy(false)
    if (failed) toast.error(`${failed} file(s) could not be uploaded. The rest were saved.`)
    else toast.success(material ? 'Saved.' : 'Class material added.')
    onSaved()
  }

  return (
    <Modal title={material ? 'Edit class material' : 'Add class material'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Title"><input name="title" required maxLength={140} defaultValue={material?.title} className={inputClass} placeholder="Class 3: Young modulus" autoFocus /></Field>
        <Field label="Note (optional)"><textarea name="description" rows={2} defaultValue={material?.description || ''} className={inputClass} /></Field>
        <Field label={material ? 'Add more files' : 'Files'} hint="PDF, images, Word, PowerPoint or any other file. Up to 50 MB each. You can pick several.">
          <input ref={fileRef} type="file" multiple className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-sm file:text-white`} />
        </Field>
        <div className="flex items-center justify-end gap-3 pt-2">
          {busy && progress && <span className="text-sm text-ink-soft">{progress}</span>}
          <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="signal" busy={busy}>{material ? 'Save' : 'Add material'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Materials({ course, isCR }) {
  const toast = useToast()
  const [list, setList] = useState(null)
  const [form, setForm] = useState(null) // 'new' | material
  const [viewing, setViewing] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('materials').select('*, material_files(*)')
      .eq('course_id', course.id).order('order_no').order('created_at')
    if (error) { toast.error(error.message); setList([]); return }
    setList(data.map(m => ({ ...m, material_files: [...m.material_files].sort((a, b) => a.created_at.localeCompare(b.created_at)) })))
  }, [course.id, toast])
  useEffect(() => { load() }, [load])

  async function move(i, dir) {
    const next = [...list]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    const changed = next.map((m, idx) => ({ m, order: idx + 1 })).filter(x => x.m.order_no !== x.order)
    setList(next.map((m, idx) => ({ ...m, order_no: idx + 1 })))
    await Promise.all(changed.map(x => supabase.from('materials').update({ order_no: x.order }).eq('id', x.m.id)))
  }

  async function removeMaterial(m) {
    if (!window.confirm(`Delete "${m.title}" and its ${m.material_files.length} file(s)?`)) return
    const paths = m.material_files.map(f => f.storage_path)
    if (paths.length) await supabase.storage.from(CB).remove(paths)
    const { error } = await supabase.from('materials').delete().eq('id', m.id)
    if (error) return toast.error(error.message)
    toast.success('Deleted.')
    load()
  }

  async function removeFile(file) {
    if (!window.confirm(`Remove ${file.file_name}?`)) return
    const { error } = await supabase.from('material_files').delete().eq('id', file.id)
    if (error) return toast.error(error.message)
    await supabase.storage.from(CB).remove([file.storage_path])
    load()
  }

  if (list === null) return <Spinner label="Loading materials…" />

  const nextOrder = list.reduce((mx, m) => Math.max(mx, m.order_no), 0) + 1
  return (
    <div>
      {isCR && <div className="mb-4 flex justify-end"><Button variant="signal" onClick={() => setForm('new')}><Plus size={18} />Add class material</Button></div>}
      {list.length === 0 ? (
        <EmptyState title="No materials yet">{isCR ? 'Add class 1 to get started. Members will see it in order.' : 'Your CR has not uploaded materials for this course yet.'}</EmptyState>
      ) : (
        <ol className="space-y-3">
          {list.map((m, i) => (
            <li key={m.id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-signal-tint text-sm font-semibold text-signal-dark">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-bold leading-snug">{m.title}</h3>
                  {m.description && <p className="mt-0.5 whitespace-pre-line text-sm text-ink-soft">{m.description}</p>}
                </div>
                {isCR && (
                  <div className="flex shrink-0 gap-0.5">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-md p-1.5 text-ink-soft hover:bg-ink/5" aria-label="Move up"><ArrowUp size={16} /></button>
                    <button onClick={() => move(i, 1)} disabled={i === list.length - 1} className="rounded-md p-1.5 text-ink-soft hover:bg-ink/5" aria-label="Move down"><ArrowDown size={16} /></button>
                    <button onClick={() => setForm(m)} className="rounded-md p-1.5 text-ink-soft hover:bg-ink/5" aria-label="Edit"><Pencil size={16} /></button>
                    <button onClick={() => removeMaterial(m)} className="rounded-md p-1.5 text-danger hover:bg-danger-tint" aria-label="Delete"><Trash2 size={16} /></button>
                  </div>
                )}
              </div>
              {m.material_files.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {m.material_files.map(f => <FileRow key={f.id} file={f} isCR={isCR} onView={setViewing} onRemove={removeFile} />)}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
      {form && <MaterialForm course={course} material={form === 'new' ? null : form} nextOrder={nextOrder} onClose={() => setForm(null)} onSaved={() => { setForm(null); load() }} />}
      {viewing && <FileViewer bucket={CB} path={viewing.storage_path} name={viewing.file_name} onClose={() => setViewing(null)} />}
    </div>
  )
}
