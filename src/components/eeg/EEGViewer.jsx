import { translateDisplay as localize, useLocale } from '@/i18n/localize'
import { useRef, useEffect, useLayoutEffect, useCallback, useId, useMemo } from 'react'
import { applyFilterChain } from '@/engine/filters'
import { SAMPLE_RATE } from '@/engine/signalGenerator'
import { createTraceSamplingPlan, sampleTraceAt } from '@/engine/traceSampling'
import { getCanvasResolution } from '@/engine/canvasResolution'
import { eegProfilingEnabled, recordEEGMetric } from '@/engine/eegPerformance'
import { getViewerTheme, getChannelThemeColor, DEFAULT_SENSITIVITY, DEFAULT_CURVE_WIDTH } from '@/engine/viewerThemes'
import { ensureContrast, readableInk } from '@/engine/viewerColors'

const EMPTY_ARRAY = []
const DEFAULT_CHANNEL_HEIGHT = 48
const DEFAULT_LEFT_LABEL_WIDTH = 72
const DEFAULT_FOOTER_HEIGHT = 24
const ANNOTATION_HEIGHT = 24
const MIN_TRACE_POINT_SPACING_PX = 0.5
const NEGATIVE_UP = -1

// Vertical scale of the canvas, in pixels per millimetre.
const PX_PER_MM = 2

function requestDrawFrame(cb) {
  return typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(cb)
    : window.setTimeout(cb, 16)
}

function cancelDrawFrame(id) {
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(id)
  } else {
    window.clearTimeout(id)
  }
}

function drawSmoothedSamplePath(ctx, data, labelW, plotW, cy, pxPerUv, offsetX = 0) {
  const nPts = data.length
  const lastIdx = nPts - 1
  const step = Math.max(1, Math.floor((lastIdx * MIN_TRACE_POINT_SPACING_PX) / Math.max(1, plotW)))
  let prevX = labelW - offsetX
  let prevY = cy - data[0] * pxPerUv

  ctx.moveTo(prevX, prevY)

  for (let i = step; i < lastIdx; i += step) {
    const x = labelW + (i / lastIdx) * plotW - offsetX
    const y = cy - data[i] * pxPerUv
    ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2)
    prevX = x
    prevY = y
  }

  const endX = labelW + plotW - offsetX
  const endY = cy - data[lastIdx] * pxPerUv
  ctx.quadraticCurveTo(prevX, prevY, (prevX + endX) / 2, (prevY + endY) / 2)
  ctx.lineTo(endX, endY)
}

function drawPixelSampledPath(ctx, data, labelW, plotW, cy, pxPerUv, offsetX, plan) {
  const columns = plan.columns
  const lastIdx = data.length - 1
  let prevX = labelW - offsetX
  let prevY = cy - data[0] * pxPerUv

  ctx.moveTo(prevX, prevY)

  for (let col = 1; col < columns; col++) {
    const ratio = col / (columns - 1)
    const x = labelW + ratio * plotW - offsetX
    const y = cy - sampleTraceAt(data, plan, col) * pxPerUv
    // A midpoint quadratic keeps adjacent resampled points tangent to one
    // another. Straight segments make tiny bucket changes look like a jiggle
    // while the live window advances.
    ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2)
    prevX = x
    prevY = y
  }

  const endX = labelW + plotW - offsetX
  const endY = cy - data[lastIdx] * pxPerUv
  ctx.quadraticCurveTo(prevX, prevY, (prevX + endX) / 2, (prevY + endY) / 2)
  ctx.lineTo(endX, endY)
}

function drawSignalPathFast(ctx, data, labelW, plotW, cy, pxPerUv, offsetX, samplingPlans, sampleDensity) {
  const nPts = data.length

  if (nPts <= plotW * sampleDensity) {
    if (nPts === 1) {
      ctx.moveTo(labelW - offsetX, cy - data[0] * pxPerUv)
      return
    }

    drawSmoothedSamplePath(ctx, data, labelW, plotW, cy, pxPerUv, offsetX)
    return
  }

  // Keep the weighted sampling geometry stable as the recording scrolls.
  // Density follows the backing resolution (at least two points/CSS pixel),
  // retaining extra detail on high-density displays without new signal filters.
  let plan = samplingPlans.get(nPts)
  if (!plan) {
    // Mixed-length inputs are uncommon; keep the geometry cache bounded.
    if (samplingPlans.size >= 4) samplingPlans.clear()
    plan = createTraceSamplingPlan(nPts, plotW, sampleDensity)
    samplingPlans.set(nPts, plan)
  }
  drawPixelSampledPath(ctx, data, labelW, plotW, cy, pxPerUv, offsetX, plan)
}

