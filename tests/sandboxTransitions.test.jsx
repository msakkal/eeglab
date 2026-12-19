import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../src/i18n/i18n'
import SandboxPage from '../src/pages/SandboxPage'
import { useEEGStore } from '../src/store/eegStore'

const signal = vi.hoisted(() => ({ frame: null, options: null }))
vi.mock('../src/hooks/useEEGSignal', () => ({
  useEEGSignal: (options) => {
    signal.options = options
    return signal.frame
  },
}))
vi.mock('../src/components/eeg/EEGViewer', () => ({
  default: ({ isVisible = true, onAnnotate, eventHighlight }) => (
    <div
      data-testid="trace-viewer"
      data-visible={isVisible}
      data-markable={Boolean(onAnnotate)}
      data-start={eventHighlight?.timeS}
      data-duration={eventHighlight?.durationS}
    />
  ),
}))
vi.mock('../src/components/eeg/SpectrumViewer', () => ({ default: () => <div>Spectrum</div> }))
vi.mock('../src/components/eeg/SpectrogramViewer', () => ({
  default: () => <div>Spectrogram</div>,
}))
vi.mock('../src/components/eeg/ScalpTopoMap', () => ({
  default: ({ channelRms }) => <div>Scalp map {channelRms.join(', ')}</div>,
}))

beforeEach(() => {
  useEEGStore.setState({ pattern: 'normal_awake', isPlaying: false })
  signal.frame = {
    channels: [{ label: 'Fp1–F7', data: new Float32Array(512) }],
    timeAxis: [0, 2],
    isReady: true,
    isUpdating: false,
    events: [],
    windowStart: 10,
    sampleOffset: 0,
    activeSeizure: null,
    startSeizure: vi.fn(),
    stopSeizure: vi.fn(),
  }
})
afterEach(cleanup)

describe('nonblank sandbox transitions', () => {
  it('highlights a BIRD already in progress on hover and keyboard focus', () => {
    signal.frame.events = [{ id: 'run', type: 'birds', label: 'BIRDs', t: 9.5, durationS: 2.25 }]
    const page = () => (
      <MemoryRouter>
        <SandboxPage />
      </MemoryRouter>
    )
    const view = render(page())
    const viewer = screen.getByTestId('trace-viewer')
    const row = within(screen.getByRole('list', { name: 'Event list' })).getByRole('listitem')
    expect(row).toHaveTextContent('BIRDs')
    fireEvent.mouseEnter(row)
    expect(viewer).toHaveAttribute('data-start', '9.5')
    expect(viewer).toHaveAttribute('data-duration', '2.25')
    fireEvent.mouseLeave(row)
    expect(viewer).not.toHaveAttribute('data-duration')
    fireEvent.focus(row)
    expect(viewer).toHaveAttribute('data-duration', '2.25')
    fireEvent.blur(row)
    expect(viewer).not.toHaveAttribute('data-duration')
    signal.frame.windowStart = 11.75
    view.rerender(page())
    expect(row).not.toBeInTheDocument()
  })

  it('keeps the same trace viewer mounted across tabs and disables hidden drawing', () => {
    render(
      <MemoryRouter>
        <SandboxPage />
      </MemoryRouter>,
    )
    const viewer = screen.getByTestId('trace-viewer')
    fireEvent.click(screen.getByRole('button', { name: 'analysis', exact: true }))
    expect(signal.options.frameRateHz).toBe(12)
    expect(viewer).not.toBeVisible()
    expect(viewer).toHaveAttribute('data-visible', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'traces', exact: true }))
    expect(signal.options.frameRateHz).toBeUndefined()
    expect(screen.getByTestId('trace-viewer')).toBe(viewer)
    expect(viewer).toBeVisible()
    expect(viewer).toHaveAttribute('data-visible', 'true')
  })

  it('uses the same visible RMS values in the scalp map and table', () => {
    signal.frame.channels = [
      {
        label: 'Fp1',
        data: Float32Array.of(200, 1, 3),
        filteredData: Float32Array.of(-42, 42),
        visibleStartIndex: 1,
      },
      { label: 'Fp2', data: Float32Array.of(300, -27, 27), visibleStartIndex: 1 },
    ]
    render(
      <MemoryRouter>
        <SandboxPage />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'topo', exact: true }))
    expect(signal.options.frameRateHz).toBe(12)
    expect(screen.getByText('Scalp map 42, 27')).toBeVisible()
    expect(screen.getByText('42')).toBeVisible()
    expect(screen.getByText('27')).toBeVisible()
  })

  it('keeps the trace visible during a pattern update and prevents marking retained data', () => {
    const view = render(
      <MemoryRouter>
        <SandboxPage />
      </MemoryRouter>,
    )
    const viewer = screen.getByTestId('trace-viewer')
    fireEvent.click(screen.getByRole('button', { name: 'Mark', exact: true }))
    expect(viewer).toHaveAttribute('data-markable', 'true')
    signal.frame = { ...signal.frame, isUpdating: true }
    act(() => useEEGStore.getState().setPattern('normal_sleep'))
    expect(screen.getByTestId('trace-viewer')).toBe(viewer)
    expect(viewer).toBeVisible()
    expect(viewer).toHaveAttribute('data-markable', 'false')
    expect(screen.getByText(/Previous frame remains visible/)).toBeVisible()
    signal.frame = { ...signal.frame, isUpdating: false }
    view.rerender(
      <MemoryRouter>
        <SandboxPage />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('trace-viewer')).toBe(viewer)
    expect(viewer).toHaveAttribute('data-markable', 'true')
  })
})
