import { initials } from '@/lib/format'

/** Round gradient avatar with the person's initials. `size`: Tailwind size classes. */
export default function Avatar({ name, className = 'size-10 text-sm' }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-blue-600 to-teal-500 font-bold text-white shadow-md ${className}`}>
      {initials(name || 'Student')}
    </span>
  )
}