function hasActiveFilter(filterConfig) {
  return Boolean(filterConfig?.hp || filterConfig?.lp || filterConfig?.notch)
}

function visibleData(ch) {
  const data = ch.data
  const start = ch.visibleStartIndex ?? 0
  return start > 0 ? data?.subarray(start) : data
}

function filteredVisibleData(ch, filterConfig, workspace) {
  if (!ch.data?.length) return ch.data

  const filtered = applyFilterChain(ch.data, SAMPLE_RATE, filterConfig, workspace)
  // Keep the returned frame private to this render. A future filter pass may
  // reuse its scratch buffer, but must not overwrite a still-displayed trace.
  if (workspace.bufA === filtered) workspace.bufA = null
  if (workspace.bufB === filtered) workspace.bufB = null
  const start = ch.visibleStartIndex ?? 0
  return start > 0 ? filtered.subarray(start) : filtered
}

function channelPairFromLabel(label) {
  const parts = String(label ?? '').split(/[\u2013\u2014-]/).map((part) => part.trim())
  return parts.length === 2 && parts[0] && parts[1] ? parts : null
}

function buildChannelLayout(labels, rowH, chainGap, verticalPadding = 0, channelGapBefore = null) {
  const centers = []
  const breakBefore = []
  const gapBefore = []
  let extraY = verticalPadding
  let previousPair = null

  labels.forEach((label, idx) => {
    const pair = channelPairFromLabel(label)
    const customGap = idx > 0 ? channelGapBefore?.(label, idx) ?? 0 : 0
    const startsNewChain = Boolean(
      idx > 0 &&
      chainGap > 0 &&
      previousPair &&
      pair &&
      previousPair[1] !== pair[0]
    )

    const gap = (startsNewChain ? chainGap : 0) + customGap
    if (gap > 0) extraY += gap
    breakBefore[idx] = startsNewChain || customGap > 0
    gapBefore[idx] = gap
    centers[idx] = idx * rowH + rowH / 2 + extraY
    previousPair = pair
  })

  return {
    breakBefore,
    centers,
    gapBefore,
    totalGap: extraY,
  }
}

function channelIndexAtY(y, centers, rowH) {
  for (let idx = 0; idx < centers.length; idx++) {
    if (y >= centers[idx] - rowH / 2 && y <= centers[idx] + rowH / 2) return idx
  }
  return null
}

function drawAnnotationTags(ctx, markers, left, right, start, pxPerSec, cursorX) {
  if (!markers.length || right - left <= 14) return
  const tags = []
  let focused = null
  let nearest = 8
  ctx.font = 'bold 11px "DM Mono", monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const marker of markers) {
    const x = left + (marker.timeS - start) * pxPerSec
    if (x < left || x > right) continue
    const width = Math.min(right - left - 4, Math.ceil(ctx.measureText(marker.label).width) + 12)
    const tag = { marker, width, x: Math.max(left + 2, Math.min(x - width / 2, right - width - 2)) }
    tags.push(tag)
    if (cursorX !== null && Math.abs(cursorX - x) <= nearest) {
      nearest = Math.abs(cursorX - x)
      focused = tag
    }
  }

  // Dense events keep all their timing lines. Fit whole labels in time
  // order, reserving space for the one being inspected with the cursor.
  let nextX = left
  for (const tag of tags) {
    const { x, width, marker } = tag
    if (x < nextX) continue
    if (focused && tag !== focused && x < focused.x + focused.width + 4 && x + width + 4 > focused.x) continue
    ctx.fillStyle = marker.lineColor
    ctx.fillRect(x - 1, 2, width + 2, 20)
    ctx.fillStyle = marker.color
    ctx.fillRect(x, 3, width, 18)
    ctx.fillStyle = marker.textColor
    ctx.fillText(marker.label, x + width / 2, 12, width - 10)
    nextX = x + width + 4
  }
}

