import { lazy, Suspense, useEffect, useState } from 'react'
import { halfYears } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { KIND_WORDS } from './lib/kinds'

// the map and its library load only when the map is shown
const AreaMap = lazy(() => import('./AreaMap'))

// One hue, darker = buying breaks even sooner. Every area also prints its
// number, so colour is never the only signal.
const STEPS = [
  { upTo: 3, label: 'under 3', hex: '#134e4a' },
  { upTo: 5, label: '3–5', hex: '#0f766e' },
  { upTo: 7, label: '5–7', hex: '#14b8a6' },
  { upTo: 9, label: '7–9', hex: '#5eead4' },
  { upTo: 12, label: '9–12', hex: '#99f6e4' },
  { upTo: Infinity, label: '12+', hex: '#f0fdfa' },
]
const NEVER = { label: `not within ${LIMIT}`, hex: '#a8a29e' }
const stepFor = (be) => (be === null ? NEVER : STEPS.find((s) => be < s.upTo))
const label = (be) => (be === null ? `${LIMIT}+` : halfYears(be))

// The city map: each area shaded by years until buying breaks even, for the
// money choice the visitor has picked. Tapping an area opens it.
export default function MapPanel({ rows, kind, selected, onPick }) {
  const [mapData, setMapData] = useState(null)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}map.json`).then((r) => r.json()).then(setMapData).catch(() => setMapData(false))
  }, [])
  const byName = Object.fromEntries(rows.map((r) => [r.name, r]))
  const offView = mapData ? rows.filter((r) => mapData.areas[r.name]?.centre[0] > 13.16) : []

  return (
    <section aria-labelledby="map-title" className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 id="map-title" className="text-base font-semibold text-stone-900">Years until buying breaks even, by area</h2>
      <p className="mt-1 text-sm text-stone-700">{KIND_WORDS[kind].if[0].toUpperCase() + KIND_WORDS[kind].if.slice(1)}. Tap an area to open it.</p>
      <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-700" aria-label="Key, in years">
        <li className="font-medium">Years:</li>
        {[...STEPS, NEVER].map((s) => (
          <li key={s.label} className="inline-flex items-center gap-1 whitespace-nowrap">
            <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm ring-1 ring-inset ring-stone-900/10" style={{ background: s.hex }} />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        {mapData === false ? (
          <p className="rounded-xl bg-stone-100 p-4 text-sm text-stone-700">
            The map couldn't load. The table of all areas, near the bottom of the page, has the same numbers.
          </p>
        ) : (
          <Suspense fallback={<div className="area-map rounded-xl bg-stone-100" />}>
            <AreaMap
              data={mapData}
              selected={selected}
              colourFor={(name) => stepFor(byName[name][kind].breakEven).hex}
              labelFor={(name) => label(byName[name][kind].breakEven)}
              tipFor={(name) => {
                const be = byName[name][kind].breakEven
                return `${name}: ${be === null ? `not within ${LIMIT} years` : `${halfYears(be)} years`}`
              }}
              onPick={onPick}
            />
          </Suspense>
        )}
      </div>
      {offView.map((r) => (
        <p key={r.name} className="mt-2 text-xs text-stone-700">
          {r.name} is north of this view ({label(r[kind].breakEven)} years).{' '}
          <button type="button" onClick={() => onPick(r.name)} className="font-medium text-teal-800 underline decoration-dotted underline-offset-2">
            Open {r.name}
          </button>
        </p>
      ))}
    </section>
  )
}
