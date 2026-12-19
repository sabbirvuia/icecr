/**
 * Supabase session + the signed-in person's profile.
 *   isCR     = main CR or Co-CR (can manage content)
 *   isMainCR = main CR only (Members page)
 * The role is read from the profiles table, which the browser can only read, so it cannot be faked.
 * The real enforcement is the database's row level security (see supabase/*.sql).
 */
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { disablePushQuietly } from '@/lib/push'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [profileError, setProfileError] = useState('')
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const userId = session?.user?.id

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (!data.session) setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    if (!userId) { setProfile(null); setProfileError(''); return }
    let cancelled = false
    setLoading(true)
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle().then(({ data, error }) => {
      if (cancelled) return
      setProfile(data)
      setProfileError(error ? error.message : '')
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [userId])

  const value = {
    session,
    profile,
    profileError,
    email: session?.user?.email,
    loading,
    role: profile?.role,
    isCR: ['cr', 'co_cr'].includes(profile?.role), // main CR or co-CR: all content powers
    isMainCR: profile?.role === 'cr',          // only the main CR manages members
    signIn: (email, password) => supabase.auth.signInWithPassword({ email: email.trim(), password }),
    // Remove this device's push subscription first (needs the login token), then sign out.
    signOut: async () => {
      await disablePushQuietly()
      return supabase.auth.signOut()
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