function drawTimeAxis(ctx, th, language, left, width, top, height, start, duration, showTicks, cursorX) {
  if (height <= 0) return
  const right = left + width
  const centerY = top + height / 2
  const pxPerSec = width / duration
  ctx.fillStyle = th.pageBg
  ctx.fillRect(left, top, width, height)
  ctx.textBaseline = 'middle'
  ctx.font = '11px "DM Mono", monospace'

  // Keep the readout inside the time axis, including at the first/last pixel.
  let boxLeft = Infinity
  let boxRight = Infinity
  if (cursorX !== null && width > 10) {
    const time = start + (cursorX - left) / pxPerSec
    const text = localize(`${time.toFixed(2)}s`, language)
    const boxW = Math.min(width, Math.ceil(ctx.measureText(text).width) + 10)
    const boxH = Math.min(18, height)
    boxLeft = Math.max(left, Math.min(cursorX - boxW / 2, right - boxW))
    boxRight = boxLeft + boxW
    ctx.fillStyle = th.cursorBox
    ctx.fillRect(boxLeft, centerY - boxH / 2, boxW, boxH)
    ctx.fillStyle = th.cursorText
    ctx.textAlign = 'center'
    ctx.fillText(text, boxLeft + boxW / 2, centerY, boxW - 8)
  }

  if (!showTicks) return
  ctx.fillStyle = th.axisText
  ctx.textAlign = 'left'
  // Use the widest timestamp to space ticks without measuring every second
  // on every playback frame. The underlying one-second grid stays fixed.
  const tickWidth = (String(Math.floor(start + duration)).length + 1) * 7 + 6
  const step = Math.max(1, Math.ceil(tickWidth / pxPerSec))
  for (let s = Math.ceil(start / step) * step; s <= start + duration; s += step) {
    const x = left + (s - start) * pxPerSec + 3
    if (x + tickWidth > right || (x + tickWidth > boxLeft && x < boxRight + 3)) continue
    ctx.fillText(localize(`${s}s`, language), x, centerY)
  }
}

/**
 * EEGViewer
 * Canvas-based multi-channel EEG renderer.
 *
 * Props:
 *   channels       - Array<{ label, data: Float32Array }>
 *   timeAxis       - number[]
 *   sensitivity    - display sensitivity in µV/mm (default 7)
 *   filterConfig   - { hp, lp, notch } | null
 *   annotations    - Array<{ id, timeS, label, color }>
 *   eventHighlight - Temporary { timeS, durationS, color } region highlight
 *   windowStart    - seconds offset for annotation time mapping
 *   onAnnotate     - (timeS, channelLabel) => void, enables crosshair+click
 *   onHoverChannel - (channelLabel | null) => void
 *   theme          - viewer theme id (see engine/viewerThemes.js)
 */
