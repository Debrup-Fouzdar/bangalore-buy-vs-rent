import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { inr, aboutYears } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS } from './lib/calc'

// axis labels: ₹50 L, ₹1 Cr, ₹1.5 Cr — no trailing zeros
const axisInr = (v) => {
  const trim = (n) => String(Math.round(n * 100) / 100)
  if (Math.abs(v) >= 1e7) return `₹${trim(v / 1e7)} Cr`
  if (Math.abs(v) >= 1e5) return `₹${trim(v / 1e5)} L`
  return `₹${Math.round(v).toLocaleString('en-IN')}`
}

// Net worth over time for both sides, with the window control placed next to
// the sentence it changes.
export default function NetWorth({ result, breakEven, horizonYears, onHorizon }) {
  const buyAhead = result.verdict === 'buy'
  const caption = breakEven === null
    ? `Renting stays ahead for all ${BREAK_EVEN_LIMIT_YEARS} years we project.`
    : `Renting is ahead at first; buying overtakes it after ${aboutYears(breakEven)}.`
  return (
    <section aria-labelledby="networth-title" className="rounded-2xl bg-white p-5 shadow-sm">
      <h3 id="networth-title" className="text-base font-semibold text-stone-900">Net worth over time</h3>
      <p className="mt-1 text-sm text-stone-700">{caption}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-stone-800">
        <label htmlFor="horizon" className="font-medium">After</label>
        <input
          id="horizon"
          type="range"
          min={3}
          max={BREAK_EVEN_LIMIT_YEARS}
          step={1}
          value={horizonYears}
          onChange={(e) => onHorizon(Number(e.target.value))}
          className="h-11 w-40 accent-teal-700"
          aria-valuetext={`${horizonYears} years`}
        />
        <span className="tabular-nums">
          <strong>{horizonYears} years</strong>, {buyAhead ? 'buying' : 'renting'} is ahead by{' '}
          <strong>{inr(result.margin)}</strong>.
        </span>
      </div>

      <figure className="mt-4">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={result.series} margin={{ left: 4, right: 12, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis dataKey="year" tickFormatter={(y) => `${y}y`} stroke="#57534e" fontSize={12} />
            <YAxis tickFormatter={axisInr} stroke="#57534e" fontSize={12} width={64} />
            <Tooltip formatter={(v) => inr(v)} labelFormatter={(y) => `Year ${y}`} />
            <Legend />
            {breakEven !== null && breakEven > 0 && breakEven <= horizonYears && (
              <ReferenceLine x={Math.round(breakEven)} stroke="#57534e" strokeDasharray="4 4" />
            )}
            <Line type="monotone" dataKey="buyNetWorth" name="Buy" stroke="#0f766e" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="rentNetWorth" name="Rent" stroke="#4338ca" strokeWidth={2.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
        <figcaption className="sr-only">
          Net worth chart over {horizonYears} years. {caption} After {horizonYears} years, {buyAhead ? 'buying' : 'renting'} is ahead by {inr(result.margin)}.
        </figcaption>
      </figure>
      {breakEven !== null && breakEven > horizonYears && (
        <p className="mt-2 text-sm text-stone-700">
          Buying overtakes at about year {Math.round(breakEven)}, beyond the window shown. Move the slider right to see it.
        </p>
      )}
    </section>
  )
}
