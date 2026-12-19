import { GraduationCap } from 'lucide-react'

/** ICECR logo block. `light` = for the dark sidebar. */
export default function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-11 place-items-center rounded-2xl bg-linear-to-br from-blue-600 to-teal-400 shadow-lg shadow-blue-950/20">
        <GraduationCap size={26} className="text-white" />
      </div>

      <div className="leading-none">
        <div className="text-2xl font-black tracking-tight">
          <span className={light ? 'text-white' : 'text-blue-950'}>ICE</span>
          <span className="text-teal-400">CR</span>
        </div>

        <p className={`mt-1 text-[8px] font-bold tracking-[1.6px] ${light ? 'text-blue-200' : 'text-slate-500'}`}>
          CONNECT · COORDINATE
        </p>
      </div>
    </div>
  )
}