export default function EEGViewer({
  channels = EMPTY_ARRAY,
  timeAxis = EMPTY_ARRAY,
  sensitivity = DEFAULT_SENSITIVITY,
  filterConfig = null,
  annotations = EMPTY_ARRAY,
  eventHighlight = null,
  windowStart = 0,
  sampleOffset = 0,
  onAnnotate = null,
  onHoverChannel = null,
  theme = 'midnight',
  className = '',
  isVisible = true,
  channelHeight = DEFAULT_CHANNEL_HEIGHT,
  leftLabelWidth = DEFAULT_LEFT_LABEL_WIDTH,
  footerHeight = DEFAULT_FOOTER_HEIGHT,
  scaleMode = 'sensitivity',
  signalColor = null,
  curveWidth = DEFAULT_CURVE_WIDTH,
  themeOverrides = null,
  highlightedChannels = EMPTY_ARRAY,
  highlightColor = null,
  channelColor = null,
  channelScale = null,
  channelGapBefore = null,
  showCalibration = true,
  showChannelLabels = true,
  showChannelAmplitudes = false,
  showTimeLabels = true,
  polarity = 'negative-up',
  chainGap = 0,
  verticalPadding = 0,
}) {
  const language = useLocale()
  const accessibilityDescriptionId = useId()
  const canvasRef = useRef(null)
  const hoverRef = useRef({ x: null, ch: null })
  const rafRef = useRef(null)
  const lastReportedHoverRef = useRef(null)
  const filterWorkspacesRef = useRef([])
  const samplingCacheRef = useRef({ width: null, plans: new Map() })
  const pathCacheRef = useRef({ frame: null, paths: null })
  const drawRef = useRef(null)

  const th = useMemo(
    () => ({ ...getViewerTheme(theme), ...(themeOverrides ?? {}) }),
    [theme, themeOverrides]
  )

  const filteredChannels = useMemo(() => {
    // A processed frame owns its filter settings as well as its timestamp.
    // Keep showing that coherent frame until the worker returns the next one;
    // never re-filter it on the UI thread using newly selected controls.
    if (channels.length && channels.every(channel => channel.processed)) {
      if (channels.every(ch => !ch.filteredData && !ch.visibleStartIndex)) return channels
      return channels.map(ch => ({ label: ch.label, data: ch.filteredData ?? visibleData(ch) }))
    }
    if (!hasActiveFilter(filterConfig)) {
      const alreadyVisible = channels.every(ch => !ch.visibleStartIndex)
      if (alreadyVisible) return channels
      return channels.map(ch => ({ ...ch, data: visibleData(ch) }))
    }
    return channels.map((ch, idx) => ({
      ...ch,
      data: filteredVisibleData(
        ch,
        filterConfig,
        filterWorkspacesRef.current[idx] ??= {}
      ),
    }))
  }, [channels, filterConfig])

  const channelStats = useMemo(() => {
    if (scaleMode === 'sensitivity' && !showChannelAmplitudes) {
      return { channelMax: EMPTY_ARRAY, globalMax: 1 }
    }

    const channelMax = filteredChannels.map(ch => {
      if (!ch.data?.length) return 1
      let max = 0
      for (let i = 0; i < ch.data.length; i++) {
        const v = Math.abs(ch.data[i])
        if (v > max) max = v
      }
      return max || 1
    })

    return {
      channelMax,
      globalMax: channelMax.reduce((max, value) => Math.max(max, value), 1),
    }
  }, [filteredChannels, scaleMode, showChannelAmplitudes])

  const highlightedSet = useMemo(
    () => new Set(highlightedChannels ?? EMPTY_ARRAY),
    [highlightedChannels]
  )

  // Worker frames own new sample buffers, but usually share the same montage.
  // Key the layout and label work by the ordered names alone.
  const labelKey = JSON.stringify(channels.map(ch => ch.label))
  const labels = useMemo(() => JSON.parse(labelKey), [labelKey])
  // Keep the first trace clear of the tags. The same row centers are used
  // for hit testing, even when a page already provides some top padding.
  const topPadding = annotations.length ? Math.max(verticalPadding, ANNOTATION_HEIGHT) : verticalPadding
  const channelLayout = useMemo(
    () => buildChannelLayout(labels, channelHeight, chainGap, topPadding, channelGapBefore),
    [chainGap, channelGapBefore, channelHeight, labels, topPadding]
  )
  const rowHighlightColor = useMemo(() => highlightColor
    ? ensureContrast(highlightColor, th.plotBg, 6)
    : signalColor ?? th.signal, [highlightColor, signalColor, th])
  const labelStyles = useMemo(() => labels.map((label, idx) => {
    const highlighted = highlightedSet.has(label)
    const override = channelColor?.(label, idx) ?? (highlighted ? rowHighlightColor : null)
    const color = override ?? getChannelThemeColor(label, th)
    return {
      text: localize(label, language),
      labelColor: ensureContrast(color, th.labelBg, 7),
      traceColor: override ?? signalColor ?? color,
      highlighted,
    }
  }), [labels, th, language, channelColor, highlightedSet, rowHighlightColor, signalColor])
  const markers = useMemo(() => annotations.map(ann => {
    const color = ann.color ?? rowHighlightColor
    const label = localize(String(ann.label ?? ''), language)
    return {
      timeS: ann.timeS,
      label: label.length > 18 ? label.slice(0, 17) + '…' : label,
      color,
      textColor: readableInk(color),
      lineColor: ensureContrast(color, th.plotBg, 3.5),
    }
  }).sort((a, b) => a.timeS - b.timeS), [annotations, language, rowHighlightColor, th.plotBg])
  const eventColor = eventHighlight?.color ?? rowHighlightColor
  const eventLine = useMemo(() => ensureContrast(eventColor, th.plotBg, 3.5), [eventColor, th.plotBg])

  const reportHoverChannel = useCallback((idx) => {
    if (!onHoverChannel) return
    const label = idx == null ? null : labels[idx] ?? null
    if (lastReportedHoverRef.current === label) return
    lastReportedHoverRef.current = label
    onHoverChannel(label)
  }, [labels, onHoverChannel])

  const draw = useCallback(() => {
    const drawStart = eegProfilingEnabled ? performance.now() : 0
    const canvas = canvasRef.current
    if (!canvas || !isVisible) return

    const W = canvas.getBoundingClientRect().width || canvas.clientWidth
    const chs = filteredChannels
    const nCh = chs.length
    const rowH = channelHeight
    const { breakBefore, centers: rowCenters, gapBefore, totalGap } = channelLayout
    const labelW = showChannelLabels || showChannelAmplitudes ? leftLabelWidth : 0
    const H = Math.max(footerHeight, nCh * rowH + totalGap + verticalPadding + footerHeight)

    const resolution = getCanvasResolution(W, H, window.devicePixelRatio)
    const { bitmapWidth: bitmapW, bitmapHeight: bitmapH, sampleDensity } = resolution
    if (canvas.width !== bitmapW || canvas.height !== bitmapH) {
      canvas.width = bitmapW
      canvas.height = bitmapH
    }
    if (canvas.style.height !== `${H}px`) canvas.style.height = `${H}px`

    const ctx = canvas.getContext('2d')
    ctx.setTransform(resolution.scaleX, 0, 0, resolution.scaleY, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.clearRect(0, 0, W, H)

    const plotW = W - labelW
    if (samplingCacheRef.current.width !== plotW || samplingCacheRef.current.density !== sampleDensity) {
      samplingCacheRef.current = { width: plotW, density: sampleDensity, plans: new Map() }
    }
    const samplingPlans = samplingCacheRef.current.plans
    const plotH = H - footerHeight
    if (plotW <= 0 || plotH <= 0 || nCh === 0) return

    // Live frames draw directly. Build reusable paths only if the very same
    // samples are painted again, e.g. when inspecting a paused recording.
    const cache = pathCacheRef.current
    if (cache.frame !== chs) {
      cache.frame = chs
      cache.paths = null
    } else if (typeof Path2D === 'function') {
      cache.paths ??= []
    }

    const duration = timeAxis[timeAxis.length - 1] || 10
    const { channelMax, globalMax } = channelStats
    const fitHalfH = Math.max(1, rowH / 2 - 4)
    const displayPolarity = polarity === 'positive-up' ? 1 : NEGATIVE_UP
    const pxPerUvFor = (idx) => {
      const label = chs[idx]?.label
      const customScale = channelScale?.(label, idx) ?? 1
      const baseScale = scaleMode === 'global-fit'
        ? fitHalfH / globalMax
        : scaleMode === 'per-channel-fit'
          ? fitHalfH / channelMax[idx]
          : PX_PER_MM / sensitivity
      return baseScale * customScale
    }
    const { x: hoverX, ch: hoverCh } = hoverRef.current

    ctx.fillStyle = th.plotBg
    ctx.fillRect(labelW, 0, plotW, plotH)

    const pxPerSec = plotW / duration
    const minorTimeStep = 0.2

    {
      const minorStart = Math.ceil(windowStart / minorTimeStep)
      const minorEnd = Math.floor((windowStart + duration) / minorTimeStep)
      for (const major of [false, true]) {
        ctx.strokeStyle = major ? th.gridMajor : th.gridMinor
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let k = minorStart; k <= minorEnd; k++) {
          const isMajor = k % 5 === 0
          if (isMajor !== major) continue
          const t = k * minorTimeStep
          const x = labelW + (t - windowStart) * pxPerSec
          ctx.moveTo(x, 0)
          ctx.lineTo(x, plotH)
        }
        ctx.stroke()
      }
    }

    const majorGridPx = pxPerSec
    const minorGridPx = majorGridPx / 5
    for (const major of [false, true]) {
      ctx.strokeStyle = major ? th.gridMajor : th.gridMinor
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let j = 0; j * minorGridPx <= plotH; j++) {
        if ((j % 5 === 0) !== major) continue
        const y = j * minorGridPx
        ctx.moveTo(labelW, y)
        ctx.lineTo(W, y)
      }
      ctx.stroke()
    }

    if (eventHighlight) {
      const startS = eventHighlight.timeS
      const endS = startS + (eventHighlight.durationS ?? 0)
      const visibleStart = Math.max(windowStart, startS)
      const visibleEnd = Math.min(windowStart + duration, endS)

      if (visibleEnd >= visibleStart) {
        const x1 = labelW + (visibleStart - windowStart) * pxPerSec
        const x2 = labelW + (visibleEnd - windowStart) * pxPerSec
        if (x2 > x1) {
          ctx.fillStyle = eventLine + '2B'
          ctx.fillRect(x1, 0, x2 - x1, plotH)
        }
        ctx.strokeStyle = eventLine
        ctx.lineWidth = 2
        ctx.setLineDash([5, 3])
        ctx.beginPath()
        // Only draw actual event boundaries, never an artificial onset or
        // offset where the active sweep clips a longer event.
        if (startS >= windowStart) {
          ctx.moveTo(x1, 0)
          ctx.lineTo(x1, plotH)
        }
        if (endS > startS && endS <= windowStart + duration) {
          ctx.moveTo(x2, 0)
          ctx.lineTo(x2, plotH)
        }
        ctx.stroke()
        ctx.setLineDash([])
      }
    }

    const cursorX = hoverX === null ? null : Math.max(labelW, Math.min(hoverX, W))
    if (cursorX !== null) {
      ctx.strokeStyle = th.cursorLine
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(cursorX, 0)
      ctx.lineTo(cursorX, plotH)
      ctx.stroke()
      ctx.setLineDash([])
    }

    markers.forEach(marker => {
      const relTime = marker.timeS - windowStart
      if (relTime < 0 || relTime > duration) return
      const x = labelW + relTime * pxPerSec
      ctx.strokeStyle = marker.lineColor
      ctx.lineWidth = 1
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.moveTo(x, ANNOTATION_HEIGHT - 2)
      ctx.lineTo(x, plotH)
      ctx.stroke()
      ctx.setLineDash([])
    })

    chs.forEach(({ data }, idx) => {
      const cy = rowCenters[idx]
      const isHovered = hoverCh === idx
      const { highlighted: isHighlighted, traceColor } = labelStyles[idx]

      if (breakBefore[idx]) {
        const gap = gapBefore[idx] ?? chainGap
        const gapTop = cy - rowH / 2 - gap
        const gapMid = gapTop + gap / 2
        ctx.fillStyle = th.pageBg
        ctx.fillRect(0, gapTop, labelW, gap)
        ctx.strokeStyle = th.divider
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, gapMid)
        ctx.lineTo(labelW, gapMid)
        ctx.stroke()
      }

      if (isHighlighted) {
        ctx.fillStyle = rowHighlightColor + '12'
        ctx.fillRect(labelW, cy - rowH / 2, plotW, rowH)
      }

      if (isHovered) {
        ctx.fillStyle = th.rowHover
        ctx.fillRect(labelW, cy - rowH / 2, plotW, rowH)
      }

      ctx.strokeStyle = isHovered ? th.baselineHover : th.baseline
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(labelW, cy + rowH / 2)
      ctx.lineTo(W, cy + rowH / 2)
      ctx.stroke()

      ctx.strokeStyle = th.midline
      ctx.beginPath()
      ctx.moveTo(labelW, cy)
      ctx.lineTo(W, cy)
      ctx.stroke()

      if (!data?.length) return

      ctx.strokeStyle = traceColor
      ctx.lineWidth = isHovered
        ? curveWidth + 0.45
        : isHighlighted
          ? curveWidth + 0.15
          : curveWidth
      if (th.glowBlur && (isHovered || isHighlighted)) {
        ctx.shadowColor = traceColor + '66'
        // Canvas shadows use backing pixels rather than the path transform.
        const glowBlur = isHovered ? th.glowBlur * 1.4 : th.glowBlur
        ctx.shadowBlur = glowBlur * resolution.scaleX
      }
      const offsetX = sampleOffset * plotW / Math.max(1, data.length - 1)
      const scale = pxPerUvFor(idx) * displayPolarity
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      const saved = cache.paths?.[idx]
      if (saved && saved.labelW === labelW && saved.plotW === plotW &&
          saved.cy === cy && saved.scale === scale && saved.offsetX === offsetX &&
          saved.sampleDensity === sampleDensity) {
        ctx.stroke(saved.path)
      } else {
        const path = cache.paths ? new Path2D() : null
        if (!path) ctx.beginPath()
        drawSignalPathFast(path ?? ctx, data, labelW, plotW, cy, scale, offsetX, samplingPlans, sampleDensity)
        if (path) {
          cache.paths[idx] = { path, labelW, plotW, cy, scale, offsetX, sampleDensity }
          ctx.stroke(path)
        } else ctx.stroke()
      }
      ctx.shadowBlur = 0
    })

    drawAnnotationTags(ctx, markers, labelW, W, windowStart, pxPerSec, cursorX)
    drawTimeAxis(ctx, th, language, labelW, plotW, plotH, footerHeight, windowStart, duration, showTimeLabels, cursorX)

    if (labelW > 0) {
      ctx.fillStyle = th.labelBg
      ctx.fillRect(0, 0, labelW, H)
      ctx.strokeStyle = th.divider
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(labelW, 0)
      ctx.lineTo(labelW, plotH)
      ctx.stroke()

      labelStyles.forEach(({ text, labelColor, highlighted: isHighlighted }, idx) => {
        const cy = rowCenters[idx]
        const isHovered = hoverCh === idx
        ctx.fillStyle = labelColor
        ctx.font = `${isHovered || isHighlighted ? 'bold ' : ''}12px "DM Mono", monospace`
        ctx.textAlign = 'right'
        ctx.textBaseline = 'middle'
        const labelY = showChannelAmplitudes ? cy - 5 : cy
        if (showChannelLabels) ctx.fillText(text, labelW - 6, labelY, labelW - 10)
        if (showChannelAmplitudes) {
          ctx.fillStyle = th.axisText
          ctx.font = '10px "DM Mono", monospace'
          ctx.fillText(localize(`${Math.round(channelMax[idx])}µV`, language), labelW - 6, cy + 9)
        }
      })
    }
    // The lower-left corner is free of waveforms. Preserve the exact scaled
    // height of the bar even when it extends above the footer at high gain.
    if (showCalibration) {
      const calUv = 50
      const calScale = Math.abs(scaleMode === 'per-channel-fit' ? fitHalfH / globalMax : pxPerUvFor(0))
      const calH = calUv * calScale
      const inGutter = labelW >= 60 && footerHeight >= 16
      const calX = inGutter ? 9 : labelW + 14
      const calY = inGutter ? H - Math.max(3, (footerHeight - calH) / 2) : plotH - 12
      const textY = inGutter ? H - footerHeight / 2 : calY - calH / 2
      if (Number.isFinite(calH) && calH > 3 && calH < plotH) {
        ctx.strokeStyle = th.axisText
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(calX, calY)
        ctx.lineTo(calX, calY - calH)
        ctx.moveTo(calX - 3, calY)
        ctx.lineTo(calX + 3, calY)
        ctx.moveTo(calX - 3, calY - calH)
        ctx.lineTo(calX + 3, calY - calH)
        ctx.stroke()
        ctx.fillStyle = th.axisText
        ctx.font = '11px "DM Mono", monospace'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(localize(`${calUv} µV`, language), calX + 7, textY)
      }
    }
    if (eegProfilingEnabled) recordEEGMetric('paintMs', performance.now() - drawStart)
  }, [
    markers,
    chainGap,
    labelStyles,
    channelScale,
    channelHeight,
    channelLayout,
    channelStats,
    curveWidth,
    eventHighlight,
    eventLine,
    filteredChannels,
    footerHeight,
    rowHighlightColor,
    isVisible,
    leftLabelWidth,
    language,
    polarity,
    scaleMode,
    sampleOffset,
    sensitivity,
    showCalibration,
    showChannelAmplitudes,
    showChannelLabels,
    showTimeLabels,
    th,
    timeAxis,
    verticalPadding,
    windowStart,
  ])

  const scheduleDraw = useCallback(() => {
    if (rafRef.current != null) return
    rafRef.current = requestDrawFrame(() => {
      rafRef.current = null
      drawRef.current?.()
    })
  }, [])

  useLayoutEffect(() => {
    drawRef.current = draw
    // A live frame supersedes a pending hover/resize redraw. Cancel it so it
    // cannot redraw stale props or paint the same frame a second time.
    if (rafRef.current != null) {
      cancelDrawFrame(rafRef.current)
      rafRef.current = null
    }
    draw()
  }, [draw])

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelDrawFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    reportHoverChannel(hoverRef.current.ch)
  }, [reportHoverChannel])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(scheduleDraw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [scheduleDraw])

  // A paused viewer must also redraw after a monitor/zoom DPR change even
  // when its CSS size did not change (and ResizeObserver therefore stays idle).
  useEffect(() => {
    let media
    function watchDensity() {
      media?.removeEventListener?.('change', densityChanged)
      media = window.matchMedia?.(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
      media?.addEventListener?.('change', densityChanged)
    }
    function densityChanged() {
      watchDensity()
      scheduleDraw()
    }
    watchDensity()
    window.addEventListener('resize', scheduleDraw)
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', scheduleDraw)
    return () => {
      media?.removeEventListener?.('change', densityChanged)
      window.removeEventListener('resize', scheduleDraw)
      viewport?.removeEventListener('resize', scheduleDraw)
    }
  }, [scheduleDraw])

  function handleMouseMove(e) {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const labelW = showChannelLabels || showChannelAmplitudes ? leftLabelWidth : 0
    const nextHover = x < labelW
      ? { x: null, ch: null }
      : { x, ch: channelIndexAtY(y, channelLayout.centers, channelHeight) }

    if (nextHover.ch != null && (nextHover.ch < 0 || nextHover.ch >= filteredChannels.length)) {
      nextHover.ch = null
    }

    const cur = hoverRef.current
    if (cur.x === nextHover.x && cur.ch === nextHover.ch) return
    hoverRef.current = nextHover
    reportHoverChannel(nextHover.ch)
    scheduleDraw()
  }

  function handleMouseLeave() {
    const cur = hoverRef.current
    if (cur.x == null && cur.ch == null) return
    hoverRef.current = { x: null, ch: null }
    reportHoverChannel(null)
    scheduleDraw()
  }

  function handleClick(e) {
    if (!onAnnotate) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const labelW = showChannelLabels || showChannelAmplitudes ? leftLabelWidth : 0
    if (x < labelW) return
    const duration = timeAxis[timeAxis.length - 1] || 10
    const plotW = (rect.width || canvas.clientWidth) - labelW
    if (plotW <= 0) return
    const relTime = ((x - labelW) / plotW) * duration
    const chIdx = channelIndexAtY(e.clientY - rect.top, channelLayout.centers, channelHeight)
    onAnnotate(windowStart + relTime, filteredChannels[chIdx]?.label ?? '')
  }

  function handleKeyDown(e) {
    if (!onAnnotate || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    const duration = timeAxis[timeAxis.length - 1] || 10
    const middleChannel = filteredChannels[Math.floor(filteredChannels.length / 2)]
    onAnnotate(windowStart + duration / 2, middleChannel?.label ?? '')
  }

  const accessibilityLabel = onAnnotate
    ? `EEG trace with ${filteredChannels.length} channels. Press Enter or Space to annotate the centre of the visible trace.`
    : `EEG trace with ${filteredChannels.length} channels.`

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <p id={accessibilityDescriptionId} className="sr-only">{localize("Synthetic educational EEG display. Channels are color-coded by left, right, midline, and cross-head derivation. Channel labels: ")}{localize(labels.join(', ') || 'none')}.
      </p>
      <canvas dir="ltr"
        ref={canvasRef}
        role={onAnnotate ? 'button' : 'img'}
        aria-label={localize(accessibilityLabel)}
        aria-describedby={accessibilityDescriptionId}
        tabIndex={onAnnotate ? 0 : undefined}
        aria-keyshortcuts={onAnnotate ? 'Enter Space' : undefined}
        className="w-full block"
        style={{ imageRendering: 'auto', cursor: onAnnotate ? 'crosshair' : 'default' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {localize(accessibilityLabel)}
      </canvas>
    </div>
  )
}
