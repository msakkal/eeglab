import { MONTAGES } from './montages.js'

// Filtered samples already cover only the visible sweep. A raw channel can
// also include filter warm-up samples, which must stay out of the display.
export function visibleChannelRMS(channel) {
  const data = channel.filteredData ?? channel.data
  const start = channel.filteredData ? 0 : (channel.visibleStartIndex ?? 0)
  if (!data || data.length <= start) return 0
  let sum = 0
  for (let i = start; i < data.length; i++) sum += data[i] * data[i]
  return Math.sqrt(sum / (data.length - start))
}

// A bipolar difference cannot be assigned to its first electrode. Only channels
// with a shared reference support this per-electrode RMS display.
export function scalpChannelRMS(channels, montageId, channelRms) {
  const definitions = MONTAGES[montageId]?.channels
  if (!definitions?.length || !definitions.every(({ neg }) => neg === definitions[0].neg))
    return null
  const byLabel = new Map(definitions.map(({ label, pos }) => [label, pos]))
  const amplitudes = {}
  for (let i = 0; i < channels.length; i++) {
    const channel = channels[i]
    const electrode = byLabel.get(channel.label)
    const data = channel.filteredData ?? channel.data
    if (!electrode || !data?.length) continue
    const rms = channelRms?.[i] ?? visibleChannelRMS(channel)
    if (Number.isFinite(rms)) amplitudes[electrode] = rms
  }
  return amplitudes
}
