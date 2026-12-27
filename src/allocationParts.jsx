/** Tooltip and axis label for the allocation charts. */

export function AllocationTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  const item = payload[0].payload

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-sm text-slate-100 shadow-lg">
      <div className="font-semibold text-cyan-200">{item.ticker}</div>
      <div className="text-slate-300">Weight: {Number(item.weight).toFixed(2)}%</div>
    </div>
  )
}

export function CenteredYAxisLabel({ viewBox, value }) {
  if (!viewBox) {
    return null
  }

  const { x, y, height } = viewBox
  const labelX = x - 18
  const labelY = y + height / 2

  return (
    <text
      x={labelX}
      y={labelY}
      fill="#e2e8f0"
      fontSize={14}
      fontFamily="Manrope, sans-serif"
      fontWeight={500}
      textAnchor="middle"
      dominantBaseline="central"
      transform={`rotate(-90, ${labelX}, ${labelY})`}
    >
      {value}
    </text>
  )
}
