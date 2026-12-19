import { translateDisplay as localize, useLocale } from '@/i18n/localize'
import { useEffect, useMemo, useState } from 'react'
import { MONTAGE_LIST } from '@/engine/montages'
import { FILTER_PRESETS } from '@/engine/filters'
import { DEFAULT_CURVE_WIDTH, getViewerTheme, SENSITIVITY_STEPS, VIEWER_THEME_LIST } from '@/engine/viewerThemes'
import { contrastRatio, ensureContrast, hexToRgba, readableInk } from '@/engine/viewerColors'
import { ACTIVATION_PROCEDURES, hasActivationProcedures, isActivationProcedureAllowed } from '@/engine/patterns'

export const DEFAULT_VIEWER_STYLE = {
  signalColor: '',
  leftColor: '',
  rightColor: '',
  plotBg: '',
  pageBg: '',
  gridColor: '',
  curveWidth: DEFAULT_CURVE_WIDTH,
  polarity: 'negative-up',
}

export { hexToRgba }

export function rgbaToHex(color) {
  const match = color?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!match) return color?.startsWith('#') ? color : null
  return `#${match.slice(1, 4).map(value =>
    Number(value).toString(16).padStart(2, '0')
  ).join('')}`
}

export function buildViewerThemeOverrides(viewerStyle) {
  const overrides = {}
  // The plot and frame can be changed independently. Start unselected colors
  // from the matching light/dark palette, then honor explicit color choices.
  const { plotBg, pageBg } = viewerStyle
  if (plotBg) {
    const palette = getViewerTheme(readableInk(plotBg) === '#000000' ? 'clinical' : 'midnight')
    Object.assign(overrides, {
      plotBg,
      gridMajor: palette.gridMajor,
      gridMinor: palette.gridMinor,
      baseline: palette.baseline,
      baselineHover: palette.baselineHover,
      midline: palette.midline,
      rowHover: palette.rowHover,
      divider: palette.divider,
      glowBlur: palette.glowBlur,
    })
    for (const key of ['signal', 'signalLeft', 'signalRight', 'signalMidline', 'signalMixed', 'cursorLine']) {
      overrides[key] = ensureContrast(palette[key], plotBg)
    }
  }
  if (pageBg) {
    const frame = getViewerTheme(readableInk(pageBg) === '#000000' ? 'clinical' : 'midnight')
    overrides.pageBg = pageBg
    overrides.labelBg = pageBg
    overrides.axisText = ensureContrast(frame.axisText, pageBg, 7)
    overrides.cursorBox = frame.cursorBox
    overrides.cursorText = frame.cursorText
  }
  if (viewerStyle.signalColor) {
    overrides.signal = viewerStyle.signalColor
    overrides.signalMidline = viewerStyle.signalColor
    overrides.signalMixed = viewerStyle.signalColor
  }
  if (viewerStyle.leftColor) overrides.signalLeft = viewerStyle.leftColor
  if (viewerStyle.rightColor) overrides.signalRight = viewerStyle.rightColor
  if (viewerStyle.gridColor) {
    overrides.gridMajor = hexToRgba(viewerStyle.gridColor, 0.18)
    overrides.gridMinor = hexToRgba(viewerStyle.gridColor, 0.07)
    overrides.baseline = hexToRgba(viewerStyle.gridColor, 0.12)
    overrides.midline = hexToRgba(viewerStyle.gridColor, 0.09)
    overrides.divider = hexToRgba(viewerStyle.gridColor, 0.24)
  }
  return overrides
}

