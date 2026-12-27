/** The efficient frontier plot and its section. */
import { memo, useRef, useEffect } from 'react'
import { clamp, generateFrontierData } from './frontier'
import { ChartFrame, SectionHeading } from './chartParts'

const FRONTIER_DATA = generateFrontierData()

const FRONTIER_X_MIN = 0.035
const FRONTIER_X_MAX = 0.09
const FRONTIER_Y_MIN = 0.12
const FRONTIER_Y_MAX = 0.27

export const AXIS_TICK_STYLE = {
  fill: '#94a3b8',
  fontSize: 12,
  fontFamily: 'Manrope, sans-serif',
  fontWeight: 400,
}

const CanvasFrontierPlot = memo(function CanvasFrontierPlot({ optimalPoints }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1

      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        return
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const width = rect.width
      const height = rect.height
      const pad = { left: 58, right: 24, top: 52, bottom: 44 }
      const xTicks = [0.04, 0.05, 0.06, 0.07, 0.08, 0.09]
      const yTicks = [0.12, 0.15, 0.18, 0.21, 0.24, 0.27]

      const plotWidth = width - pad.left - pad.right
      const plotHeight = height - pad.top - pad.bottom

      const xToPx = (x) =>
        pad.left + ((x - FRONTIER_X_MIN) / (FRONTIER_X_MAX - FRONTIER_X_MIN)) * plotWidth
      const yToPx = (y) =>
        pad.top + (1 - (y - FRONTIER_Y_MIN) / (FRONTIER_Y_MAX - FRONTIER_Y_MIN)) * plotHeight

      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])

      for (const x of xTicks) {
        const px = xToPx(x)
        ctx.beginPath()
        ctx.moveTo(px, pad.top)
        ctx.lineTo(px, height - pad.bottom)
        ctx.stroke()
      }

      for (const y of yTicks) {
        const py = yToPx(y)
        ctx.beginPath()
        ctx.moveTo(pad.left, py)
        ctx.lineTo(width - pad.right, py)
        ctx.stroke()
      }

      ctx.setLineDash([])
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(pad.left, pad.top)
      ctx.lineTo(pad.left, height - pad.bottom)
      ctx.lineTo(width - pad.right, height - pad.bottom)
      ctx.stroke()

      ctx.fillStyle = '#94a3b8'
      ctx.font = '12px Manrope, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'

      for (const x of xTicks) {
        const px = xToPx(x)
        ctx.beginPath()
        ctx.moveTo(px, height - pad.bottom)
        ctx.lineTo(px, height - pad.bottom + 4)
        ctx.stroke()
        ctx.fillText(x.toFixed(2), px, height - pad.bottom + 8)
      }

      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'

      for (const y of yTicks) {
        const py = yToPx(y)
        ctx.beginPath()
        ctx.moveTo(pad.left - 4, py)
        ctx.lineTo(pad.left, py)
        ctx.stroke()
        ctx.fillText(y.toFixed(2), pad.left - 8, py)
      }

      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)'
      for (const point of FRONTIER_DATA) {
        const x = xToPx(point.variance)
        const y = yToPx(point.return)
        ctx.beginPath()
        ctx.arc(x, y, 1.8, 0, Math.PI * 2)
        ctx.fill()
      }

      const plottedOptimalPoints = optimalPoints.map((point) => {
        const adjustedVariance = clamp(point.variance, FRONTIER_X_MIN, FRONTIER_X_MAX)
        const adjustedReturn = clamp(point.return, FRONTIER_Y_MIN, FRONTIER_Y_MAX)

        return {
          ...point,
          x: xToPx(adjustedVariance),
          y: yToPx(adjustedReturn),
        }
      })

      plottedOptimalPoints.forEach((point) => {
        ctx.save()
        ctx.shadowColor = point.color
        ctx.shadowBlur = 18
        ctx.fillStyle = point.color
        ctx.beginPath()
        ctx.arc(point.x, point.y, 8, 0, Math.PI * 2)
        ctx.fill()

        ctx.shadowBlur = 0
        ctx.strokeStyle = '#e2e8f0'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(point.x, point.y, 9.5, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      })

      ctx.fillStyle = '#e2e8f0'
      ctx.font = '500 14px Manrope, sans-serif'
      ctx.save()
      ctx.translate(pad.left - 46, pad.top + plotHeight / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Expected Return', 0, 0)
      ctx.restore()
    }

    draw()

    const resizeObserver = new ResizeObserver(() => draw())
    resizeObserver.observe(canvas)

    return () => {
      resizeObserver.disconnect()
    }
  }, [optimalPoints])

  return <canvas ref={canvasRef} className="h-full w-full" />
})

export const EfficientFrontierSection = memo(function EfficientFrontierSection({
  optimalPoints,
  adjustedProfiles,
}) {
  return (
    <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
      <SectionHeading
        title="Efficient Frontier"
        subtitle="Scatter plot of 5,000 simulated portfolios showing the risk-return tradeoff with optimal points highlighted for each profile."
        accentClass="border-rose-500"
      />
      <p className="mt-2 text-sm text-slate-400">
        5000 simulated portfolios with profile-optimal portfolios highlighted.
      </p>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-300">
        {Object.values(adjustedProfiles).map((profile) => (
          <div key={profile.name} className="flex items-center gap-2 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: profile.color }} />
            <span>
              {profile.name} optimal (λ={profile.lambda})
            </span>
          </div>
        ))}
      </div>
      <ChartFrame xLabel="Risk (Variance)">
        <CanvasFrontierPlot optimalPoints={optimalPoints} />
      </ChartFrame>
      <p className="mt-3 text-xs text-slate-400">
        Note: The colored markers are utility-optimal portfolios for the three investor profiles and
        are plotted on the frontier envelope.
      </p>
    </section>
  )
})
