import { useEffect, useRef, useState } from 'react'
import { halfYears, inr } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { Arrow, ConfBadge, Select } from './ui'
import { KIND_WORDS, otherKind } from './lib/kinds'

// the scroll position that shows card c: centred on a phone, left-aligned on
// a wider screen (matching the snap points)
function anchor(track, c) {
  const first = track.firstElementChild
  if (window.matchMedia?.('(min-width: 640px)').matches) return c.offsetLeft - (first?.offsetLeft ?? 0)
  return c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2
}

const yearsBig = (be) => (be === null ? `${LIMIT}+` : halfYears(be))

// One answer card per area, fastest first. Native scroll-snap does the
// swiping; the arrow buttons and the area picker do the same for a mouse or
// keyboard.
export default function Deck({ rows, kind, bhk, sqft, current, onCentre, onOpen, onMap, onQuote, mapOpen }) {
  const track = useRef(null)
  const cards = useRef({})
  const fromScroll = useRef(null) // the area the user scrolled to, so we don't scroll back at them
  const [index, setIndex] = useState(() => Math.max(0, rows.findIndex((r) => r.name === current)))
  const alt = otherKind(kind)

  // keep the card under the user's thumb in step with what the page knows
  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        let best = 0
        let bestDist = Infinity
        rows.forEach((r, i) => {
          const c = cards.current[r.name]
          if (!c) return
          const d = Math.abs(anchor(el, c) - el.scrollLeft)
          if (d < bestDist) { bestDist = d; best = i }
        })
        setIndex(best)
        if (rows[best] && rows[best].name !== current) {
          fromScroll.current = rows[best].name
          onCentre(rows[best].name)
        }
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [rows, current, onCentre])

  // when the area changes from outside (map, picker, link), bring its card in
  useEffect(() => {
    const c = cards.current[current]
    const el = track.current
    if (!c || !el) return
    setIndex(Math.max(0, rows.findIndex((r) => r.name === current)))
    if (fromScroll.current === current) { fromScroll.current = null; return }
    const target = anchor(el, c)
    if (Math.abs(el.scrollLeft - target) > 4) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      el.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [current, rows])

  const go = (step) => {
    const next = rows[Math.min(Math.max(index + step, 0), rows.length - 1)]
    if (next) onCentre(next.name)
  }

  return (
    <section aria-labelledby="deck-title" className="mt-6">
      <h2 id="deck-title" className="sr-only">Every area, fastest break-even first</h2>
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Areas, fastest first. Showing ${index + 1} of ${rows.length}.`}
        className="deck -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto scroll-smooth px-[7.5%] pb-3 pt-1 sm:mx-0 sm:scroll-px-0 sm:px-0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
        }}
      >
        {rows.map((r, i) => {
          const be = r[kind].breakEven
          const beAlt = r[alt].breakEven
          return (
            <article
              key={r.name}
              ref={(el) => { cards.current[r.name] = el }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${rows.length}: ${r.name}`}
              className={`flex w-[85%] max-w-[22rem] shrink-0 snap-center flex-col sm:snap-start rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.08),0_8px_24px_-12px_rgba(28,25,23,0.18)] transition sm:w-[20rem] ${
                r.name === current ? 'ring-2 ring-teal-700' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-stone-900">{r.name}</h3>
                <span className="text-xs text-stone-600 tabular-nums">#{i + 1} of {rows.length}</span>
              </div>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="text-5xl font-bold leading-none tracking-tight text-teal-800 tabular-nums">{yearsBig(be)}</span>
                <span className="text-lg font-semibold text-stone-900">{be !== null && halfYears(be) === '1' ? 'year' : 'years'}</span>
              </p>
              <p className="mt-2 text-sm leading-snug text-stone-700">
                {be === null ? `Buying doesn't pull ahead within ${LIMIT} years, ` : 'until buying pulls ahead, '}
                {KIND_WORDS[kind].if}.
              </p>
              <dl className="mt-4 divide-y divide-stone-100 border-y border-stone-100 text-sm">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-stone-600">{KIND_WORDS[alt].short}</dt>
                  <dd className="font-semibold tabular-nums">{beAlt === null ? `${LIMIT}+ years` : `${halfYears(beAlt)} years`}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-stone-600">Typical {bhk} price</dt>
                  <dd className="font-semibold tabular-nums">{inr(r.pricePerSqft * sqft)}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-stone-600">Rent for the same flat</dt>
                  <dd className="font-semibold tabular-nums">{inr(r.rentMonthly)}/mo</dd>
                </div>
              </dl>
              <div className="mt-3"><ConfBadge level={r.confidence} what="confidence in prices" /></div>
              <button
                type="button"
                onClick={() => onOpen(r.name)}
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-1 self-start rounded-full bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Open {r.name} <Arrow className="h-4 w-4" />
              </button>
            </article>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous area"
          className="grid h-11 w-11 place-items-center rounded-full border border-stone-300 bg-white text-stone-800 disabled:opacity-40">
          <Arrow dir="left" />
        </button>
        <p className="text-center text-sm text-stone-700 tabular-nums" aria-hidden="true">
          {index + 1} of {rows.length} · fastest first
        </p>
        <button type="button" onClick={() => go(1)} disabled={index === rows.length - 1} aria-label="Next area"
          className="grid h-11 w-11 place-items-center rounded-full border border-stone-300 bg-white text-stone-800 disabled:opacity-40">
          <Arrow />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto]">
        <Select value="" onChange={(v) => v && onOpen(v)} label="Jump to an area">
          <option value="">Jump to an area…</option>
          {[...rows].sort((a, b) => a.name.localeCompare(b.name)).map((r) => (
            <option key={r.name} value={r.name}>{r.name}</option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <button type="button" onClick={onMap} aria-expanded={mapOpen}
            className="min-h-11 rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-900 hover:bg-stone-50 lg:hidden">
            {mapOpen ? 'Hide map' : 'Map'}
          </button>
          <button type="button" onClick={onQuote}
            className="min-h-11 rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-900 hover:bg-stone-50">
            I have a quote
          </button>
        </div>
      </div>
    </section>
  )
}
