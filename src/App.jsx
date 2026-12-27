import { useState, useRef, useMemo } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  AreaChart,
  Legend,
  Area,
} from 'recharts'
import {
  assets,
  correlationMatrix,
  lambdaRiskReturnData,
  profiles,
  rebalanceModes,
  sectorStyles,
  steps,
} from './portfolioData'
import {
  ADJUSTED_PROFILES_BY_MODE,
  computeGrowthData,
  computeMonteCarloHistogram,
  getCorrelationCellStyle,
} from './allocation'
import { ChartFrame, ExportButton, MiniBars, SectionHeading } from './chartParts'
import { clamp } from './frontier'
import { AllocationTooltip, CenteredYAxisLabel } from './allocationParts'
import { AXIS_TICK_STYLE, EfficientFrontierSection } from './EfficientFrontier'

function App() {
  const [activeProfile, setActiveProfile] = useState('balanced')
  const [rebalanceMode, setRebalanceMode] = useState(1)
  const [isExporting, setIsExporting] = useState(false)
  const reportRef = useRef(null)
  const growthCacheRef = useRef({})
  const monteCarloCacheRef = useRef({})

  const safeMode = rebalanceModes[rebalanceMode] ? rebalanceMode : 1
  const activeRebalance = rebalanceModes[safeMode]
  const adjustedProfiles = ADJUSTED_PROFILES_BY_MODE[safeMode]

  const selectedProfile = adjustedProfiles[activeProfile]

  const allocationData = useMemo(
    () =>
      assets.map((asset, index) => ({
        ...asset,
        weight: selectedProfile.allocation[index],
      })),
    [selectedProfile],
  )

  const optimalPoints = useMemo(
    () =>
      Object.entries(adjustedProfiles).map(([, profile]) => {
        const variance = Number(
          (profile.frontierVariance * Math.pow(rebalanceModes[safeMode].riskFactor, 2)).toFixed(4),
        )

        return {
          name: profile.name,
          variance,
          return: Number(
            (profile.frontierReturn * rebalanceModes[safeMode].returnFactor).toFixed(4),
          ),
          color: profile.color,
        }
      }),
    [adjustedProfiles, safeMode],
  )

  const growthData = useMemo(() => {
    if (!growthCacheRef.current[safeMode]) {
      growthCacheRef.current[safeMode] = computeGrowthData(adjustedProfiles)
    }
    return growthCacheRef.current[safeMode]
  }, [adjustedProfiles, safeMode])

  const monteCarloHistogram = useMemo(() => {
    const cacheKey = `${safeMode}-${activeProfile}`
    if (!monteCarloCacheRef.current[cacheKey]) {
      monteCarloCacheRef.current[cacheKey] = computeMonteCarloHistogram(selectedProfile)
    }
    return monteCarloCacheRef.current[cacheKey]
  }, [activeProfile, safeMode, selectedProfile])

  async function downloadReport(format) {
    if (!reportRef.current || isExporting) {
      return
    }

    setIsExporting(true)

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])

      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#020617',
        scale: 2,
      })

      const imageData = canvas.toDataURL('image/png')

      if (format === 'png') {
        const link = document.createElement('a')
        link.href = imageData
        link.download = 'utility-allocation-report.png'
        link.click()
      } else {
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'px' })
        const width = pdf.internal.pageSize.getWidth()
        const height = (canvas.height * width) / canvas.width
        pdf.addImage(imageData, 'PNG', 0, 0, width, height)
        pdf.save('utility-allocation-report.pdf')
      }
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(190,18,60,0.22),_transparent_34%),linear-gradient(180deg,_#1a0810_0%,_#0a0508_58%,_#050305_100%)] px-5 py-12 text-slate-100 sm:px-8 lg:px-14">
      <div ref={reportRef} className="mx-auto flex w-full max-w-7xl flex-col gap-12">
        <section className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-[#14070d]/78 p-8 shadow-[0_0_0_1px_rgba(244,63,94,0.08)] backdrop-blur-sm sm:p-10">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute -right-16 top-0 h-56 w-56 rounded-full bg-rose-500/20 blur-3xl" />
            <div className="absolute left-0 top-0 h-full w-full bg-[radial-gradient(circle_at_1px_1px,rgba(244,63,94,0.14)_1px,transparent_0)] [background-size:18px_18px] opacity-35" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="relative max-w-3xl">
              <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">
                The Rational Agents
              </p>
              <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight sm:text-5xl">
                Utility-Based Portfolio Allocation Agent
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-slate-300 sm:text-base">
                An explainable allocation engine that chooses stock weights by maximizing expected
                utility across investor risk profiles.
              </p>
            </div>
            <div className="relative flex flex-wrap gap-2">
              <ExportButton
                label="Download PNG Report"
                exporting={isExporting}
                onClick={() => downloadReport('png')}
                tone="primary"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="How It Works"
            subtitle="A short pipeline showing how the model turns market data into a portfolio decision."
            accentClass="border-orange-400"
          />
          <div className="relative mt-8">
            <div className="pointer-events-none absolute left-4 right-4 top-1/2 hidden h-px bg-gradient-to-r from-transparent via-rose-300/35 to-transparent md:block" />
            <div className="grid gap-4 md:grid-cols-5">
              {steps.map((step, index) => (
                <article
                  key={step}
                  className="relative rounded-2xl border border-rose-500/10 bg-[#0d0608]/80 p-4 shadow-[0_0_0_1px_rgba(244,63,94,0.04)]"
                >
                  <p className="text-xs font-semibold tracking-wider text-cyan-300">
                    STEP {index + 1}
                  </p>
                  <p className="mt-2 text-sm text-slate-200">{step}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Asset Overview"
            subtitle="Individual stock cards showing expected return, risk, and sector classification for each holding."
            accentClass="border-rose-500"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => (
              <article
                key={asset.ticker}
                className="rounded-2xl border border-rose-500/12 bg-[#0c0507]/85 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:border-rose-400/25"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-rose-50">
                      {asset.ticker}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                      {asset.sector}
                    </p>
                  </div>
                  <span
                    className="h-3.5 w-3.5 rounded-full ring-4 ring-white/5"
                    style={{ backgroundColor: asset.color }}
                  />
                </div>
                <div
                  className={`mt-4 inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] ${sectorStyles[asset.sector]?.badge ?? 'border-slate-500/20 bg-slate-500/10 text-slate-100'}`}
                >
                  {asset.sector}
                </div>
                <MiniBars
                  expectedReturn={asset.expectedReturn}
                  risk={asset.risk}
                  color={asset.color}
                />
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-white/5 p-3">
                    <p className="text-slate-400">Expected Return</p>
                    <p className="mt-1 text-base font-semibold text-emerald-300">
                      {asset.expectedReturn}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <p className="text-slate-400">Risk</p>
                    <p className="mt-1 text-base font-semibold text-amber-300">{asset.risk}%</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SectionHeading
              title="Portfolio Simulator"
              subtitle="Interactive allocation breakdown showing asset weights and portfolio composition for each investor profile."
              accentClass="border-orange-400"
            />
            <div className="flex flex-wrap gap-2">
              {Object.entries(profiles).map(([key, profile]) => (
                <button
                  key={key}
                  onClick={() => setActiveProfile(key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    activeProfile === key
                      ? 'border-cyan-300 bg-cyan-300/20 text-cyan-100'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {profile.name} (λ={profile.lambda})
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-rose-500/10 bg-[#0d0608]/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-300">
                Rebalancing Frequency:{' '}
                <span className="font-semibold text-cyan-200">{activeRebalance.label}</span>
              </p>
              <p className="text-xs text-slate-400">
                Less frequent rebalancing increases drift and volatility.
              </p>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="1"
              value={safeMode}
              onChange={(event) =>
                setRebalanceMode(Math.round(clamp(Number(event.target.value), 1, 3)))
              }
              className="mt-3 w-full accent-cyan-300"
            />
            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Monthly</span>
              <span>Bi-Monthly</span>
              <span>Quarterly</span>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-rose-500/10 bg-[#0d0608]/85 p-4">
              <h3 className="mb-3 text-sm uppercase tracking-wider text-slate-400">
                Allocation Donut
              </h3>
              <p className="mb-2 text-xs text-slate-400">
                Metric: asset weight share (% of total portfolio).
              </p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      dataKey="weight"
                      nameKey="ticker"
                      innerRadius={58}
                      outerRadius={94}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {allocationData.map((entry) => (
                        <Cell key={entry.ticker} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={<AllocationTooltip />}
                      wrapperStyle={{ backgroundColor: 'transparent', outline: 'none' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-2xl border border-rose-500/10 bg-[#0d0608]/85 p-4">
              <h3 className="mb-3 text-sm uppercase tracking-wider text-slate-400">
                Allocation Bar Chart
              </h3>
              <ChartFrame xLabel="Asset">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={allocationData}
                    margin={{ top: 10, right: 20, left: 26, bottom: 12 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="ticker" stroke="#94a3b8" tick={AXIS_TICK_STYLE} />
                    <YAxis
                      stroke="#94a3b8"
                      tick={AXIS_TICK_STYLE}
                      unit="%"
                      domain={[0, 60]}
                      tickCount={7}
                      width={64}
                      label={<CenteredYAxisLabel value="Allocation Weight (%)" />}
                    />
                    <Tooltip
                      wrapperStyle={{ backgroundColor: 'transparent', outline: 'none' }}
                      cursor={{
                        fill: 'rgba(255,255,255,0.05)',
                        stroke: 'rgba(255,255,255,0.08)',
                        strokeWidth: 1,
                        radius: 4,
                      }}
                      contentStyle={{
                        backgroundColor: 'rgba(8, 10, 20, 0.92)',
                        border: '1px solid rgba(148,163,184,0.3)',
                        borderRadius: '10px',
                        padding: '8px 14px',
                        color: '#f1f5f9',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                      }}
                      itemStyle={{ color: '#cbd5e1' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                    />
                    <Bar
                      dataKey="weight"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={false}
                      activeBar={{
                        fillOpacity: 1,
                        filter: 'brightness(1.25)',
                        stroke: 'rgba(255,255,255,0.25)',
                        strokeWidth: 1.5,
                      }}
                    >
                      {allocationData.map((entry) => (
                        <Cell key={entry.ticker} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            </article>
          </div>
        </section>

        <EfficientFrontierSection
          optimalPoints={optimalPoints}
          adjustedProfiles={adjustedProfiles}
        />

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Correlation Heatmap"
            subtitle="Pairwise correlation matrix for all six equities showing asset relationships and co-movement patterns."
            accentClass="border-rose-400"
          />
          <p className="mt-2 text-sm text-slate-400">
            Hardcoded pairwise correlation matrix for the six selected equities (X axis: column
            ticker, Y axis: row ticker).
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-2 text-center text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-slate-400">Asset</th>
                  {assets.map((asset) => (
                    <th key={asset.ticker} className="px-3 py-2 text-slate-300">
                      {asset.ticker}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlationMatrix.map((row) => (
                  <tr key={row.ticker}>
                    <td className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 font-semibold text-slate-200">
                      {row.ticker}
                    </td>
                    {assets.map((asset) => {
                      const value = row[asset.ticker]
                      return (
                        <td
                          key={`${row.ticker}-${asset.ticker}`}
                          className="rounded-lg border border-slate-800 px-3 py-2 font-semibold"
                          style={getCorrelationCellStyle(value)}
                        >
                          {value.toFixed(2)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Cumulative Growth"
            subtitle="24-month simulated portfolio growth trajectories for each investor profile showing cumulative value over time."
            accentClass="border-orange-400"
          />
          <p className="mt-2 text-sm text-slate-400">
            Simulated growth of $100 over 24 months under each investor profile.
          </p>
          <ChartFrame xLabel="Month">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 10, right: 20, left: 26, bottom: 12 }}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />
                <XAxis dataKey="month" stroke="#94a3b8" tick={AXIS_TICK_STYLE} />
                <YAxis
                  stroke="#94a3b8"
                  tick={AXIS_TICK_STYLE}
                  width={64}
                  label={<CenteredYAxisLabel value="Portfolio Value (Base = 100)" />}
                />
                <Tooltip
                  wrapperStyle={{ backgroundColor: 'transparent', outline: 'none' }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(100, 116, 139, 0.5)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#e2e8f0',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                  }}
                />
                <Legend verticalAlign="top" height={30} />
                {Object.values(adjustedProfiles).map((profile) => (
                  <Area
                    key={profile.name}
                    type="monotone"
                    dataKey={profile.name}
                    stroke={profile.color}
                    strokeWidth={2.6}
                    fill={profile.color}
                    fillOpacity={0.16}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </ChartFrame>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Monte Carlo Return Distribution"
            subtitle="Distribution of 5,000 simulated annual returns for the active profile showing possible outcome ranges and frequencies."
            accentClass="border-rose-500"
          />
          <p className="mt-2 text-sm text-slate-400">
            5000 simulated one-year outcomes for the active profile ({selectedProfile.name}).
          </p>
          <ChartFrame xLabel="Simulated Annual Return (%)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monteCarloHistogram}
                margin={{ top: 10, right: 20, left: 26, bottom: 12 }}
              >
                <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />
                <XAxis dataKey="mid" stroke="#94a3b8" tick={AXIS_TICK_STYLE} unit="%" />
                <YAxis
                  stroke="#94a3b8"
                  tick={AXIS_TICK_STYLE}
                  width={64}
                  label={<CenteredYAxisLabel value="Number of Portfolios" />}
                />
                <Tooltip
                  wrapperStyle={{ backgroundColor: 'transparent', outline: 'none' }}
                  cursor={{
                    fill: 'rgba(255,255,255,0.05)',
                    stroke: 'rgba(255,255,255,0.08)',
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    backgroundColor: 'rgba(8, 10, 20, 0.92)',
                    border: '1px solid rgba(148,163,184,0.3)',
                    borderRadius: '10px',
                    padding: '8px 14px',
                    color: '#f1f5f9',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  }}
                  itemStyle={{ color: '#cbd5e1' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                />
                <Bar
                  dataKey="count"
                  fill="#f87171"
                  isAnimationActive={false}
                  activeBar={{
                    fillOpacity: 1,
                    filter: 'brightness(1.25)',
                    stroke: 'rgba(255,255,255,0.25)',
                    strokeWidth: 1.5,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Risk vs Return by Lambda"
            subtitle="Side-by-side comparison of expected return and risk (volatility) across the three investor risk-aversion profiles."
            accentClass="border-rose-500"
          />
          <ChartFrame xLabel="Lambda (Risk Aversion)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={lambdaRiskReturnData}
                margin={{ top: 10, right: 20, left: 26, bottom: 12 }}
                barCategoryGap="26%"
              >
                <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />
                <XAxis dataKey="lambdaLabel" stroke="#94a3b8" tick={AXIS_TICK_STYLE} />
                <YAxis
                  stroke="#94a3b8"
                  tick={AXIS_TICK_STYLE}
                  width={64}
                  label={<CenteredYAxisLabel value="Value" />}
                />
                <Tooltip
                  wrapperStyle={{ backgroundColor: 'transparent', outline: 'none' }}
                  cursor={{
                    fill: 'rgba(255,255,255,0.05)',
                    stroke: 'rgba(255,255,255,0.08)',
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    backgroundColor: 'rgba(8, 10, 20, 0.92)',
                    border: '1px solid rgba(148,163,184,0.3)',
                    borderRadius: '10px',
                    padding: '8px 14px',
                    color: '#f1f5f9',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  }}
                  itemStyle={{ color: '#cbd5e1' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                />
                <Legend verticalAlign="top" height={32} />
                <Bar
                  dataKey="expectedReturn"
                  name="Expected Return (%)"
                  fill="#22c55e"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                  activeBar={{
                    fillOpacity: 1,
                    filter: 'brightness(1.25)',
                    stroke: 'rgba(255,255,255,0.25)',
                    strokeWidth: 1.5,
                  }}
                />
                <Bar
                  dataKey="riskStdDev"
                  name="Risk (Std Dev %)"
                  fill="#ef4444"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                  activeBar={{
                    fillOpacity: 1,
                    filter: 'brightness(1.25)',
                    stroke: 'rgba(255,255,255,0.25)',
                    strokeWidth: 1.5,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </section>

        <section className="rounded-3xl border border-rose-500/15 bg-[#12070b]/76 p-6 shadow-[0_0_0_1px_rgba(244,63,94,0.05)] sm:p-8">
          <SectionHeading
            title="Profile Comparison"
            subtitle="Risk, return, and utility are compared side by side for the three investor styles."
            accentClass="border-orange-400"
          />
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {Object.values(adjustedProfiles).map((profile) => (
              <article
                key={profile.name}
                className="rounded-2xl border border-rose-500/12 bg-[#0c0507]/85 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.18)]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold tracking-tight text-rose-50">
                    {profile.name}
                  </h3>
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: profile.color }}
                  />
                </div>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div className="rounded-xl bg-slate-900 p-3">
                    <dt className="text-slate-400">Expected Return</dt>
                    <dd className="mt-1 text-base font-semibold text-emerald-300">
                      {profile.return}%
                    </dd>
                  </div>
                  <div className="rounded-xl bg-slate-900 p-3">
                    <dt className="text-slate-400">Risk</dt>
                    <dd className="mt-1 text-base font-semibold text-amber-300">{profile.risk}%</dd>
                  </div>
                  <div className="rounded-xl bg-slate-900 p-3">
                    <dt className="text-slate-400">Utility Score</dt>
                    <dd className="mt-1 text-base font-semibold text-cyan-200">
                      {profile.utility.toFixed(4)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
