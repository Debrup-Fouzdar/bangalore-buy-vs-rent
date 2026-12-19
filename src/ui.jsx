import { createContext, useContext, useId, useState } from 'react'

// Shared form pieces. Every field's label points at its own input (htmlFor),
// never wraps buttons, so tapping a label can't press a button inside it.

const FieldContext = createContext({ id: undefined, hintId: undefined })

export function Field({ label, hint, note, dirty, onReset, resetLabel = 'Back to our estimate', children, as = 'div' }) {
  const id = useId()
  const hintId = `${id}-hint`
  const noteId = `${id}-note`
  const describedBy = [hint && hintId, note && noteId].filter(Boolean).join(' ') || undefined
  const Group = as
  const isGroup = as === 'fieldset'
  return (
    <FieldContext.Provider value={{ id, hintId: describedBy }}>
      <Group className="block min-w-0" {...(isGroup ? { 'aria-describedby': describedBy } : {})}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          {isGroup ? (
            <legend className="float-left text-sm font-medium text-stone-800">{label}</legend>
          ) : (
            <label htmlFor={id} className="text-sm font-medium text-stone-800">{label}</label>
          )}
          <span className="flex flex-wrap items-baseline gap-2">
            {hint && <span id={hintId} className="text-xs text-stone-600">{hint}</span>}
            {dirty && onReset && (
              <button type="button" onClick={onReset} className="min-h-8 text-xs font-medium text-teal-800 underline decoration-dotted underline-offset-2">
                {resetLabel}
              </button>
            )}
          </span>
        </div>
        <div className="clear-both mt-1.5">{children}</div>
        {note && <p id={noteId} className="mt-1.5 text-xs leading-relaxed text-stone-600">{note}</p>}
      </Group>
    </FieldContext.Provider>
  )
}

const inputClass = `w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 tabular-nums
  focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/30`

// A number box. Holds the raw text while typing so clearing it doesn't snap to
// 0; out-of-range values are clamped when you leave the box, with a note.
export function Num({ value, onChange, step = 1, min = 0, max = 1e12, suffix, label, inputRef }) {
  const ctx = useContext(FieldContext)
  const [text, setText] = useState(String(value))
  const [shown, setShown] = useState(value)
  const [note, setNote] = useState(null)
  if (value !== shown) {
    setShown(value)
    setText(String(value))
  }
  const clamp = (n) => Math.min(Math.max(n, min), max)
  return (
    <div>
      <div className="relative">
        <input
          ref={inputRef}
          id={label ? undefined : ctx.id}
          aria-label={label}
          aria-describedby={ctx.hintId}
          type="number"
          inputMode="decimal"
          value={text}
          step={step}
          min={min}
          max={max}
          onChange={(e) => {
            setText(e.target.value)
            setNote(null)
            const n = Number(e.target.value)
            if (e.target.value !== '' && Number.isFinite(n)) onChange(clamp(n))
          }}
          onBlur={() => {
            const n = Number(text)
            if (text === '' || !Number.isFinite(n)) {
              setText(String(value))
              setNote('Kept the last number: the box was empty.')
            } else if (n !== clamp(n)) {
              setText(String(clamp(n)))
              setNote(n < min ? `Can't go below ${min}; set to ${min}.` : `Can't go above ${max}; set to ${max}.`)
            }
          }}
          className={`${inputClass} ${suffix ? 'pr-16' : ''}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-600">
            {suffix}
          </span>
        )}
      </div>
      {note && <p role="status" className="mt-1 text-xs text-stone-600">{note}</p>}
    </div>
  )
}

export function Select({ value, onChange, children, label }) {
  const ctx = useContext(FieldContext)
  return (
    <select
      id={label ? undefined : ctx.id}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    >
      {children}
    </select>
  )
}

// A row of mutually exclusive choices, read out as a radio group.
// options: [{ value, label }]
export function Segmented({ value, onChange, options, label, size = 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-stone-200/70 p-1">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`min-h-11 flex-1 whitespace-nowrap rounded-lg px-2.5 text-sm transition ${size === 'sm' ? 'py-1.5' : 'py-2'} ${
              on ? 'bg-white font-semibold text-stone-900 shadow-sm' : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

// A collapsed section: a plain row that opens to show its contents.
export function Disclosure({ title, summary, open, onToggle, children, id, headingLevel = 3 }) {
  const autoId = useId()
  const panelId = id || `${autoId}-panel`
  const H = `h${headingLevel}`
  return (
    <div className="border-t border-stone-200">
      <H className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left"
        >
          <span>
            <span className="block text-base font-semibold text-stone-900">{title}</span>
            {summary && <span className="block text-sm font-normal text-stone-600">{summary}</span>}
          </span>
          <Chevron open={open} />
        </button>
      </H>
      <div id={panelId} hidden={!open} className="pb-5">
        {open && children}
      </div>
    </div>
  )
}

export function Chevron({ open, className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${open ? 'rotate-180' : ''} ${className}`}>
      <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Arrow({ dir = 'right', className = '' }) {
  const d = dir === 'right' ? 'M7.5 4.5l5.5 5.5-5.5 5.5' : 'M12.5 4.5L7 10l5.5 5.5'
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 ${className}`}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ConfBadge({ level, what = 'confidence' }) {
  const tone =
    level === 'high' || level === 'med-high'
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
      : level === 'low'
      ? 'bg-rose-50 text-rose-800 ring-rose-200'
      : 'bg-amber-50 text-amber-900 ring-amber-200'
  const words = { high: 'High', 'med-high': 'Fairly high', med: 'Medium', low: 'Low' }[level] || level
  return (
    <span className={`rounded px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tone}`}>
      {words} {what}
    </span>
  )
}

export function SourceLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="whitespace-nowrap font-medium text-teal-800 underline decoration-dotted underline-offset-2"
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

// A small "what does this mean?" note that opens in place.
export function Gloss({ term, children }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="font-medium text-teal-800 underline decoration-dotted underline-offset-2"
      >
        {term}
      </button>
      <span id={id} hidden={!open} className="mt-1 block rounded-lg bg-stone-100 px-3 py-2 text-xs leading-relaxed text-stone-700">
        {children}
      </span>
    </span>
  )
}
