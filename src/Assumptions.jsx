import { inr } from './lib/format'
import { MARKET } from './markets/india'
import { Field, Num, Segmented, Gloss } from './ui'

// Level 3 settings for an open area: costs and taxes, the loan, and how the
// spare money is taxed. Everything here starts at a researched default.

export function CostsFields({ adv, setAdv, price, sqft, rentMonthly, securityDeposit, setSecurityDeposit, setSlab }) {
  return (
    <div className="space-y-5">
      <Field
        label="Discount off the asking price"
        note="The price above is an asking price. Registered sale values in Bangalore run roughly 10–40% lower, though part of that gap is older flats, not bargaining. Leave 0 to use the asking price."
      >
        <Num value={adv.priceDiscountPct} step={5} max={90} onChange={(v) => setAdv({ ...adv, priceDiscountPct: v })} suffix="%" />
      </Field>

      <Field
        as="fieldset"
        label="Security deposit"
        hint="set either; they stay linked"
        note="Refundable, but it sits idle earning nothing while you rent, so the lost returns are a real cost."
      >
        <div className="flex gap-2">
          <div className="flex-1">
            <Num label="Security deposit in rupees" value={securityDeposit} step={25000} onChange={setSecurityDeposit} suffix="₹ total" />
          </div>
          <div className="w-32">
            <Num
              label="Security deposit in months of rent"
              value={rentMonthly > 0 ? Math.round(securityDeposit / rentMonthly) : 0}
              step={1}
              max={24}
              onChange={(v) => setSecurityDeposit(v * rentMonthly)}
              suffix="months"
            />
          </div>
        </div>
      </Field>

      <Field
        as="fieldset"
        label="Property type"
        hint={adv.propertyType === 'under-construction' ? `adds ${inr(price * MARKET.cost.gstPct.underConstruction / 100)} GST` : 'no GST'}
        note="Under-construction flats attract 5% GST (1% for affordable housing). Ready-to-move and resale flats have none."
      >
        <Segmented
          label="Property type"
          value={adv.propertyType}
          onChange={(v) => setAdv({ ...adv, propertyType: v })}
          options={[{ value: 'ready', label: 'Ready or resale' }, { value: 'under-construction', label: 'Under construction' }]}
        />
      </Field>

      <Field
        as="fieldset"
        label="Interiors budget"
        hint="set either; they stay linked"
        note="A new flat needs a kitchen, wardrobes and fixtures before it's livable, a cost the renter skips. We start at about 10% of the flat's price."
      >
        <div className="flex gap-2">
          <div className="flex-1">
            <Num label="Interiors budget in rupees" value={adv.interiorsBudget} step={50000} onChange={(v) => setAdv({ ...adv, interiorsBudget: v })} suffix="₹ total" />
          </div>
          <div className="w-32">
            <Num label="Interiors budget per square foot" value={Math.round(adv.interiorsBudget / sqft)} step={250} onChange={(v) => setAdv({ ...adv, interiorsBudget: v * sqft })} suffix="₹/sqft" />
          </div>
        </div>
      </Field>

      <Field
        as="fieldset"
        label="Count the tax on cashing out?"
        note={`Net worth is compared as if each side cashed out: the home is sold and the gain taxed at ${MARKET.tax.propertyGainsTaxPct}%, and equity-fund gains are taxed at ${MARKET.tax.equityGainsTaxPct}%.`}
      >
        <Segmented
          label="Count the tax on cashing out"
          value={adv.countExitTax}
          onChange={(v) => setAdv({ ...adv, countExitTax: v })}
          options={[{ value: true, label: 'Yes' }, { value: false, label: 'No' }]}
        />
        {adv.countExitTax && (
          <label className="mt-3 flex min-h-11 items-start gap-3 text-sm text-stone-800">
            <input
              type="checkbox"
              checked={adv.reinvestInHome}
              onChange={(e) => setAdv({ ...adv, reinvestInHome: e.target.checked })}
              className="mt-1 h-5 w-5 accent-teal-700"
            />
            <span>I'd put the sale money into another home, which exempts the home-sale gain from tax.</span>
          </label>
        )}
      </Field>

      <Field
        as="fieldset"
        label="Which tax regime are you on?"
        note={<>
          The old regime gives each side a tax break: a buyer deducts up to ₹2 L a year of home-loan interest (
          <Gloss term="Section 24b">Section 24b of the Income Tax Act lets you deduct interest paid on a loan for a home you live in, up to ₹2 lakh a year, but only under the old regime.</Gloss>
          ), and a renter gets the{' '}
          <Gloss term="HRA exemption">House Rent Allowance: part of your salary that isn't taxed if you pay rent. Under the old regime only.</Gloss>.
          The new regime gives neither, and most salaried people are on it unless they claim deductions.
        </>}
      >
        <Segmented
          label="Tax regime"
          value={adv.claimTaxBenefit}
          onChange={(v) => setAdv({ ...adv, claimTaxBenefit: v })}
          options={[{ value: false, label: 'New regime' }, { value: true, label: 'Old regime' }]}
        />
      </Field>

      <Field
        label="Your income-tax slab"
        note="The rate on the top part of your income. FD interest is taxed at this rate every year."
      >
        <Num value={adv.marginalTaxPct} step={5} max={45} onChange={setSlab} suffix="%" />
      </Field>

      {adv.claimTaxBenefit && (
        <Field
          label="Basic salary"
          hint="for the renter's HRA exemption"
          note={`We assume your HRA is ${MARKET.tax.hraCapPctOfBasic}% of basic pay and hold it flat. Use the basic pay on your payslip, or 0 if you get no HRA.`}
        >
          <Num value={adv.basicSalaryAnnual} step={50000} onChange={(v) => setAdv({ ...adv, basicSalaryAnnual: v })} suffix="₹/yr" />
        </Field>
      )}
    </div>
  )
}

