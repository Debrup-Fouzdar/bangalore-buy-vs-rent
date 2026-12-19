// Which page state a link opens, on top of the scenario encoding in scenario.js.
//
// The page has two states: the city view (no area open) and one area open.
// - An empty fragment is the city view, with the spare money not saved, which
//   is the page's default.
// - A fragment with a= opens that area. The money choice comes from the link;
//   when the link doesn't mention it (if=), it means the old default, a fixed
//   deposit with every rupee invested, so links shared before the default
//   changed keep their meaning.
// - A fragment with settings but no a= is an older link to Whitefield (the old
//   encoder left the default area out), so it opens Whitefield.
// The city view never writes a fragment, so every non-empty link names an area.

import { defaultsFor, encodeScenario, decodeScenario, investOption, DEFAULT_AREA } from './scenario.js'

// the scenario a first-time visitor sees
export function coldScenario(areaName = DEFAULT_AREA, bhk) {
  const d = defaultsFor(areaName, bhk)
  return { ...d, ...investOption('spend', d) }
}

// -> { scenario, open } — open is true when the link names an area to show
export function readLink(fragment) {
  const shared = decodeScenario(fragment)
  if (!shared) return { scenario: coldScenario(), open: false }
  return { scenario: shared, open: true }
}

// the fragment (without '#') for what's on screen; '' for the city view
export function writeLink(scenario, open) {
  if (!open) return ''
  const encoded = encodeScenario(scenario)
  if (/(^|&)a=/.test(encoded)) return encoded
  const area = `a=${encodeURIComponent(scenario.area).replace(/%20/g, '+')}`
  return encoded ? `${area}&${encoded}` : area
}

// where the spare money goes, read back from a scenario: 'fd' | 'equity' | 'spend'
export function investKind(s) {
  if (s.investFraction === 0) return 'spend'
  return s.investExitTaxPct > 0 ? 'equity' : 'fd'
}
