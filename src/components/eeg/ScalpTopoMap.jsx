import { translateDisplay as localize, useLocale } from '@/i18n/localize'
import { useRef, useEffect, useMemo } from 'react'
import { scalpChannelRMS } from '@/engine/scalpAmplitude'
import { ELECTRODE_POSITIONS_2D, SELECTABLE_ELECTRODES } from '@/engine/propagation'
import {
  createScalpProjection,
  paintScalpProjection,
  SCALP_RADIUS,
  topoColor,
} from '@/engine/scalpProjection'

/**
 * ScalpTopoMap
 * Renders a real-time 2D topographic map of EEG amplitude across the scalp.
 * Uses inverse-distance interpolation over the available 10–20 electrodes.
 *
 * Props:
 *   channels  - Array<{ label, data: Float32Array }>  (montage-derived channels)
 *   montageId - common-reference montage for the supplied channels
 *   channelRms - optional values already measured for the matching channel table
 *   revision - sample revision for reused streaming buffers
 *   size      - canvas pixel size (default 200)
 */
export default function ScalpTopoMap({
  channels = [],
  montageId,
  channelRms,
  revision = 0,
  size = 200,
}) {
  const language = useLocale()
  const canvasRef = useRef(null)
  const heatmapRef = useRef(null)
  const dpr = window.devicePixelRatio || 1

  // The sample buffers may be reused between frames; revision invalidates RMS.
  const amplitudes = useMemo(() => {
    void revision
    return scalpChannelRMS(channels, montageId, channelRms)
  }, [channels, montageId, channelRms, revision])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !amplitudes) {
      heatmapRef.current = null
      return
    }

    const S = size
    const dS = Math.floor(S * dpr)
    if (canvas.width !== dS) canvas.width = dS
    if (canvas.height !== dS) canvas.height = dS
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, S, S)

    const cx = S / 2
    const cy = S / 2
    const R = S * SCALP_RADIUS
    const labels = SELECTABLE_ELECTRODES.filter((label) => Object.hasOwn(amplitudes, label))
    const key = labels.join(',')
    let cached = heatmapRef.current
    if (!cached || cached.size !== size || cached.key !== key) {
      // putImageData ignores the transform. Scale one reusable backing canvas
      // with the head outline and discard the plan when the layout changes.
      const heatmap = document.createElement('canvas')
      heatmap.width = heatmap.height = S
      cached = {
        size,
        key,
        heatmap,
        context: heatmap.getContext('2d'),
        image: ctx.createImageData(S, S),
        plan: createScalpProjection(S, labels),
      }
      heatmapRef.current = cached
    }
    paintScalpProjection(cached.plan, amplitudes, cached.image.data)
    cached.context.putImageData(cached.image, 0, 0)
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(cached.heatmap, 0, 0, S, S)
    ctx.restore()

    // ── Head outline ────────────────────────────────────────────────────────
    ctx.strokeStyle = '#1E2A40'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()

    // Nose
    ctx.strokeStyle = '#2A3A54'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - 8, cy - R + 3)
    ctx.quadraticCurveTo(cx, cy - R - 12, cx + 8, cy - R + 3)
    ctx.stroke()

    // Ears
    ;[
      [-1, -0.06],
      [1, -0.06],
    ].forEach(([side]) => {
      const ex = cx + side * (R + 5)
      ctx.beginPath()
      ctx.arc(ex, cy + 5, 6, 0, Math.PI * 2)
      ctx.strokeStyle = '#2A3A54'
      ctx.lineWidth = 1.5
      ctx.stroke()
    })

    // ── Electrode dots ───────────────────────────────────────────────────────
    labels.forEach((elec) => {
      const { x: nx, y: ny } = ELECTRODE_POSITIONS_2D[elec]
      const px = cx + nx * R
      const py = cy - ny * R
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'
      ctx.lineWidth = 0.5
      ctx.fill()
      ctx.stroke()

      // Label
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      ctx.font = `6px "DM Mono", monospace`
      ctx.textAlign = 'center'
      ctx.fillText(localize(elec, language), px, py - 5)
    })

    // ── Color scale bar ──────────────────────────────────────────────────────
    const barX = S - 14,
      barY = 20,
      barH = S - 40,
      barW = 8
    const grad = ctx.createLinearGradient(0, barY, 0, barY + barH)
    for (let i = 0; i <= 20; i++) {
      const t = 1 - i / 20
      const [r, g, b] = topoColor(t)
      grad.addColorStop(i / 20, `rgb(${r},${g},${b})`)
    }
    ctx.fillStyle = grad
    ctx.fillRect(barX, barY, barW, barH)
    ctx.strokeStyle = '#1E2A40'
    ctx.lineWidth = 0.5
    ctx.strokeRect(barX, barY, barW, barH)
    ctx.fillStyle = '#5A6A82'
    ctx.font = '7px "DM Mono", monospace'
    ctx.textAlign = 'right'
    ctx.fillText(localize('max', language), barX - 2, barY + 6)
    ctx.fillText(localize('min', language), barX - 2, barY + barH)
  }, [amplitudes, size, dpr, language])

  if (amplitudes === null)
    return (
      <p className="text-sm text-eeg-muted max-w-sm">
        {localize('Choose a common-reference montage to display scalp RMS amplitudes.')}
      </p>
    )
  if (!Object.keys(amplitudes).length)
    return <p className="text-sm text-eeg-muted">{localize('No electrode data available.')}</p>

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-xs font-mono uppercase tracking-widest text-eeg-muted">
        {localize('Scalp Topo')}
      </p>
      <canvas
        dir="ltr"
        ref={canvasRef}
        style={{ display: 'block', borderRadius: 8, width: size, height: size }}
        role="img"
        aria-label={localize('Scalp topographic map of relative channel RMS amplitude')}
      >
        {localize('Scalp topographic map showing relative channel RMS amplitude.')}
      </canvas>
    </div>
  )
}