const LOAN_FIELDS = [
  ['loanRatePct', 'Loan rate', 0.1, '%', 20],
  ['tenureYears', 'Loan tenure', 1, 'years', 30],
  ['rentInflationPct', 'Rent rises each year', 0.5, '%', 20],
  ['costInflationPct', 'Upkeep rises each year', 0.5, '%', 20],
  ['stampDutyPct', 'Stamp duty', 0.1, '%', 15],
  ['registrationPct', 'Registration fee', 0.1, '%', 10],
  ['maintenanceMonthly', 'Maintenance', 500, '₹/mo', 1e6],
  ['propertyTaxAnnual', 'Property tax', 1000, '₹/yr', 1e7],
  ['sellingCostPct', 'Cost of selling', 0.5, '%', 15],
]

export function LoanFields({ adv, setAdv }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {LOAN_FIELDS.map(([key, label, step, suffix, max]) => (
        <Field key={key} label={label}>
          <Num value={adv[key]} step={step} max={max} suffix={suffix} onChange={(v) => setAdv({ ...adv, [key]: v })} />
        </Field>
      ))}
    </div>
  )
}

export function InvestTaxFields({ adv, setAdv }) {
  if (adv.investFraction === 0) {
    return <p className="text-sm text-stone-700">Nothing to set while the rent you save gets spent: there are no investment gains to tax.</p>
  }
  return (
    <div className="space-y-4">
      {adv.investExitTaxPct > 0 ? (
        <Field label="Tax on equity-fund gains when sold" note={`Equity-fund gains are taxed once, when you sell: ${MARKET.tax.equityGainsTaxPct}% above the first ${inr(MARKET.tax.equityGainsExemption)}.`}>
          <Num value={adv.investExitTaxPct} step={2.5} max={100} onChange={(v) => setAdv({ ...adv, investExitTaxPct: v })} suffix="%" />
        </Field>
      ) : (
        <Field
          label="Tax on FD interest each year"
          hint={`${(adv.investReturnPct * (1 - adv.investTaxPct / 100)).toFixed(1)}% after tax`}
          note="FD interest is taxed every year at your income-tax slab."
        >
          <Num value={adv.investTaxPct} step={5} max={100} onChange={(v) => setAdv({ ...adv, investTaxPct: v })} suffix="%" />
        </Field>
      )}
      <Field label="Return on the money you invest">
        <Num value={adv.investReturnPct} step={0.5} max={30} onChange={(v) => setAdv({ ...adv, investReturnPct: v })} suffix="%/yr" />
      </Field>
    </div>
  )
}
