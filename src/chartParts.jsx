/** Frames, headings and small bars used around the charts. */
import { clamp } from './frontier'

export function ChartFrame({ xLabel, children }) {
  return (
    <div className="relative rounded-2xl border border-rose-500/15 bg-[#090408]/70 px-4 pb-2 pt-3">
      <div className="relative h-[320px]">{children}</div>
      <div
        className="mt-0.5 text-center"
        style={{
          color: '#e2e8f0',
          fontSize: '14px',
          fontFamily: 'Manrope, sans-serif',
          fontWeight: 500,
        }}
      >
        {xLabel}
      </div>
    </div>
  )
}

export function SectionHeading({ title, subtitle, accentClass = 'border-rose-400' }) {
  return (
    <div className={`mb-5 border-l-4 ${accentClass} pl-4`}>
      <h2 className="text-3xl font-semibold tracking-tight text-rose-50 sm:text-4xl">{title}</h2>
      {subtitle ? <p className="mt-2 text-sm text-slate-300">{subtitle}</p> : null}
      <div className="mt-3 h-px w-full bg-gradient-to-r from-rose-400/70 via-rose-400/20 to-transparent" />
    </div>
  )
}

export function MiniBars({ expectedReturn, risk, color }) {
  const returnWidth = clamp((expectedReturn / 40) * 100, 34, 100)
  const riskWidth = clamp((risk / 40) * 100, 34, 100)

  return (
    <div className="mt-4 rounded-2xl border border-white/5 bg-black/20 p-3">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.28em] text-slate-500">
        <span>Return</span>
        <span>Risk</span>
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-10 text-[11px] text-slate-400">Ret</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full rounded-full"
              style={{ width: `${returnWidth}%`, backgroundColor: color }}
            />
          </div>
          <span className="w-12 text-right text-[11px] text-slate-200">{expectedReturn}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-10 text-[11px] text-slate-400">Rsk</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-red-500"
              style={{ width: `${riskWidth}%` }}
            />
          </div>
          <span className="w-12 text-right text-[11px] text-slate-200">{risk}%</span>
        </div>
      </div>
    </div>
  )
}