export default function EEGViewerControls({
  montageId,
  onMontageChange,
  sensitivity,
  onSensitivityChange,
  noiseLevel,
  onNoiseLevelChange,
  sweepSpeed,
  onSweepSpeedChange,
  eyesClosed,
  onEyesClosedChange,
  filterConfig,
  onFilterChange,
  viewerTheme,
  onViewerThemeChange,
  baseTheme,
  viewerStyle,
  onViewerStyleChange,
  blinksEnabled,
  onBlinksEnabledChange,
  blinkRate,
  onBlinkRateChange,
  activationProcedure,
  onActivationProcedureChange,
  pattern,
}) {
  useLocale()
  const matchedFilter = useMemo(() => (
    Object.entries(FILTER_PRESETS).find(([, preset]) =>
      preset.hp === filterConfig?.hp &&
      preset.lp === filterConfig?.lp &&
      preset.notch === filterConfig?.notch
    )?.[0] ?? 'custom'
  ), [filterConfig])
  const [selectedFilterId, setSelectedFilterId] = useState(matchedFilter)
  const activeFilter = selectedFilterId === 'custom' ? 'custom' : matchedFilter
  const isCustomTheme = viewerTheme === 'custom'
  const custom = useMemo(() => isCustomTheme && viewerStyle
    ? { ...baseTheme, ...buildViewerThemeOverrides(viewerStyle) }
    : null, [baseTheme, isCustomTheme, viewerStyle])
  const lowContrast = custom && [custom.signalLeft, custom.signalRight, custom.signal]
    .some(color => contrastRatio(color, custom.plotBg) < 4.5)
  const blinkControlsDisabled = eyesClosed === true
  const effectiveBlinksEnabled = blinkControlsDisabled ? false : blinksEnabled

  useEffect(() => {
    if (selectedFilterId !== 'custom') setSelectedFilterId(matchedFilter)
  }, [matchedFilter, selectedFilterId])

  const setStyle = (key, value) => {
    onViewerStyleChange(current => ({ ...current, [key]: value }))
  }

  return (
    <details open className="relative z-10 border-b border-eeg-border bg-eeg-surface">
      <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-eeg-muted hover:text-eeg-text">{localize("Viewer controls")}</summary>
      <div className="px-3 py-2 flex flex-wrap items-end gap-2">
        {montageId && onMontageChange && (
          <ToolbarSelect label="Montage" value={montageId} onChange={onMontageChange} className="w-36">
            {MONTAGE_LIST.map(m => <option key={m.id} value={m.id}>{localize(m.shortLabel)}</option>)}
          </ToolbarSelect>
        )}
        {sensitivity && onSensitivityChange && (
          <ToolbarSelect label="Sensitivity" value={sensitivity} onChange={value => onSensitivityChange(Number(value))} className="w-28">
            {SENSITIVITY_STEPS.map(step => <option key={step} value={step}>{localize(step)}{localize(" µV/mm")}</option>)}
          </ToolbarSelect>
        )}
        {noiseLevel != null && onNoiseLevelChange && (
          <ToolbarRange label="Noise" value={Math.round(noiseLevel * 100)} min={0} max={100} step={5} unit="%" onChange={value => onNoiseLevelChange(value / 100)} />
        )}
        {sweepSpeed != null && onSweepSpeedChange && (
          <ToolbarRange label="Sweep" value={sweepSpeed} min={5} max={90} step={5} unit=" mm/s" onChange={onSweepSpeedChange} />
        )}
        {eyesClosed != null && onEyesClosedChange && (
          <ToolbarToggle
            label="Eyes"
            value={eyesClosed}
            offLabel="Open"
            onLabel="Closed"
            onChange={onEyesClosedChange}
          />
        )}
        {blinksEnabled != null && onBlinksEnabledChange && (
          <ToolbarToggle
            label="Blinks"
            value={effectiveBlinksEnabled}
            offLabel="Off"
            onLabel="On"
            onChange={onBlinksEnabledChange}
            disabled={blinkControlsDisabled}
          />
        )}
        {blinkRate != null && onBlinkRateChange && (
          <ToolbarRange
            label="Blink rate"
            value={blinkRate}
            min={0}
            max={40}
            step={1}
            unit="/min"
            onChange={onBlinkRateChange}
            disabled={blinkControlsDisabled || effectiveBlinksEnabled === false}
          />
        )}
        {activationProcedure != null && onActivationProcedureChange && (
          <ToolbarSelect
            label="Activation"
            value={activationProcedure}
            onChange={onActivationProcedureChange}
            className="w-44"
            disabled={!hasActivationProcedures(pattern)}
          >
            <option value="none">{localize("None")}</option>
            {Object.entries(ACTIVATION_PROCEDURES).map(([id, procedure]) => (
              <option key={id} value={id} disabled={!isActivationProcedureAllowed(id, pattern)}>
                {localize(procedure.label)}
              </option>
            ))}
          </ToolbarSelect>
        )}
        {filterConfig && onFilterChange && (
          <>
            <ToolbarSelect
              label="Filter"
              value={activeFilter}
              onChange={id => {
                setSelectedFilterId(id)
                if (id === 'custom') return
                const preset = FILTER_PRESETS[id]
                onFilterChange({ hp: preset.hp, lp: preset.lp, notch: preset.notch })
              }}
              className="w-44"
            >
              {Object.entries(FILTER_PRESETS).map(([id, preset]) => <option key={id} value={id}>{localize(preset.label)}</option>)}
              <option value="custom">{localize("Custom")}</option>
            </ToolbarSelect>
            {activeFilter === 'custom' && (
              <div className="grid grid-cols-3 gap-1">
                <ToolbarNumber label="HP" value={filterConfig.hp} onChange={value => onFilterChange({ ...filterConfig, hp: value })} />
                <ToolbarNumber label="LP" value={filterConfig.lp} onChange={value => onFilterChange({ ...filterConfig, lp: value })} />
                <ToolbarNumber label="Notch" value={filterConfig.notch} onChange={value => onFilterChange({ ...filterConfig, notch: value })} />
              </div>
            )}
          </>
        )}
        {viewerTheme && onViewerThemeChange && (
          <ToolbarSelect label="Theme" value={viewerTheme} onChange={onViewerThemeChange} className="w-40">
            {VIEWER_THEME_LIST.map(th => <option key={th.id} value={th.id}>{localize(th.label)}</option>)}
            <option value="custom">{localize("Custom")}</option>
          </ToolbarSelect>
        )}
        {isCustomTheme && viewerStyle && onViewerStyleChange && (
          <ToolbarToggle
            label="Polarity"
            value={(viewerStyle.polarity ?? 'negative-up') === 'negative-up'}
            offLabel="+Up"
            onLabel="-Up"
            onChange={value => setStyle('polarity', value ? 'negative-up' : 'positive-up')}
          />
        )}
      </div>

      {custom && (
        <div className="px-3 pb-3 flex flex-wrap items-end gap-3 border-t border-eeg-border bg-eeg-bg bg-opacity-35">
          <ToolbarColor label="Left" value={custom.signalLeft} onChange={value => setStyle('leftColor', value)} />
          <ToolbarColor label="Right" value={custom.signalRight} onChange={value => setStyle('rightColor', value)} />
          <ToolbarColor label="Midline / other" value={custom.signalMidline} onChange={value => setStyle('signalColor', value)} />
          <ToolbarColor label="Plot" value={custom.plotBg} onChange={value => setStyle('plotBg', value)} />
          <ToolbarColor label="Frame" value={custom.pageBg} onChange={value => setStyle('pageBg', value)} />
          <ToolbarColor label="Grid" value={rgbaToHex(custom.gridMajor)} onChange={value => setStyle('gridColor', value)} />
          <ToolbarRange label="Curve width" value={viewerStyle.curveWidth} min={0.7} max={2.4} step={0.05} unit=" px" onChange={value => setStyle('curveWidth', value)} wide />
          <button
            type="button"
            onClick={() => onViewerStyleChange(DEFAULT_VIEWER_STYLE)}
            className="h-8 px-3 rounded border border-eeg-border text-xs font-mono text-eeg-muted hover:text-eeg-text transition-colors"
          >{localize("Reset")}</button>
          {lowContrast && (
            <p role="status" className="basis-full text-xs text-amber-300">
              {localize("Low trace contrast. Change the trace or plot color to improve visibility.")}
            </p>
          )}
        </div>
      )}
    </details>
  )
}

