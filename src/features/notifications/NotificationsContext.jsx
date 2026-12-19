/**
 * Announcements + unread tracking for the signed-in user.
 *
 * - `items`       announcements, oldest -> newest (latest 100)
 * - `unread`      announcements from OTHER people newer than the user's "last read" mark
 * - `markAllRead` moves the mark forward (stored per user in announcement_reads)
 *
 * Stays fresh with a Supabase Realtime subscription, plus a reload whenever the tab
 * becomes visible again (covers a phone that was asleep and missed the live event).
 * Mounted once, inside the Layout, so the bell, the nav badge, the popup and the
 * Notifications page all share the same data.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { syncPush } from '@/lib/push'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui'

const LIMIT = 100
const NotificationsContext = createContext(null)
export const useNotifications = () => useContext(NotificationsContext)

export function NotificationsProvider({ children }) {
  const { session, profile } = useAuth()
  const toast = useToast()
  const uid = session.user.id

  const [items, setItems] = useState(null) // null = still loading
  const [lastReadAt, setLastReadAt] = useState(null) // ISO string, or null = never opened
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [list, read] = await Promise.all([
      supabase
        .from('announcements')
        .select('id, title, body, created_by, created_at, edited_at, author:profiles!created_by(full_name, role)')
        .order('created_at', { ascending: false })
        .limit(LIMIT),
      supabase.from('announcement_reads').select('last_read_at').eq('user_id', uid).maybeSingle(),
    ])
    const err = list.error || read.error
    if (err) {
      setError(err.message)
      setItems(prev => prev ?? [])
      return
    }
    setError('')
    setItems([...list.data].reverse())
    setLastReadAt(read.data?.last_read_at ?? null)
  }, [uid])

  useEffect(() => { load() }, [load])

  // Live updates + catch-up when the app returns to the foreground.
  useEffect(() => {
    const channel = supabase
      .channel(`announcements-${uid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => load())
      .subscribe()
    const onVisible = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [uid, load])

  // If this browser already has push alerts on, attach them to the account that just signed in.
  useEffect(() => { syncPush() }, [uid])

  // Someone who never opened Notifications only sees announcements posted after their account existed.
  const readSince = useMemo(() => Date.parse(lastReadAt ?? profile.created_at), [lastReadAt, profile.created_at])

  const unread = useMemo(
    () => (items ?? []).filter(i => i.created_by !== uid && Date.parse(i.created_at) > readSince),
    [items, uid, readSince],
  )

  const markAllRead = useCallback(async () => {
    if (!items?.length) return
    const newest = items.reduce((a, b) => (Date.parse(b.created_at) > Date.parse(a.created_at) ? b : a)).created_at
    if (Date.parse(newest) <= readSince) return
    setLastReadAt(newest) // optimistic: the badge clears instantly
    const { error: saveError } = await supabase.from('announcement_reads').upsert({ user_id: uid, last_read_at: newest })
    if (saveError) toast.error(`Could not save read status: ${saveError.message}`)
  }, [items, uid, readSince, toast])

  const value = useMemo(
    () => ({ items, error, loading: items === null, unread, unreadCount: unread.length, readSince, markAllRead, reload: load }),
    [items, error, unread, readSince, markAllRead, load],
  )
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}
