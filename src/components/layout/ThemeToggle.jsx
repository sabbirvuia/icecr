import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { applyTheme, getTheme, saveTheme } from '@/lib/theme'

/** Sun / moon button. Switches night mode on or off and remembers the choice. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme)
  const night = theme === 'dark'

  function toggle() {
    const next = night ? 'light' : 'dark'
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={night}
      aria-label={night ? 'Switch to light mode' : 'Switch to night mode'}
      title={night ? 'Light mode' : 'Night mode'}
      className="rounded-xl border border-blue-100 p-2.5 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
    >
      {night ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}