function ToolbarToggle({ label, value, offLabel, onLabel, onChange, disabled = false }) {
  useLocale()
  const inactiveClass = disabled
    ? 'text-eeg-muted cursor-not-allowed'
    : 'text-eeg-muted hover:text-eeg-text'

  return (
    <label className={`flex flex-col gap-1 ${disabled ? 'opacity-50' : ''}`}>
      <span className="text-[10px] font-mono uppercase tracking-widest text-eeg-muted">{localize(label)}</span>
      <div className="h-8 grid grid-cols-2 rounded border border-eeg-border bg-eeg-card overflow-hidden text-xs font-mono">
        <button
          type="button"
          onClick={() => onChange(false)}
          disabled={disabled}
          className={`px-2 transition-colors disabled:cursor-not-allowed ${!value ? 'bg-eeg-accent text-eeg-bg' : inactiveClass}`}
        >
          {localize(offLabel)}
        </button>
        <button
          type="button"
          onClick={() => onChange(true)}
          disabled={disabled}
          className={`px-2 transition-colors disabled:cursor-not-allowed ${value ? 'bg-eeg-accent text-eeg-bg' : inactiveClass}`}
        >
          {localize(onLabel)}
        </button>
      </div>
    </label>
  )
}

function ToolbarSelect({ label, value, onChange, children, className = '', disabled = false }) {
  useLocale()
  return (
    <label className={`flex flex-col gap-1 ${disabled ? 'opacity-45' : ''}`}>
      <span className="text-[10px] font-mono uppercase tracking-widest text-eeg-muted">{localize(label)}</span>
      <select value={value} onChange={event => onChange(event.target.value)} disabled={disabled}
        className={`h-8 bg-eeg-card border border-eeg-border rounded px-2 text-xs font-mono text-eeg-text focus:outline-none focus:border-eeg-accent disabled:cursor-not-allowed ${className}`}>
        {localize(children)}
      </select>
    </label>
  )
}

