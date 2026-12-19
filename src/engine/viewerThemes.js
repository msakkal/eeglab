/**
 * EEG Viewer Themes
 * ─────────────────
 * Colour schemes for the multi-channel trace renderer (EEGViewer).
 *
 * `clinical` and `paper` deliberately reproduce the look of real clinical
 * review software / paper chart recorders — dark ink traces on a light page
 * with a grey or red grid — which is what most EEG reviewers are trained on.
 * `midnight` keeps the platform's neon-on-navy aesthetic and stays default.
 *
 * A cool left and warm right pair stays consistent across presets. The
 * channel names use the same ink as the traces. Glow is limited to hovered
 * or highlighted traces on dark plots. Grid colors include their opacity.
 */

export const VIEWER_THEMES = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    blurb: 'Neon trace on deep navy — the platform default.',
    pageBg: '#0A1220',
    plotBg: '#0E192B',
    labelBg: '#0A1220',
    gridMajor: 'rgba(133,189,238,0.17)',
    gridMinor: 'rgba(133,189,238,0.075)',
    axisText: '#A9BED7',
    signal: '#66E9BC',
    signalLeft: '#77C9FF',
    signalRight: '#FF9691',
    signalMidline: '#66E9BC',
    signalMixed: '#D3B3FF',
    glowBlur: 2,
    baseline: 'rgba(133,189,238,0.15)',
    baselineHover: 'rgba(133,189,238,0.45)',
    midline: 'rgba(133,189,238,0.09)',
    rowHover: 'rgba(104,180,255,0.085)',
    divider: 'rgba(133,189,238,0.26)',
    cursorLine: '#D0AB59',
    cursorBox: '#FFDA80',
    cursorText: '#101827',
  },

  clinical: {
    id: 'clinical',
    label: 'Clinical',
    blurb: 'Dark ink on white with a faint grid — modern review software.',
    pageBg: '#F1F5F9',
    plotBg: '#FCFDFF',
    labelBg: '#EDF3F9',
    gridMajor: 'rgba(54,85,118,0.22)',
    gridMinor: 'rgba(54,85,118,0.085)',
    axisText: '#384F66',
    signal: '#13273B',
    signalLeft: '#104694',
    signalRight: '#93223D',
    signalMidline: '#005749',
    signalMixed: '#602B8D',
    glowBlur: 0,
    baseline: 'rgba(54,85,118,0.14)',
    baselineHover: 'rgba(22,91,157,0.45)',
    midline: 'rgba(54,85,118,0.09)',
    rowHover: 'rgba(33,113,192,0.08)',
    divider: 'rgba(54,85,118,0.26)',
    cursorLine: '#985C00',
    cursorBox: '#654008',
    cursorText: '#FFFFFF',
  },

  paper: {
    id: 'paper',
    label: 'Chart Paper',
    blurb: 'Blue-black ink on cream with a red grid — classic paper EEG.',
    pageBg: '#F7EFDF',
    plotBg: '#FCF7EC',
    labelBg: '#F4ECDB',
    gridMajor: 'rgba(183,64,55,0.25)',
    gridMinor: 'rgba(183,64,55,0.10)',
    axisText: '#584832',
    signal: '#1B2A46',
    signalLeft: '#193F72',
    signalRight: '#8C2430',
    signalMidline: '#164E40',
    signalMixed: '#55387A',
    glowBlur: 0,
    baseline: 'rgba(125,69,44,0.15)',
    baselineHover: 'rgba(138,48,33,0.42)',
    midline: 'rgba(125,69,44,0.10)',
    rowHover: 'rgba(188,102,37,0.09)',
    divider: 'rgba(125,69,44,0.28)',
    cursorLine: '#945421',
    cursorBox: '#653510',
    cursorText: '#FFF9EC',
  },

  amber: {
    id: 'amber',
    label: 'Amber CRT',
    blurb: 'Amber phosphor on black — vintage monitor look.',
    pageBg: '#100E0B',
    plotBg: '#17140F',
    labelBg: '#100E0B',
    gridMajor: 'rgba(246,190,103,0.16)',
    gridMinor: 'rgba(246,190,103,0.065)',
    axisText: '#DBBA85',
    signal: '#FFC451',
    signalLeft: '#8AD9E9',
    signalRight: '#FF9B99',
    signalMidline: '#FFC451',
    signalMixed: '#DEC0FF',
    glowBlur: 2,
    baseline: 'rgba(246,190,103,0.14)',
    baselineHover: 'rgba(246,190,103,0.40)',
    midline: 'rgba(246,190,103,0.08)',
    rowHover: 'rgba(255,199,99,0.075)',
    divider: 'rgba(246,190,103,0.23)',
    cursorLine: '#CCAD69',
    cursorBox: '#FFE69E',
    cursorText: '#201407',
  },
}

export function getElectrodeSide(electrode) {
  const match = /^(?:Fp|AF|FC|FT|CP|TP|PO|F|C|T|P|O|A|M)(\d+|z)$/i.exec(String(electrode).trim())
  if (!match) return 'neutral'
  if (match[1].toLowerCase() === 'z') return 'midline'
  return Number(match[1]) % 2 ? 'left' : 'right'
}

export function getChannelSide(label) {
  let contacts = String(label ?? '')
    .split(/[\u2013\u2014\u2212-]/)
    .map((contact) => contact.trim())
  // Ear references do not turn a unilateral scalp channel into a cross-head pair.
  if (
    contacts.some(
      (contact) => !/^[AM][12]$/i.test(contact) && getElectrodeSide(contact) !== 'neutral',
    )
  ) {
    contacts = contacts.filter((contact) => !/^[AM][12]$/i.test(contact))
  }
  const sides = new Set(contacts.map(getElectrodeSide))
  if (sides.has('left') && sides.has('right')) return 'mixed'
  if (sides.has('left')) return 'left'
  if (sides.has('right')) return 'right'
  return sides.has('midline') ? 'midline' : 'neutral'
}

export function getChannelThemeColor(label, theme) {
  const side = getChannelSide(label)
  return (
    theme[
      { left: 'signalLeft', right: 'signalRight', midline: 'signalMidline', mixed: 'signalMixed' }[
        side
      ]
    ] ?? theme.signal
  )
}

export const VIEWER_THEME_LIST = Object.values(VIEWER_THEMES)
export const DEFAULT_VIEWER_THEME = 'midnight'
export const DEFAULT_CURVE_WIDTH = 1.25

/**
 * Standard clinical EEG display sensitivities (µV/mm). On a real EEG review
 * screen a *lower* µV/mm value means more amplification — a larger on-screen
 * deflection. 7 µV/mm is the conventional default for routine adult EEG.
 */
export const SENSITIVITY_STEPS = [2, 3, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300]
export const DEFAULT_SENSITIVITY = 7

export function getViewerTheme(id) {
  return VIEWER_THEMES[id] ?? VIEWER_THEMES[DEFAULT_VIEWER_THEME]
}
