/** Night mode: the choice is saved in this browser; the "dark" class on <html> switches the colours. */
const KEY = 'icecr:theme'

export function getTheme() {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#2a2b31' : '#10243f')
}

export function saveTheme(theme) {
  try { localStorage.setItem(KEY, theme) } catch { /* private mode: not remembered */ }
}