function ToolbarRange({ label, value, min, max, step, unit, onChange, wide = false, disabled = false }) {
  useLocale()
  return (
    <label className={`flex flex-col gap-1 ${wide ? 'w-40' : 'w-28'} ${disabled ? 'opacity-50' : ''}`}>
      <span className="text-[10px] font-mono uppercase tracking-widest text-eeg-muted">
        {localize(label)} <span className="text-eeg-accent">{localize(Number(value).toFixed(step < 1 ? 2 : 0))}{localize(unit)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={event => onChange(Number(event.target.value))} className="h-8 w-full accent-eeg-accent disabled:cursor-not-allowed disabled:opacity-40" />
    </label>
  )
}

function ToolbarNumber({ label, value, onChange }) {
  useLocale()
  return (
    <label className="flex flex-col gap-1 w-16">
      <span className="text-[10px] font-mono uppercase tracking-widest text-eeg-muted">{localize(label)}</span>
      <input type="number" value={value ?? ''} onChange={event => onChange(event.target.value === '' ? null : Number(event.target.value))}
        className="h-8 bg-eeg-card border border-eeg-border rounded px-2 text-xs font-mono text-eeg-text focus:outline-none focus:border-eeg-accent" />
    </label>
  )
}

function ToolbarColor({ label, value, onChange }) {
  useLocale()
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-mono uppercase tracking-widest text-eeg-muted">{localize(label)}</span>
      <input type="color" value={value} onChange={event => onChange(event.target.value)}
        className="h-8 w-12 rounded border border-eeg-border bg-eeg-card cursor-pointer" />
    </label>
  )
}
