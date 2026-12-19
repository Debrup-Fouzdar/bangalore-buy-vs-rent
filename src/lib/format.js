// Indian number formatting — lakhs and crores.

export function inr(value) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(abs >= 1e8 ? 1 : 2)} Cr`
  // from 99,500 a figure would round to "100k"; say 1.0 L instead
  if (abs >= 99500) return `${sign}₹${(abs / 1e5).toFixed(1)} L`
  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`
}

export function inrFull(value) {
  return '₹' + Math.round(value).toLocaleString('en-IN')
}

// Exact years and months, for the detail views.
export function years(y) {
  if (y === null) return 'never'
  const whole = Math.floor(y)
  const months = Math.round((y - whole) * 12)
  if (months === 12) return `${whole + 1} yr`
  if (months === 0) return `${whole} yr`
  if (whole === 0) return `${months} mo`
  return `${whole} yr ${months} mo`
}

// The number shown in headlines and on the map: rounded to the nearest half
// year, because the inputs are estimates and month-level precision would
// promise more than they can give. halfYears(6.42) -> '6½'
export function halfYears(y) {
  const h = Math.round(y * 2) / 2
  if (h < 0.5) return 'under ½'
  const whole = Math.floor(h)
  const half = h - whole ? '½' : ''
  return whole ? `${whole}${half}` : half
}

// halfYears with its unit: '6½ years', '1 year', 'under ½ a year'
export function aboutYears(y) {
  const n = halfYears(y)
  if (n === 'under ½') return 'under half a year'
  if (n === '1') return '1 year'
  if (n === '½') return 'half a year'
  return `${n} years`
}

// For tight spaces: full rupees under a lakh (₹99,800), then two decimals in
// lakhs (₹1,01,796 reads ₹1.02 L) — never "₹1.0 L" for a figure under a lakh
export function inrShort(value) {
  if (Math.abs(value) >= 1e7) return inr(value)
  if (Math.abs(value) >= 1e5) return `${value < 0 ? '-' : ''}₹${(Math.abs(value) / 1e5).toFixed(2)} L`
  return inrFull(value)
}
