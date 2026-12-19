import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures'
import { halfYears, inr, inrFull } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { Arrow } from './ui'
import { KINDS, rowWords } from './lib/kinds'

// does the answer survive slower price growth? One line per card.
function flipLine(t, assumed, horizon) {
  if (t === undefined) return null
  if (t === null) return `Renting is still ahead at ${horizon} years, even if prices rise fast.`
  if (t <= 0) return `Buying is ahead at ${horizon} years even if prices don't rise.`
  if (assumed >= t) return `Buying stays ahead at ${horizon} years if house prices rise at least ${t.toFixed(1)}% a year.`
  return `Close call: buying is ahead at ${horizon} years only if house prices rise over ${t.toFixed(1)}% a year.`
}

const years = (be) => (be === null ? `${LIMIT}+ years` : halfYears(be) === '1' ? '1 year' : `${halfYears(be)} years`)
const roundK = (v) => Math.round(v / 1000) * 1000

// Embla: one card per swipe (no skipping on a hard fling). On a phone one card
// is centred with its neighbours peeking. From 640px two whole cards show,
// left-aligned; keepSnaps stops the row at its end without merging the last
// cards' snap points, so snap index = card index everywhere.
// The wheel plugin lets a trackpad or mouse wheel swipe the deck.
const OPTIONS = {
  align: 'center',
  containScroll: false,
  skipSnaps: false,
  breakpoints: {
    '(min-width: 640px)': { align: 'start', containScroll: 'keepSnaps' },
    '(prefers-reduced-motion: reduce)': { duration: 0 },
  },
}

