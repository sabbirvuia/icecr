import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { isSupabaseConfigured } from './lib/supabase'
import { Button, FullScreen, Spinner } from './components/ui'
import Layout from './components/Layout'
import Login from './pages/Login'
import Schedule from './pages/Schedule'
import Resources from './pages/Resources'
import Course from './pages/Course'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Members from './pages/Members'

export default function App() {
  const { session, profile, profileError, email, loading, isMainCR, signOut } = useAuth()

  if (!isSupabaseConfigured) {
    return (
      <FullScreen>
        <div className="max-w-md">
          <h1 className="font-display text-2xl font-bold">Supabase is not connected</h1>
          <p className="mt-2 text-ink-soft">Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code> (locally) or in your Vercel project settings, then restart or redeploy.</p>
        </div>
      </FullScreen>
    )
  }
  if (loading) return <FullScreen><Spinner label="Loading…" /></FullScreen>
  if (!session) return <Login />
  if (!profile) {
    return (
      <FullScreen>
        <div className="max-w-md">
          <h1 className="font-display text-2xl font-bold">Your account is not set up</h1>
          <p className="mt-2 text-ink-soft">You are signed in{email ? <> as <strong>{email}</strong></> : null}, but the app could not load a profile for this login.</p>
          <p className="mt-3 rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">
            {profileError ? `Database error: ${profileError}` : 'No profile row exists for this login. If you are the CR, run supabase/schema.sql in the Supabase SQL Editor, then sign in again.'}
          </p>
          <Button className="mt-5" onClick={signOut}>Sign out</Button>
        </div>
      </FullScreen>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Schedule />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources/:courseId" element={<Course />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="members" element={isMainCR ? <Members /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
