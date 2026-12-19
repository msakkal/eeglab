import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../src/i18n/i18n'
import CollapsiblePanel from '../src/components/ui/CollapsiblePanel'
import Layout from '../src/components/layout/Layout'
import {
  VIEWER_THEME_LIST,
  getViewerTheme,
  getElectrodeSide,
  getChannelSide,
  getChannelThemeColor,
} from '../src/engine/viewerThemes'
import EEGViewerControls, {
  buildViewerThemeOverrides,
  DEFAULT_VIEWER_STYLE,
} from '../src/components/eeg/EEGViewerControls'
import { contrastRatio, readableInk } from '../src/engine/viewerColors'
import { ANNOTATION_LABELS } from '../src/store/annotationStore'
import EEGViewer from '../src/components/eeg/EEGViewer'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('collapsible panels', () => {
  it('keeps form values when collapsed and exposes an accessible reopen control', () => {
    render(
      <CollapsiblePanel title="Report sections">
        <label>
          Draft note
          <input defaultValue="" />
        </label>
      </CollapsiblePanel>,
    )
    const input = screen.getByLabelText('Draft note')
    fireEvent.change(input, { target: { value: 'Retain this observation' } })
    fireEvent.click(screen.getByRole('button', { name: 'Collapse report sections' }))
    expect(input).not.toBeVisible()
    const reopen = screen.getByRole('button', { name: 'Expand report sections' })
    expect(reopen).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById(reopen.getAttribute('aria-controls'))).toContainElement(input)
    fireEvent.click(reopen)
    expect(input).toBeVisible()
    expect(input).toHaveValue('Retain this observation')
  })

  it('collapses main navigation into accessible icon links while keeping page content visible', () => {
    render(
      <MemoryRouter>
        <Layout>
          <h1>Current page</h1>
        </Layout>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Collapse main navigation' }))
    expect(screen.getByRole('heading', { name: 'Current page' })).toBeVisible()
    const shortcuts = screen.getByRole('navigation', { name: 'Navigation shortcuts' })
    expect(within(shortcuts).getByRole('link', { name: 'EEG Atlas' })).toHaveAttribute(
      'href',
      '/atlas',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Expand main navigation' }))
    expect(
      screen.queryByRole('navigation', { name: 'Navigation shortcuts' }),
    ).not.toBeInTheDocument()
  })
})

function observeCanvas() {
  const strokes = []
  const labels = []
  const boxes = []
  const ctx = {
    setTransform() {},
    clearRect() {},
    fillRect(x, y, width, height) {
      boxes.push({ color: this.fillStyle, x, y, width, height })
    },
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    fill() {},
    setLineDash() {},
    measureText(text) {
      return { width: text.length * 7 }
    },
    stroke() {
      strokes.push(this.strokeStyle)
    },
    fillText(text, x, y) {
      labels.push({ text, color: this.fillStyle, x, y })
    },
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx)
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(640)
  return { strokes, labels, boxes }
}

function composite(rgba, background) {
  const [r, g, b, alpha] = rgba.match(/[\d.]+/g).map(Number)
  const base = background
    .slice(1)
    .match(/../g)
    .map((hex) => parseInt(hex, 16))
  return (
    '#' +
    [r, g, b]
      .map((c, i) =>
        Math.round(c * alpha + base[i] * (1 - alpha))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

describe('hemisphere channel colors', () => {
  it('draws left/right traces and their labels with matching theme colors', () => {
    const { strokes, labels } = observeCanvas()
    const theme = getViewerTheme('clinical')
    const channels = ['F3–C3', 'F4–C4', 'Fz–Cz'].map((label) => ({
      label,
      data: Float32Array.from([0, 20, -10, 0]),
    }))
    render(<EEGViewer theme="clinical" channels={channels} timeAxis={[0, 0.1, 0.2, 0.3]} />)
    for (const [label, color] of [
      ['F3–C3', theme.signalLeft],
      ['F4–C4', theme.signalRight],
      ['Fz–Cz', theme.signalMidline],
    ]) {
      expect(strokes).toContain(color)
      expect(labels).toContainEqual(expect.objectContaining({ text: label, color }))
    }
  })

  it.each([
    ['Fp1', 'left'],
    ['F3–C3', 'left'],
    ['C4-avg', 'right'],
    ['O2–A1', 'right'],
    ['T3–T5', 'left'],
    ['Fz–Cz', 'midline'],
    ['F3-Fz', 'left'],
    ['Fz-F4', 'right'],
    ['C3–C4', 'mixed'],
    ['ECG', 'neutral'],
    ['unknown', 'neutral'],
  ])('classifies %s as %s', (label, side) => expect(getChannelSide(label)).toBe(side))

  it('identifies individual left and right electrode labels', () => {
    expect(getElectrodeSide('Fp1')).toBe('left')
    expect(getElectrodeSide('Fp2')).toBe('right')
    expect(getElectrodeSide('Cz')).toBe('midline')
    expect(getElectrodeSide('ECG1')).toBe('neutral')
  })

  it.each(VIEWER_THEME_LIST)('uses distinct consistent hemisphere colors in $label', (theme) => {
    expect(getChannelThemeColor('F3–C3', theme)).toBe(theme.signalLeft)
    expect(getChannelThemeColor('F4–C4', theme)).toBe(theme.signalRight)
    expect(getChannelThemeColor('Fz–Cz', theme)).toBe(theme.signalMidline)
    expect(getChannelThemeColor('C3–C4', theme)).toBe(theme.signalMixed)
    expect(theme.signalLeft).not.toBe(theme.signalRight)
    expect(theme.signalLeft).not.toBe(theme.plotBg)
    expect(theme.signalRight).not.toBe(theme.plotBg)
  })

  it('gives each preset its own palette with readable trace and label contrast', () => {
    const luminance = (hex) => {
      const channels = hex
        .slice(1)
        .match(/../g)
        .map((value) => Number.parseInt(value, 16) / 255)
      const linear = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      )
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
    }
    expect(new Set(VIEWER_THEME_LIST.map((theme) => theme.signalLeft)).size).toBe(
      VIEWER_THEME_LIST.length,
    )
    expect(new Set(VIEWER_THEME_LIST.map((theme) => theme.signalRight)).size).toBe(
      VIEWER_THEME_LIST.length,
    )
    for (const theme of VIEWER_THEME_LIST) {
      for (const ink of [
        theme.signal,
        theme.signalLeft,
        theme.signalRight,
        theme.signalMidline,
        theme.signalMixed,
      ]) {
        for (const background of [theme.plotBg, theme.labelBg]) {
          const levels = [luminance(ink), luminance(background)].sort((a, b) => b - a)
          expect((levels[0] + 0.05) / (levels[1] + 0.05)).toBeGreaterThanOrEqual(7)
        }
      }
    }
  })

  it('lets custom themes change either hemisphere without losing the other color', () => {
    const theme = {
      ...getViewerTheme('midnight'),
      ...buildViewerThemeOverrides({ leftColor: '#123456', rightColor: '#987654' }),
    }
    expect(getChannelThemeColor('F3–C3', theme)).toBe('#123456')
    expect(getChannelThemeColor('F4–C4', theme)).toBe('#987654')
  })
})

describe('viewer visibility', () => {
  const channels = [{ label: 'Fp1', data: Float32Array.of(0, 10, 0) }]

  it.each([
    [11, 2, 214, 284],
    [9, 2, 72, 142],
    [13, 2, 498, 142],
    [8, Infinity, 72, 568],
    [10, 0.02, 72, 2.84],
  ])('shades the exact visible interval starting at %ss for %ss', (timeS, durationS, x, width) => {
    const { boxes } = observeCanvas()
    render(
      <EEGViewer
        channels={channels}
        timeAxis={[0, 4]}
        windowStart={10}
        eventHighlight={{ timeS, durationS, color: '#FFD166' }}
      />,
    )
    const band = boxes.find((box) => box.color === '#FFD1662B')
    expect(band.x).toBeCloseTo(x)
    expect(band.width).toBeCloseTo(width)
    expect(band.height).toBe(48)
  })

  it('shows the theme selector without a hemisphere color legend', () => {
    render(<EEGViewerControls viewerTheme="clinical" onViewerThemeChange={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('clinical')
    expect(screen.queryByText('Left')).not.toBeInTheDocument()
    expect(screen.queryByText('Right')).not.toBeInTheDocument()
  })

  it.each(VIEWER_THEME_LIST)('keeps the $label grid secondary to the traces', (theme) => {
    const major = composite(theme.gridMajor, theme.plotBg)
    const minor = composite(theme.gridMinor, theme.plotBg)
    const hoveredGrid = composite(theme.rowHover, major)
    expect(contrastRatio(minor, theme.plotBg)).toBeLessThan(contrastRatio(major, theme.plotBg))
    expect(contrastRatio(major, theme.plotBg)).toBeGreaterThan(1.25)
    for (const ink of [
      theme.signalLeft,
      theme.signalRight,
      theme.signalMidline,
      theme.signalMixed,
      theme.signal,
    ]) {
      expect(contrastRatio(ink, major)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(ink, hoveredGrid)).toBeGreaterThanOrEqual(4.5)
    }
    for (const background of [theme.pageBg, theme.labelBg, theme.plotBg]) {
      expect(contrastRatio(theme.axisText, background)).toBeGreaterThanOrEqual(7)
    }
    expect(contrastRatio(theme.cursorLine, theme.plotBg)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(theme.cursorText, theme.cursorBox)).toBeGreaterThanOrEqual(7)
  })

  it('uses the badge fill to choose text on light and dark annotations', () => {
    for (const { color } of ANNOTATION_LABELS) {
      expect(contrastRatio(readableInk(color), color)).toBeGreaterThanOrEqual(4.5)
    }
    const { labels, strokes } = observeCanvas()
    const onAnnotate = vi.fn()
    render(
      <EEGViewer
        theme="clinical"
        channels={channels}
        timeAxis={[0, 1]}
        onAnnotate={onAnnotate}
        annotations={[
          { timeS: 0.3, label: 'Note', color: '#FFD166' },
          { timeS: 0.6, label: 'Spike', color: '#222244' },
        ]}
      />,
    )
    expect(labels.find((l) => l.text === 'Note').color).toBe('#000000')
    expect(labels.find((l) => l.text === 'Spike').color).toBe('#FFFFFF')
    expect(strokes).not.toContain('#FFD166')
    const first = labels.find((l) => l.text === 'Fp1')
    expect(first.y).toBeGreaterThanOrEqual(24 + 24)
    fireEvent.click(screen.getByRole('button'), { clientX: 356, clientY: first.y + 10 })
    expect(onAnnotate).toHaveBeenCalledWith(0.5, 'Fp1')
  })

  it('keeps both event lines and prioritizes the hovered label when tags overlap', () => {
    const { labels, strokes } = observeCanvas()
    let redraw
    vi.stubGlobal('requestAnimationFrame', (callback) => {
      redraw = callback
      return 1
    })
    render(
      <EEGViewer
        channels={channels}
        timeAxis={[0, 1]}
        annotations={[
          { timeS: 0.52, label: 'Spike', color: '#FFD166' },
          { timeS: 0.5, label: 'Note', color: '#66AAFF' },
        ]}
      />,
    )
    const tags = () => labels.map((l) => l.text).filter((t) => t === 'Spike' || t === 'Note')
    expect(strokes).toEqual(expect.arrayContaining(['#FFD166', '#66AAFF']))
    expect(tags()).toEqual(['Note'])
    labels.length = 0
    fireEvent.mouseMove(screen.getByRole('img'), { clientX: 367, clientY: 40 })
    redraw()
    expect(tags()).toEqual(['Spike'])
  })

  it.each([
    [72, '12.00s'],
    [639, '13.00s'],
  ])('fits the cursor at x=%s and shows the axis time', (x, expected) => {
    const { labels, boxes } = observeCanvas()
    let redraw
    vi.stubGlobal('requestAnimationFrame', (callback) => {
      redraw = callback
      return 1
    })
    render(<EEGViewer channels={channels} timeAxis={[0, 1]} windowStart={12} />)
    fireEvent.mouseMove(screen.getByRole('img'), { clientX: x, clientY: 10 })
    redraw()
    const theme = getViewerTheme('midnight')
    const box = boxes.find((b) => b.color === theme.cursorBox)
    expect(box.x).toBeGreaterThanOrEqual(72)
    expect(box.x + box.width).toBeLessThanOrEqual(640)
    expect(box.y).toBeGreaterThanOrEqual(48)
    expect(labels.find((l) => l.text === expected).color).toBe(theme.cursorText)
    expect(labels.find((l) => l.text === '50 µV').x).toBeLessThan(72)
  })

  it.each([
    ['#FFFFFF', '#111111'],
    ['#141718', '#FDFDFD'],
    ['#777777', '#888888'],
  ])('adapts automatic colors to a %s plot and %s frame independently', (plotBg, pageBg) => {
    const { strokes, labels } = observeCanvas()
    const overrides = buildViewerThemeOverrides({ plotBg, pageBg })
    render(
      <EEGViewer channels={channels} timeAxis={[0, 1]} theme="custom" themeOverrides={overrides} />,
    )
    expect(strokes).toContain(overrides.signalLeft)
    expect(contrastRatio(overrides.signalLeft, plotBg)).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(labels.find((l) => l.text === 'Fp1').color, pageBg),
    ).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(overrides.axisText, pageBg)).toBeGreaterThanOrEqual(4.5)
  })

  it('shows the computed swatches and warns without replacing an explicit low-contrast color', () => {
    const props = {
      viewerTheme: 'custom',
      baseTheme: getViewerTheme('custom'),
      onViewerStyleChange: vi.fn(),
    }
    const style = { ...DEFAULT_VIEWER_STYLE, plotBg: '#FFFFFF' }
    const view = render(<EEGViewerControls {...props} viewerStyle={style} />)
    expect(screen.getByLabelText('Left')).toHaveValue(
      getViewerTheme('clinical').signalLeft.toLowerCase(),
    )
    expect(screen.queryByRole('status')).toBeNull()
    view.rerender(<EEGViewerControls {...props} viewerStyle={{ ...style, leftColor: '#ffeeee' }} />)
    expect(screen.getByLabelText('Left')).toHaveValue('#ffeeee')
    expect(screen.getByRole('status')).toHaveTextContent('Low trace contrast')
    expect(buildViewerThemeOverrides(DEFAULT_VIEWER_STYLE)).toEqual({})
  })
})
