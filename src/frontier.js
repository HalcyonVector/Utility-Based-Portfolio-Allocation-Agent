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
