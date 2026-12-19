/**
 * File helpers: blocked extensions, type checks, size check, signed download URLs.
 * Storage buckets are private; files are only ever opened through short-lived signed URLs.
 */
import { supabase } from './supabase'

export const BLOCKED_EXT = ['exe', 'bat', 'cmd', 'msi', 'scr', 'com', 'vbs', 'ps1', 'jar', 'apk', 'sh', 'dll']

export const extOf = name => (String(name).split('.').pop() || '').toLowerCase()
export const isPdf = name => extOf(name) === 'pdf'
export const isImage = name => ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(extOf(name))
export const canPreview = name => isPdf(name) || isImage(name)
export const safeName = name => String(name).replace(/[^\w.\-]+/g, '_')

/** Returns an error message, or '' if the file is fine. */
export function checkFile(file, maxBytes) {
  if (BLOCKED_EXT.includes(extOf(file.name))) return `".${extOf(file.name)}" files are not allowed for safety. Zip it or use another format.`
  if (file.size === 0) return `${file.name} is empty.`
  if (file.size > maxBytes) return `${file.name} is too large. The limit is ${Math.round(maxBytes / 1024 / 1024)} MB.`
  return ''
}

export async function signedUrl(bucket, path, { download } = {}) {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300, download ? { download } : undefined)
  if (error) throw error
  return data.signedUrl
}

export async function downloadFile(bucket, path, name) {
  window.location.assign(await signedUrl(bucket, path, { download: name }))
}
