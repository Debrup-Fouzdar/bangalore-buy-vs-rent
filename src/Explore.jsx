import { halfYears, inr } from './lib/format'
import { BREAK_EVEN_LIMIT_YEARS as LIMIT } from './lib/calc'
import { DATA_ASOF, CITY_APPRECIATION } from './data/areas'
import { HPI_SOURCE_URL, hpiStatus } from './data/hpi'
import { MARKET } from './markets/india'
import { Disclosure, SourceLink } from './ui'

const cell = (be) => (be === null ? `${LIMIT}+` : halfYears(be))

// The full picture, folded away at the end of the page.
export default function Explore({ rows, kind, onPick, open, setOpen }) {
  const toggle = (key) => setOpen(open === key ? null : key)
  const hpi = hpiStatus()
  const sorted = [...rows].sort((a, b) => (a[kind].breakEven ?? 99) - (b[kind].breakEven ?? 99) || (a.fd.breakEven ?? 99) - (b.fd.breakEven ?? 99))
  return (
    <section aria-labelledby="explore-title" className="mt-12">
      <h2 id="explore-title" className="mb-2 text-lg font-semibold text-stone-900">All the details</h2>

      <div className="rounded-2xl bg-white px-5 shadow-sm [&>div:first-child]:border-t-0">
      <Disclosure id="all-areas" title="All areas as a table" summary="Every area, with each money choice side by side" open={open === 'table'} onToggle={() => toggle('table')}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="pb-2 text-left text-sm text-stone-700">
              Years until buying breaks even with renting, for a typical flat. House prices grow at the official rate, so these lean cautious on buying.
            </caption>
            <thead>
              <tr className="border-b border-stone-300 text-stone-700">
                <th scope="col" className="py-2 pr-3 font-semibold">Area</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Spend it</th>
                <th scope="col" className="py-2 pr-3 font-semibold">In an FD</th>
                <th scope="col" className="py-2 font-semibold">Mutual funds</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.name} className="border-b border-stone-200">
                  <th scope="row" className="py-1 pr-3 font-normal">
                    <button type="button" onClick={() => onPick(r.name)} className="min-h-11 text-left font-semibold text-teal-800 underline decoration-dotted underline-offset-2">
                      {r.name}
                    </button>
                    <span className="block text-xs text-stone-600">{inr(r.pricePerSqft)}/sqft · rent {inr(r.rentMonthly)}</span>
                  </th>
                  <td className="py-1 pr-3 tabular-nums">{cell(r.spend.breakEven)}</td>
                  <td className="py-1 pr-3 tabular-nums">{cell(r.fd.breakEven)}</td>
                  <td className="py-1 tabular-nums">
                    {cell(r.equity.breakEven)}
                    {r.equity.breakEven === null && r.equityThreshold !== null && (
                      <span className="block text-xs text-stone-600">unless funds earn under {r.equityThreshold}%</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Disclosure>

      <Disclosure title="How we got these numbers" open={open === 'method'} onToggle={() => toggle('method')}>
        <div className="max-w-prose space-y-3 text-sm leading-relaxed text-stone-700">
          <p><strong className="text-stone-900">The maths is exact.</strong> EMI, amortisation, stamp duty (5% plus cess) and registration (2%, doubled from 1% in August 2025) are Karnataka government rates and standard loan formulas.</p>
          <p><strong className="text-stone-900">Prices</strong> come from listing sites and public market reports, which run 10–30% above registered sale values. The typical price leans toward a realistic deal but still carries that bias. Use the discount setting to model what you expect to pay.</p>
          <p>
            <strong className="text-stone-900">House-price growth is a range, not a number.</strong> The low end is official: the RBI House Price Index, built from registered sale values, puts Bangalore at {CITY_APPRECIATION.officialPct}% a year over the last {CITY_APPRECIATION.years} years (to {CITY_APPRECIATION.asOf}).{' '}
            <SourceLink href={HPI_SOURCE_URL}>RBI release</SourceLink>{' '}
            The high end comes from about 10 years of asking-price trends, trimmed for the shift toward pricier new launches; that averages {CITY_APPRECIATION.listingPct}% across our areas. The calculator starts at the official end.
          </p>
          <p><strong className="text-stone-900">Only the city average is official.</strong> RBI publishes nothing below city level, so how one area differs from another rests on listing trends. The confidence labels say how much to trust each area, and every answer shows the growth rate where it would flip, so you don't have to trust our estimate at all.</p>
          <p><strong className="text-stone-900">The past is not a forecast.</strong> In the official series Bangalore grew faster before 2020 than after it. A 10-year average smooths that out; it doesn't predict the next ten.</p>
          <p><strong className="text-stone-900">Rents</strong> are for the same kind of flat the price describes, a recently built apartment in a gated complex, so both sides compare the same home.</p>
          <p><strong className="text-stone-900">Tax is applied to both sides.</strong> Under the old regime the buyer gets the home-loan interest deduction and the renter gets the HRA exemption; under the new regime neither does. FD interest is taxed at your slab every year. Net worth is compared after cashing out: the home-sale gain and equity-fund gains are each taxed at {MARKET.tax.propertyGainsTaxPct}%.</p>
          <p><strong className="text-stone-900">Where the spare money goes.</strong> Renting usually costs less each month than owning; that gap is “the difference”. The page starts with the difference in a fixed deposit: the same money on both sides, with the renter investing it. Mutual funds (equity) earn more, and there renting stays ahead. “Spend it” shows what happens if the renter spends the difference instead; buying then breaks even fast, but only because the renter's extra spending counts as worth nothing.</p>
        </div>
      </Disclosure>

      <Disclosure title="What this leaves out" open={open === 'leftout'} onToggle={() => toggle('leftout')}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-700">
          <li><strong className="text-stone-900">A bad year to sell.</strong> Growth and returns are smooth averages, with no crashes or booms. A downturn the year you need to sell isn't modelled.</li>
          <li><strong className="text-stone-900">Selling isn't instant or free.</strong> We assume you can sell at market value any time; property can take months, and the 2% selling cost is on the light side.</li>
          <li><strong className="text-stone-900">The interest rate never moves.</strong> Real home loans float, and a rate rise would raise your EMI.</li>
          <li><strong className="text-stone-900">Cess, surcharge and tax harvesting.</strong> Tax rates are the headline ones; the 4% cess, any surcharge and yearly equity harvesting are left out.</li>
          <li><strong className="text-stone-900">Anything beyond 25 years.</strong> A projection further out rests on assumptions nobody can stand behind.</li>
          <li><strong className="text-stone-900">Your salary never moves.</strong> The HRA estimate holds basic pay flat.</li>
          <li><strong className="text-stone-900">The non-financial stuff.</strong> Security, the freedom to move, not dealing with a landlord: none of it shows in a net-worth number.</li>
          <li><strong className="text-stone-900">Renting it out.</strong> This compares buying to live in against renting to live in, not buying to let.</li>
          <li>Each of these is a known gap, owned on purpose, and we're adding them one by one.</li>
        </ul>
      </Disclosure>

      <Disclosure title="About the map" open={open === 'map'} onToggle={() => toggle('map')}>
        <p className="max-w-prose text-sm leading-relaxed text-stone-700">
          Shaded patches are the wards we count as each area. These areas have no official borders, so the grouping is our own. Unshaded parts of the city have no estimate yet, and circles mark areas outside the city boundary. Ward boundaries come from the DataMeet community (CC BY 4.0) and the street map from OpenStreetMap contributors.
        </p>
      </Disclosure>

      <Disclosure title="Data and disclaimer" summary={`Area estimates ${DATA_ASOF} · RBI index ${hpi.latest.replace('.', ' ')}`} open={open === 'data'} onToggle={() => toggle('data')}>
        <div className="max-w-prose space-y-3 text-sm leading-relaxed text-stone-700">
          <p>Area prices and rents: {DATA_ASOF}. RBI House Price Index: {hpi.latest.replace('.', ' ')}.{hpi.stale && ' Newer official data is out; an update is pending.'}</p>
          <p><strong className="text-stone-900">These are estimates, not quotes.</strong> Prices and rents come from listing sites, which usually run higher than flats actually sell or rent for, so we adjust them down. House-price growth is the least certain figure. Treat every number as a ballpark.</p>
          <p><strong className="text-stone-900">Don't make a purchase decision on this tool alone.</strong> Get real numbers for your own flat, area and loan first.</p>
        </div>
      </Disclosure>
      </div>
    </section>
  )
}
