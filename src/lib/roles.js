/**
 * Roles are stored in profiles.role as 'cr' | 'co_cr' | 'member'.
 * The database decides what each role may do (RLS); this file is only for display names.
 */
export const roleLabel = role => (role === 'cr' ? 'Main CR' : role === 'co_cr' ? 'Co-CR' : 'Student')
