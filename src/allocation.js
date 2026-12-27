/** Allocation, growth and Monte Carlo numbers for each risk profile. */
import { clamp, pseudoNormal } from './frontier'
import { profiles, rebalanceModes } from './portfolioData'

export function getCorrelationCellStyle(value) {
  const start = { r: 37, g: 99, b: 235 }
  const mid = { r: 248, g: 250, b: 252 }
  const end = { r: 220, g: 38, b: 38 }
  const normalized = clamp((value - 0.25) / 0.75, 0, 1)

  const mix =
    normalized < 0.5
      ? {
          r: Math.round(start.r + (mid.r - start.r) * (normalized / 0.5)),
          g: Math.round(start.g + (mid.g - start.g) * (normalized / 0.5)),
          b: Math.round(start.b + (mid.b - start.b) * (normalized / 0.5)),
        }
      : {
          r: Math.round(mid.r + (end.r - mid.r) * ((normalized - 0.5) / 0.5)),
          g: Math.round(mid.g + (end.g - mid.g) * ((normalized - 0.5) / 0.5)),
          b: Math.round(mid.b + (end.b - mid.b) * ((normalized - 0.5) / 0.5)),
        }

  const luminance = (0.2126 * mix.r + 0.7152 * mix.g + 0.0722 * mix.b) / 255

  return {
    backgroundColor: `rgb(${mix.r}, ${mix.g}, ${mix.b})`,
    color: luminance > 0.66 ? '#020617' : '#f8fafc',
    boxShadow: 'inset 0 0 0 1px rgba(15, 23, 42, 0.08)',
  }
}

// Percentage points each stock drifts from its optimal weight per step of less frequent rebalancing.
const REBALANCE_DRIFT = { AAPL: -0.6, MSFT: -0.3, JNJ: 1.2, JPM: -0.4, XOM: 0.5, AMZN: -0.8 }

/** Monthly rebalancing holds the optimal weights; slower rebalancing drifts away from them. */
function adjustAllocation(optimalAllocation, mode) {
  const drift = mode - 1
  if (drift === 0) {
    return optimalAllocation
  }

  const shifted = Object.entries(optimalAllocation).map(([ticker, weight]) => [
    ticker,
    Math.max(weight + REBALANCE_DRIFT[ticker] * drift, 0),
  ])
  const total = shifted.reduce((sum, [, weight]) => sum + weight, 0)
  return Object.fromEntries(
    shifted.map(([ticker, weight]) => [ticker, Number(((weight / total) * 100).toFixed(2))]),
  )
}

function buildHistogram(values, binCount = 18) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const binSize = (max - min) / binCount

  const bins = Array.from({ length: binCount }, (_, idx) => ({
    bin: `${(min + idx * binSize).toFixed(1)} to ${(min + (idx + 1) * binSize).toFixed(1)}`,
    count: 0,
    mid: Number((min + (idx + 0.5) * binSize).toFixed(2)),
  }))

  values.forEach((value) => {
    const idx = Math.min(Math.floor((value - min) / binSize), binCount - 1)
    bins[idx].count += 1
  })

  return bins
}

function computeAdjustedProfiles(mode) {
  const rebalance = rebalanceModes[mode]

  return Object.fromEntries(
    Object.entries(profiles).map(([key, profile]) => {
      const adjustedRisk = Number((profile.risk * rebalance.riskFactor).toFixed(2))
      const adjustedReturn = Number((profile.return * rebalance.returnFactor).toFixed(2))

      return [
        key,
        {
          ...profile,
          return: adjustedReturn,
          risk: adjustedRisk,
          utility: Number((profile.utility * rebalance.utilityFactor).toFixed(4)),
          allocation: adjustAllocation(profile.allocation, mode),
        },
      ]
    }),
  )
}

export function computeGrowthData(adjustedProfiles) {
  const months = 24

  return Array.from({ length: months + 1 }, (_, month) => {
    const row = { month }

    Object.values(adjustedProfiles).forEach((profile, profileIndex) => {
      let value = 100
      const monthlyMean = profile.return / 100 / 12
      const monthlyVol = profile.risk / 100 / Math.sqrt(12)

      for (let step = 1; step <= month; step += 1) {
        const noise = pseudoNormal((profileIndex + 1) * 1000 + step) * 0.16
        value *= 1 + monthlyMean + monthlyVol * noise
      }

      row[profile.name] = Number(value.toFixed(2))
    })

    return row
  })
}

export function computeMonteCarloHistogram(profile) {
  const simulatedReturns = []

  for (let i = 1; i <= 5000; i += 1) {
    const sample = profile.return + pseudoNormal(i + profile.lambda * 13) * (profile.risk * 0.75)
    simulatedReturns.push(sample)
  }

  return buildHistogram(simulatedReturns)
}

export const ADJUSTED_PROFILES_BY_MODE = {
  1: computeAdjustedProfiles(1),
  2: computeAdjustedProfiles(2),
  3: computeAdjustedProfiles(3),
}
