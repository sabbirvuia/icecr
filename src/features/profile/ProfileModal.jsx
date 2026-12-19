import { LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { initials } from '@/lib/format'
import { roleLabel } from '@/lib/roles'
import { Badge, Button, Modal } from '@/components/ui'
import { PushToggle } from '@/features/notifications/PushToggle'
import ChangePasswordForm from './ChangePasswordForm'

/** "My profile" popup: who I am, change my password, push alerts for this device, sign out. */
export default function ProfileModal({ onClose }) {
  const { profile, role, signOut } = useAuth()

  return (
    <Modal title="My profile" onClose={onClose}>
      <div className="flex items-center gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-linear-to-br from-blue-600 to-teal-500 text-lg font-bold text-white shadow-md">
          {initials(profile?.full_name || 'Student')}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold">{profile?.full_name || 'Student'}</p>
          <p className="truncate text-sm text-ink-soft">{profile?.student_id || profile?.email}</p>
          <div className="mt-1"><Badge tone={role === 'member' ? 'neutral' : 'signal'}>{roleLabel(role)}</Badge></div>
        </div>
      </div>

      <section className="mt-6" aria-labelledby="pw-title">
        <h3 id="pw-title" className="mb-3 font-display text-base font-bold">Change password</h3>
        <ChangePasswordForm />
      </section>

      <section className="mt-6" aria-label="Push alerts">
        <PushToggle />
      </section>

      <div className="mt-6 border-t border-blue-100 pt-4">
        <Button variant="danger" onClick={signOut} className="w-full"><LogOut size={16} />Sign out</Button>
      </div>
    </Modal>
  )
}
