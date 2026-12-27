/** Simulated portfolios for the efficient frontier. */
import { assets, frontierCovarianceMatrix, frontierExpectedReturns } from './portfolioData'

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function dotProduct(left, right) {
  return left.reduce((sum, value, index) => sum + value * right[index], 0)
}

function multiplyMatrixVector(matrix, vector) {
  return matrix.map((row) => dotProduct(row, vector))
}

export function generateFrontierData() {
  const data = []

  for (let i = 1; i <= 5000; i += 1) {
    const weights = assets.map((_, index) => seededRandom(i * 37 + index * 11) + 0.01)
    const total = weights.reduce((sum, value) => sum + value, 0)
    const normalizedWeights = weights.map((value) => value / total)
    const covarianceTimesWeights = multiplyMatrixVector(frontierCovarianceMatrix, normalizedWeights)
    const portfolioReturn = dotProduct(normalizedWeights, frontierExpectedReturns)
    const portfolioVariance = dotProduct(normalizedWeights, covarianceTimesWeights)

    data.push({
      variance: Number(portfolioVariance.toFixed(4)),
      return: Number(portfolioReturn.toFixed(4)),
    })
  }

  return data
}

/** The chart's axis range: every plotted point plus a small margin. */
export function computePlotBounds(frontierData, optimalPoints) {
  const allPoints = [...frontierData, ...optimalPoints]
  const xValues = allPoints.map((point) => point.variance)
  const yValues = allPoints.map((point) => point.return)

  const xMin = Math.min(...xValues)
  const xMax = Math.max(...xValues)
  const yMin = Math.min(...yValues)
  const yMax = Math.max(...yValues)

  const xPad = Math.max((xMax - xMin) * 0.06, 0.003)
  const yPad = Math.max((yMax - yMin) * 0.06, 0.008)

  return {
    xMin: Number((xMin - xPad).toFixed(4)),
    xMax: Number((xMax + xPad).toFixed(4)),
    yMin: Number((yMin - yPad).toFixed(4)),
    yMax: Number((yMax + yPad).toFixed(4)),
  }
}

/** Evenly spaced ticks inside the range, on whole hundredths because the labels show two decimals. */
export function generateTicks(min, max, count = 6) {
  if (count < 2 || max <= min) {
    return [min, max]
  }

  const step = Math.max(1, Math.round(((max - min) * 100) / (count - 1)))
  const first = Math.ceil((min * 100) / step) * step
  const ticks = []
  for (let tick = first; tick <= max * 100; tick += step) {
    ticks.push(tick / 100)
  }
  return ticks
}

export function pseudoNormal(seedBase) {
  let total = 0
  for (let i = 1; i <= 6; i += 1) {
    total += seededRandom(seedBase * 97 + i * 31)
  }
  return (total - 3) / 0.707
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}