// One answer card per area, fastest first. Swipe on touch; the arrow buttons,
// arrow keys and the area picker do the same for a mouse or keyboard.
export default function Deck({ rows, kind, bhk, sqft, current, onCentre, onOpen, onMap, onQuote, mapOpen, flipAt, horizonYears, highlight }) {
  const at = (name) => Math.max(0, rows.findIndex((r) => r.name === name))
  const [startIndex] = useState(() => at(current))
  const [viewport, embla] = useEmblaCarousel({ ...OPTIONS, startIndex }, [WheelGesturesPlugin({ forceWheelAxis: 'x' })])
  const order = rows.map((r) => r.name).join('|')
  const [index, setIndex] = useState(startIndex) // the card on show, set only from Embla's events
  const latest = useRef({ rows, current, onCentre })
  useLayoutEffect(() => { latest.current = { rows, current, onCentre } })

  // a swipe, an arrow or a key landed on a card: tell the page which area it is
  useEffect(() => {
    if (!embla) return
    const onSelect = () => {
      const i = embla.selectedScrollSnap()
      setIndex(i)
      const { rows: list, current: cur, onCentre: centre } = latest.current
      if (list[i] && list[i].name !== cur) centre(list[i].name)
    }
    const onInit = () => setIndex(embla.selectedScrollSnap())
    embla.on('select', onSelect)
    embla.on('reInit', onInit)
    return () => { embla.off('select', onSelect); embla.off('reInit', onInit) }
  }, [embla])

  // Embla snaps a short flick back to the card it started on. A deliberate
  // short flick (over 30px) should still turn one card in its direction.
  useEffect(() => {
    if (!embla) return
    const root = embla.rootNode()
    // A vertical page scroll that starts on a card ends in pointercancel (the
    // browser takes over the touch): never page the deck for that.
    let x0 = null
    let y0 = 0
    let from = 0
    const down = (e) => { x0 = e.clientX; y0 = e.clientY; from = embla.selectedScrollSnap() }
    const cancel = () => { x0 = null }
    const up = (e) => {
      if (x0 === null) return
      const dx = e.clientX - x0
      const dy = e.clientY - y0
      x0 = null
      if (Math.abs(dx) < 30 || Math.abs(dx) <= Math.abs(dy)) return
      setTimeout(() => {
        if (embla.selectedScrollSnap() !== from) return
        if (dx < 0) embla.scrollNext()
        else embla.scrollPrev()
      }, 0)
    }
    root.addEventListener('pointerdown', down)
    root.addEventListener('pointerup', up)
    root.addEventListener('pointercancel', cancel)
    return () => {
      root.removeEventListener('pointerdown', down)
      root.removeEventListener('pointerup', up)
      root.removeEventListener('pointercancel', cancel)
    }
  }, [embla])

  // the area changed from outside (map, picker, link), or the cards were
  // re-sorted (flat size, money choice): bring its card in. Re-measure first
  // when the order changed, since the cards moved under Embla.
  const lastOrder = useRef(order)
  useEffect(() => {
    if (!embla) return
    const resorted = lastOrder.current !== order
    lastOrder.current = order
    if (resorted) embla.reInit()
    const i = at(current)
    if (embla.selectedScrollSnap() !== i) embla.scrollTo(i, resorted)
  }, [embla, current, order]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((step) => {
    if (!embla) return
    if (step > 0) embla.scrollNext()
    else embla.scrollPrev()
  }, [embla])

  return (
    <section aria-labelledby="deck-title" className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="deck-title" className="text-base font-semibold text-stone-900">
          Every area, fastest first
          <span className="ml-2 font-normal text-stone-700 tabular-nums" aria-hidden="true">{index + 1} of {rows.length}</span>
        </h2>
        <p className="sr-only" aria-live="polite">{rows[index] ? `${index + 1} of ${rows.length}: ${rows[index].name}` : ''}</p>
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
        ref={viewport}
        role="region"
        aria-roledescription="carousel"
        aria-label="Areas, fastest first"
        tabIndex={0}
        className="-mx-4 mt-3 overflow-hidden pb-4 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:mx-0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
        }}
      >
        <div className="flex touch-pan-y gap-3 sm:px-0.5" style={{ touchAction: 'pan-y pinch-zoom' }}>
          {rows.map((r, i) => {
            const gap = roundK(r.gapMonthly)
            return (
              <article
                key={r.name}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${rows.length}: ${r.name}`}
                className={`flex w-[85%] min-w-0 max-w-[22rem] shrink-0 grow-0 flex-col rounded-2xl border-2 bg-white p-[1.125rem] shadow-[0_1px_3px_rgba(28,25,23,0.08),0_6px_12px_-8px_rgba(28,25,23,0.18)] transition-colors sm:w-[calc((100%-0.75rem)/2)] sm:max-w-none ${
                  r.name === highlight ? 'border-teal-700' : 'border-transparent'
                }`}
              >
                <h3 className="text-lg font-semibold text-stone-900">{r.name} <span className="whitespace-nowrap font-normal text-stone-600">· {bhk}</span></h3>
                <p className="mt-2 text-[0.9375rem] leading-snug text-stone-800">
                  {gap > 0
                    ? <>Renting saves you <strong className="font-semibold text-stone-900 tabular-nums">{inrFull(gap)} a month.</strong> </>
                    : gap < 0
                    ? <>Owning costs <strong className="font-semibold text-stone-900 tabular-nums">{inrFull(-gap)} a month</strong> less than rent. </>
                    : null}
                  Buying breaks even in:
                </p>
                <ul className="mt-3 grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-2">
                  {KINDS.map((k) => {
                    const be = r[k].breakEven
                    const on = k === kind
                    return (
                      <li key={k} className="contents">
                        <span className={`whitespace-nowrap leading-none tracking-tight tabular-nums ${on ? 'text-2xl font-bold text-teal-800' : 'text-xl font-semibold text-stone-600'}`}>
                          {years(be).replace(/ years?$/, '')}<span className="ml-1 text-sm font-semibold tracking-normal">{be !== null && halfYears(be) === '1' ? 'year' : 'years'}</span>
                        </span>
                        <span className={`text-sm leading-snug ${on ? 'font-semibold text-teal-900' : 'text-stone-600'}`}>{rowWords(k, be === null)}</span>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-4 border-t border-stone-100 pt-3 text-sm text-stone-700 tabular-nums">
                  {inr(r.pricePerSqft * sqft)} · EMI {inrFull(r.emi)}/mo
                </p>
                <p className="mt-1 text-sm text-stone-700">{flipLine(flipAt?.[r.name], r.appreciationPct, horizonYears)}</p>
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
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto]">
        <AreaFinder names={rows.map((r) => r.name)} onOpen={onOpen} />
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

// Find an area: a text box with the browser's own suggestion list (a
// datalist), so it works as a dropdown and as type-to-search, with no extra
// code to make accessible. Picking or typing an exact name opens it; Enter
// opens the first area whose name contains what was typed.
function AreaFinder({ names, onOpen }) {
  const sorted = [...names].sort((a, b) => a.localeCompare(b))
  const open = (el, name) => { onOpen(name); el.value = ''; el.blur() }
  return (
    <div className="relative">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3 3" strokeLinecap="round" /></svg>
      <input
        type="search"
        list="area-names"
        aria-label="Find an area"
        placeholder="Find an area…"
        autoComplete="off"
        className="min-h-11 w-full rounded-full border border-stone-300 bg-white pl-10 pr-4 text-base text-stone-900 placeholder:text-stone-500 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/30"
        onChange={(e) => {
          const hit = sorted.find((n) => n.toLowerCase() === e.target.value.trim().toLowerCase())
          if (hit) open(e.target, hit)
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          const q = e.currentTarget.value.trim().toLowerCase()
          const hit = q && sorted.find((n) => n.toLowerCase().includes(q))
          if (hit) { e.preventDefault(); open(e.currentTarget, hit) }
        }}
      />
      <datalist id="area-names">
        {sorted.map((n) => <option key={n} value={n} />)}
      </datalist>
    </div>
  )
}
