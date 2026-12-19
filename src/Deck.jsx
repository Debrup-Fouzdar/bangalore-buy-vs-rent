import { useEffect, useRef, useState } from 'react'
import { halfYears, inr, inrFull } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { Arrow, Select } from './ui'
import { KIND_WORDS, otherKind } from './lib/kinds'

// the scroll position that shows card c: centred on a phone, left-aligned on
// a wider screen (matching the snap points)
function anchor(track, c) {
  const first = track.firstElementChild
  if (window.matchMedia?.('(min-width: 640px)').matches) return c.offsetLeft - (first?.offsetLeft ?? 0)
  return c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2
}

// does the answer survive slower price growth? One line per card.
function flipLine(t, assumed, horizon) {
  if (t === undefined) return null
  if (t === null) return `Over ${horizon} years, renting stays ahead even with fast price growth.`
  if (t <= 0) return `Over ${horizon} years, holds even if prices don't grow at all.`
  if (assumed >= t) return `Over ${horizon} years, holds unless prices grow under ${t.toFixed(1)}% a year.`
  return `Close call: over ${horizon} years, buying needs prices to grow over ${t.toFixed(1)}% a year.`
}

// scroll the deck ourselves; `moving` stays set (so our own scroll events are
// ignored) until the deck has actually landed on the target
function glide(moving, el, target, smooth) {
  moving.current = true
  el.scrollTo({ left: target, behavior: smooth ? 'smooth' : 'instant' })
  const started = Date.now()
  const check = () => {
    if (Math.abs(el.scrollLeft - target) <= 2 || Date.now() - started > 1500) moving.current = false
    else requestAnimationFrame(check)
  }
  requestAnimationFrame(check)
}

const yearsBig = (be) => (be === null ? `${LIMIT}+` : halfYears(be))

// One answer card per area, fastest first. Native scroll-snap does the
// swiping; the arrow buttons and the area picker do the same for a mouse or
// keyboard.
export default function Deck({ rows, kind, bhk, sqft, current, onCentre, onOpen, onMap, onQuote, mapOpen, flipAt, horizonYears, highlight }) {
  const track = useRef(null)
  const cards = useRef({})
  const fromScroll = useRef(null) // the area the user scrolled to, so we don't scroll back at them
  const moving = useRef(false) // true while we scroll the deck ourselves
  const placed = useRef(false) // the first placement (page load, shared link) jumps, never animates
  const [index, setIndex] = useState(() => Math.max(0, rows.findIndex((r) => r.name === current)))
  const alt = otherKind(kind)

  // keep the card under the user's thumb in step with what the page knows
  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    const onScroll = () => {
      if (moving.current) return // a scroll we started; it passes other cards on the way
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
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const smooth = placed.current && !reduce
    placed.current = true
    if (Math.abs(el.scrollLeft - target) > 4) glide(moving, el, target, smooth)
  }, [current, rows])

  // a resize moves the snap points; put the current card back in place
  useEffect(() => {
    const el = track.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const c = cards.current[current]
      if (!c) return
      glide(moving, el, anchor(el, c), false)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [current])

  const go = (step) => {
    const next = rows[Math.min(Math.max(index + step, 0), rows.length - 1)]
    if (next) onCentre(next.name)
  }

  return (
    <section aria-labelledby="deck-title" className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="deck-title" className="text-base font-semibold text-stone-900">
          Every area, fastest first
          <span className="ml-2 font-normal text-stone-700 tabular-nums" aria-hidden="true">{index + 1} of {rows.length}</span>
        </h2>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous area"
            className="grid h-11 w-11 place-items-center rounded-full border border-stone-300 bg-white text-stone-800 transition hover:bg-stone-50 disabled:opacity-40">
            <Arrow dir="left" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={index === rows.length - 1} aria-label="Next area"
            className="grid h-11 w-11 place-items-center rounded-full border border-teal-700 bg-teal-700 text-white transition hover:bg-teal-800 disabled:opacity-40">
            <Arrow />
          </button>
        </div>
      </div>
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Areas, fastest first. Showing ${index + 1} of ${rows.length}.`}
        className={`deck -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[7.5%] pb-3 pt-1 sm:mx-0 sm:px-0.5 ${index < rows.length - 1 ? 'deck-more' : ''}`}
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
              className={`flex w-[85%] max-w-[22rem] shrink-0 snap-center flex-col rounded-2xl border-2 bg-white p-[1.125rem] sm:snap-start shadow-[0_1px_3px_rgba(28,25,23,0.08),0_8px_24px_-12px_rgba(28,25,23,0.18)] transition sm:w-[calc((100%-1.5rem)/2.25)] sm:max-w-none ${
                r.name === highlight ? 'border-teal-700' : 'border-transparent'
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
                  <dt className="text-stone-600">EMI</dt>
                  <dd className="font-semibold tabular-nums">{inrFull(r.emi)}/mo</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-stone-700">{flipLine(flipAt?.[r.name], r.appreciationPct, horizonYears)}</p>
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
