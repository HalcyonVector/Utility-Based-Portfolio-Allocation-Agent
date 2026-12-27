/** The assets, risk profiles, correlations and rebalance modes the page works from. */

export const assets = [
  { ticker: 'AAPL', sector: 'Technology', expectedReturn: 29.79, risk: 31.68, color: '#fb7185' },
  { ticker: 'MSFT', sector: 'Technology', expectedReturn: 24.89, risk: 30.5, color: '#f97316' },
  { ticker: 'JNJ', sector: 'Healthcare', expectedReturn: 4.52, risk: 19.66, color: '#f59e0b' },
  { ticker: 'JPM', sector: 'Financials', expectedReturn: 18.79, risk: 32.53, color: '#22c55e' },
  { ticker: 'XOM', sector: 'Energy', expectedReturn: 19.13, risk: 34.38, color: '#ef4444' },
  {
    ticker: 'AMZN',
    sector: 'Consumer Discretionary',
    expectedReturn: 23.27,
    risk: 35.96,
    color: '#e879f9',
  },
]

export const sectorStyles = {
  Technology: {
    badge: 'border-rose-400/30 bg-rose-400/10 text-rose-100',
  },
  Healthcare: {
    badge: 'border-orange-400/30 bg-orange-400/10 text-orange-100',
  },
  Financials: {
    badge: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100',
  },
  Energy: {
    badge: 'border-red-400/30 bg-red-400/10 text-red-100',
  },
  'Consumer Discretionary': {
    badge: 'border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-100',
  },
}

// Optimal weights in percent, from IAI_Ipynb.ipynb, keyed by ticker so their order can't matter.
export const profiles = {
  aggressive: {
    name: 'Aggressive',
    lambda: 0.5,
    return: 25.88,
    risk: 26.53,
    utility: 0.2412,
    color: '#f97316',
    frontierReturn: 0.2588,
    frontierVariance: 0.0704,
    allocation: { AAPL: 56.81, MSFT: 0.82, JNJ: 1.41, JPM: 12.05, XOM: 7.33, AMZN: 21.58 },
  },
  balanced: {
    name: 'Balanced',
    lambda: 2,
    return: 25.73,
    risk: 25.96,
    utility: 0.1899,
    color: '#22c55e',
    frontierReturn: 0.2573,
    frontierVariance: 0.0674,
    allocation: { AAPL: 44.52, MSFT: 26.4, JNJ: 0.51, JPM: 4.37, XOM: 14.07, AMZN: 10.12 },
  },
  conservative: {
    name: 'Conservative',
    lambda: 5,
    return: 23.79,
    risk: 24.12,
    utility: 0.0924,
    color: '#60a5fa',
    frontierReturn: 0.2379,
    frontierVariance: 0.0582,
    allocation: { AAPL: 39.88, MSFT: 18.99, JNJ: 6.75, JPM: 7.26, XOM: 19.17, AMZN: 7.95 },
  },
}

export const steps = [
  'Estimate expected returns and covariance from market history.',
  'Define investor utility function U = E(R) - λ/2 * σ².',
  'Apply constraints: sum(weights) = 1 and no short-selling.',
  'Run optimizer for each risk aversion profile.',
  'Compare allocation, risk-return tradeoff, and utility outcomes.',
]

export const correlationMatrix = [
  { ticker: 'AAPL', AAPL: 1.0, MSFT: 0.75, JNJ: 0.37, JPM: 0.41, XOM: 0.28, AMZN: 0.59 },
  { ticker: 'MSFT', AAPL: 0.75, MSFT: 1.0, JNJ: 0.38, JPM: 0.42, XOM: 0.24, AMZN: 0.68 },
  { ticker: 'JNJ', AAPL: 0.37, MSFT: 0.38, JNJ: 1.0, JPM: 0.41, XOM: 0.3, AMZN: 0.18 },
  { ticker: 'JPM', AAPL: 0.41, MSFT: 0.42, JNJ: 0.41, JPM: 1.0, XOM: 0.57, AMZN: 0.27 },
  { ticker: 'XOM', AAPL: 0.28, MSFT: 0.24, JNJ: 0.3, JPM: 0.57, XOM: 1.0, AMZN: 0.13 },
  { ticker: 'AMZN', AAPL: 0.59, MSFT: 0.68, JNJ: 0.18, JPM: 0.27, XOM: 0.13, AMZN: 1.0 },
]

export const lambdaRiskReturnData = [
  { lambdaLabel: 'λ=0.5', expectedReturn: 25.88, riskStdDev: 26.53 },
  { lambdaLabel: 'λ=2', expectedReturn: 25.73, riskStdDev: 25.96 },
  { lambdaLabel: 'λ=5', expectedReturn: 23.79, riskStdDev: 24.12 },
]

export const frontierExpectedReturns = [0.2979, 0.2489, 0.0452, 0.1879, 0.1913, 0.2327]

export const frontierCovarianceMatrix = [
  [0.100354, 0.072297, 0.023303, 0.04229, 0.030696, 0.067469],
  [0.072297, 0.093008, 0.02272, 0.041789, 0.025385, 0.074418],
  [0.023303, 0.02272, 0.038638, 0.026271, 0.020314, 0.012666],
  [0.04229, 0.041789, 0.026271, 0.105798, 0.063511, 0.031115],
  [0.030696, 0.025385, 0.020314, 0.063511, 0.118196, 0.016162],
  [0.067469, 0.074418, 0.012666, 0.031115, 0.016162, 0.129341],
]

export const rebalanceModes = {
  1: {
    label: 'Monthly',
    returnFactor: 1,
    riskFactor: 1,
    utilityFactor: 1,
  },
  2: {
    label: 'Bi-Monthly',
    returnFactor: 0.992,
    riskFactor: 1.05,
    utilityFactor: 0.97,
  },
  3: {
    label: 'Quarterly',
    returnFactor: 0.985,
    riskFactor: 1.1,
    utilityFactor: 0.94,
  },
}
