import { AREAS } from './data/areas'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { aboutYears, inr } from './lib/format'
import { KIND_WORDS } from './lib/kinds'
import { Arrow } from './ui'

const AT = Object.fromEntries(AREAS.map((a) => [a.name, a.at]))

// straight-line distance in km between two [lat, lon] points
function km([a, b], [c, d]) {
  const r = Math.PI / 180
  const x = (d - b) * r * Math.cos(((a + c) / 2) * r)
  const y = (c - a) * r
  return 6371 * Math.hypot(x, y)
}

// For someone who has decided to buy: this area next to its three nearest,
// fastest break-even first. One number per area, the same one the cards use.
export default function Nearby({ rows, areaName, kind, sqft, onPick }) {
  const here = AT[areaName]
  if (!here) return null
  const nearest = rows
    .filter((r) => r.name !== areaName && AT[r.name])
    .sort((a, b) => km(here, AT[a.name]) - km(here, AT[b.name]))
    .slice(0, 3)
  const list = [rows.find((r) => r.name === areaName), ...nearest]
    .filter(Boolean)
    .sort((a, b) => (a[kind].breakEven ?? Infinity) - (b[kind].breakEven ?? Infinity))

  return (
    <section aria-labelledby="nearby-title" className="rounded-2xl bg-white px-5 pb-4 pt-5 shadow-sm">
      <h2 id="nearby-title" className="text-base font-semibold text-stone-900">Decided to buy? See how nearby areas compare.</h2>
      <p className="mt-1 text-sm text-stone-700">Years until buying breaks even for a typical flat, {KIND_WORDS[kind].if}.</p>
      <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-200">
        {list.map((r) => {
          const mine = r.name === areaName
          const be = r[kind].breakEven
          return (
            <li key={r.name}>
              <button
                type="button"
                onClick={() => !mine && onPick(r.name)}
                aria-current={mine ? 'true' : undefined}
                className={`grid min-h-14 w-full grid-cols-[1fr_auto_auto] items-center gap-x-4 py-2 text-left ${mine ? 'cursor-default' : 'hover:bg-stone-50'}`}
              >
                <span className="min-w-0">
                  <span className={`block truncate ${mine ? 'font-semibold text-stone-900' : 'text-stone-900'}`}>{r.name}</span>
                  <span className="block text-xs text-stone-600">
                    {mine ? 'This area · ' : ''}prices rise {r.appreciationPct}–{r.appreciationListingPct}% a year
                  </span>
                </span>
                <span className="text-sm text-stone-700 tabular-nums">{inr(r.pricePerSqft * sqft)}</span>
                <span className={`flex w-28 items-center justify-end gap-1 text-right tabular-nums ${mine ? 'font-bold text-teal-800' : 'font-semibold text-stone-900'}`}>
                  {be === null ? `${LIMIT}+ years` : aboutYears(be)}
                  <Arrow className={`h-3.5 w-3.5 text-stone-500 ${mine ? 'invisible' : ''}`} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-xs text-stone-600">Price growth by area is our least certain number, so treat small gaps as a tie. Schools, commute and the flat itself aren't counted.</p>
    </section>
  )
}
