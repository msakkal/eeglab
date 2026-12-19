// Precompute the source-sample footprints shared by every channel at a given
// sweep length and canvas width. Float64 weights retain the renderer's original
// arithmetic. Higher backing resolutions can request more columns to retain
// visible detail; raw signal samples are never modified.
export function createTraceSamplingPlan(length, plotWidth, sampleDensity = 2) {
  const columns = Math.max(2, Math.ceil(plotWidth * sampleDensity))
  const lastIndex = length - 1
  const halfFootprint = (lastIndex / Math.max(1, columns - 1)) * 0.5
  const firstIndices = new Uint32Array(columns)
  const fractions = halfFootprint < 0.5 ? new Float64Array(columns) : null
  const lastIndices = fractions ? null : new Uint32Array(columns)
  const firstWeights = fractions ? null : new Float64Array(columns)
  const lastWeights = fractions ? null : new Float64Array(columns)
  const totals = fractions ? null : new Float64Array(columns)

  for (let column = 1; column < columns; column++) {
    const index = (column / (columns - 1)) * lastIndex
    if (fractions) {
      firstIndices[column] = Math.floor(index)
      fractions[column] = index - firstIndices[column]
      continue
    }
    const left = Math.max(-0.5, index - halfFootprint)
    const right = Math.min(length - 0.5, index + halfFootprint)
    const first = Math.max(0, Math.floor(left + 0.5))
    const last = Math.min(length - 1, Math.ceil(right - 0.5))
    firstIndices[column] = first
    lastIndices[column] = last
    // Only the two edge samples can be partially covered. The interior
    // samples have unit weight, even for very long sweeps.
    firstWeights[column] = Math.min(right, first + 0.5) - left
    lastWeights[column] = last === first ? 0 : right - (last - 0.5)
    totals[column] = firstWeights[column] + Math.max(0, last - first - 1) + lastWeights[column]
  }
  return { length, columns, firstIndices, lastIndices, firstWeights, lastWeights, totals, fractions }
}

export function sampleTraceAt(data, plan, column) {
  const first = plan.firstIndices[column]
  if (plan.fractions) {
    const next = Math.min(data.length - 1, first + 1)
    return data[first] + (data[next] - data[first]) * plan.fractions[column]
  }
  if (column === 0) return data[0]
  const last = plan.lastIndices[column]
  let sum = data[first] * plan.firstWeights[column]
  for (let i = first + 1; i < last; i++) sum += data[i]
  sum += data[last] * plan.lastWeights[column]
  return sum / plan.totals[column]
}
