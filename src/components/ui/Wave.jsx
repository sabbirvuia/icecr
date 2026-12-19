import { useMemo } from 'react'

/** Decorative drifting signal wave (animation lives in index.css as .wave-drift). */
export function Wave({ className = '' }) {
  const paths = useMemo(() => {
    const make = (amp, freq, phase, w = 2400, mid = 60) => {
      let d = ''
      for (let x = 0; x <= w; x += 8) {
        const y = mid + Math.sin((x / w) * Math.PI * 2 * freq + phase) * amp
        d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `
      }
      return d
    }
    return [make(38, 8, 0), make(22, 12, 1.6), make(12, 20, 3.1)]
  }, [])
  const strokes = ['#2fc4c6', 'rgba(47,196,198,.5)', 'rgba(255,255,255,.35)']
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 2400 120" className="wave-drift h-full w-[200%]" preserveAspectRatio="none">
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={strokes[i]} strokeWidth={i === 0 ? 3 : 2} vectorEffect="non-scaling-stroke" />)}
      </svg>
    </div>
  )
}
