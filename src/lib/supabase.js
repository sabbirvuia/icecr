/**
 * Supabase browser client + shared constants.
 * Only the PUBLISHABLE key lives here. The service-role key is server-only (see /api).
 */
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key && !url.includes('YOUR_PROJECT'))

export const supabase = isSupabaseConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

export const BUCKET = 'presentations'
export const MAX_FILE_SIZE = 50 * 1024 * 1024
export const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
