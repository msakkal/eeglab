import { ELECTRODE_POSITIONS_2D } from './propagation.js'

export const SCALP_RADIUS = 0.42

// Inverse-distance interpolation depends on the electrode layout, not on
// the incoming samples. Store one row of weights per pixel inside the head.
export function createScalpProjection(size, labels) {
  const center = size / 2
  const radius = size * SCALP_RADIUS
  const positions = labels.map((label) => ELECTRODE_POSITIONS_2D[label])
  const pixels = []
  for (let y = 0; y < size; y++) {
    const ny = (center - y) / radius
    for (let x = 0; x < size; x++) {
      const nx = (x - center) / radius
      if (Math.sqrt(nx * nx + ny * ny) <= 1.05) pixels.push(y * size + x)
    }
  }

  const weights = new Float64Array(pixels.length * labels.length)
  const totals = new Float64Array(pixels.length)
  let index = 0
  for (let p = 0; p < pixels.length; p++) {
    const nx = ((pixels[p] % size) - center) / radius
    const ny = (center - Math.floor(pixels[p] / size)) / radius
    for (const { x, y } of positions) {
      const d2 = (nx - x) ** 2 + (ny - y) ** 2
      const weight = d2 < 1e-6 ? 1e6 : 1 / d2
      weights[index++] = weight
      totals[p] += weight
    }
  }
  return { labels, pixels: Uint32Array.from(pixels), weights, totals }
}

export function paintScalpProjection(plan, amplitudes, rgba) {
  const { labels, pixels, weights, totals } = plan
  const values = labels.map((label) => amplitudes[label])
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  for (let i = 0; i < values.length; i++) values[i] = (values[i] - min) / range

  let index = 0
  for (let p = 0; p < pixels.length; p++) {
    let sum = 0
    for (let i = 0; i < values.length; i++) sum += weights[index++] * values[i]
    const offset = pixels[p] * 4
    topoColor(sum / totals[p], rgba, offset)
    rgba[offset + 3] = 230
  }
}

const colors = [
  [0, 0, 80],
  [0, 100, 200],
  [0, 180, 180],
  [10, 180, 10],
  [200, 200, 0],
  [255, 120, 0],
  [220, 20, 20],
]

// Write directly into ImageData in the pixel loop. The scale legend can
// also request a standalone RGB triple.
export function topoColor(t, target = [], offset = 0) {
  const n = colors.length - 1
  const i = Math.max(0, Math.min(n - 1, Math.floor(t * n)))
  const fraction = t * n - i
  const a = colors[i]
  const b = colors[i + 1]
  for (let channel = 0; channel < 3; channel++) {
    target[offset + channel] = Math.round(a[channel] + fraction * (b[channel] - a[channel]))
  }
  return target
}
