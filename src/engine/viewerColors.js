// Viewer palettes, color inputs and annotation swatches use opaque sRGB hex.
function rgb(hex) {
  const digits = hex.slice(1)
  const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits
  const value = Number.parseInt(full, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export function hexToRgba(hex, alpha) {
  return `rgba(${rgb(hex).join(',')},${alpha})`
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a, b) {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export function readableInk(background) {
  return contrastRatio('#000000', background) >= contrastRatio('#FFFFFF', background)
    ? '#000000'
    : '#FFFFFF'
}

// Keep the source hue when a marker or label moves to a different surface.
// Resolve these colors on theme/data changes, outside the canvas paint loop.
export function ensureContrast(color, background, minimum = 4.5) {
  if (contrastRatio(color, background) >= minimum) return color
  const ink = readableInk(background)
  const target = ink === '#FFFFFF' ? 255 : 0
  const channels = rgb(color)
  for (let step = 1; step < 10; step++) {
    const adjusted =
      '#' +
      channels
        .map((c) =>
          Math.round(c + ((target - c) * step) / 10)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    if (contrastRatio(adjusted, background) >= minimum) return adjusted
  }
  return ink
}
