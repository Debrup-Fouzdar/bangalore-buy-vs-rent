# How the numbers are made

The calculator compares two people who start with the same money: one buys a flat, the other rents the same flat. Month by month it tracks what each is worth. **Break-even** is the month the buyer's net worth overtakes the renter's, comparing both as if they cashed out that day: the home sold, selling costs and capital-gains tax paid. It's reported up to 25 years; beyond that the site says "25+" rather than guess.

## The two sides

- **Buyer:** pays the down payment, stamp duty, registration, GST (on under-construction flats) and interiors up front. Each month they pay the EMI, maintenance and property tax, and both of those rise every year. The home grows in value at the chosen growth rate.
- **Renter:** keeps the up-front money invested. Each month they pay rent, which rises every year, plus the lost return on the security deposit.
- **The difference:** owning usually costs more each month than renting. Whoever spends less puts the difference somewhere, and that choice decides much of the answer, so every result comes in three cases:
  - **FD:** the difference goes into a fixed deposit, taxed every year at the person's slab. This is the default.
  - **Spend it:** the difference is spent. The down payment still sits in an FD. Buying wins fast here, because an EMI forces saving and rent doesn't. This case counts the renter's extra spending as worth nothing.
  - **Mutual funds:** the difference goes into equity funds, taxed when sold. Renting usually wins.

## Tax

- Old regime: the buyer gets the Section 24b home-loan interest deduction and the renter gets the HRA exemption. New regime (the default): neither does.
- FD interest is taxed every year at the slab, for whichever side is saving.
- On cashing out, the home-sale gain and equity-fund gains are each taxed. The home can be treated as reinvested in another home.

All India-specific policy (costs, tax rules, norms) lives in [`src/markets/india.js`](../src/markets/india.js). The engine reads from it, so another market would be a config swap, not a rewrite.

## House-price growth: a range, not a number

- **Low end, official:** the [RBI House Price Index](https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=63436), built from registered sale values, gives Bangalore's yearly growth over the last ten years (7.1% to Q2 2026-27). The calculator starts here. The data and the calculation are in [`src/data/hpi.js`](../src/data/hpi.js); `python3 scripts/update_hpi.py <spreadsheet>` loads a new quarter.
- **High end, asking prices:** about ten years of listing-price trends for each area, trimmed for the shift toward pricier new launches.
- **Between areas:** RBI publishes nothing below city level, so how one area differs from another rests on listing trends. Each area's figure is shifted so that the average of the areas whose growth was measured matches the RBI city rate. Areas added in December 2026 had no 10-year data; their growth was set by market type (`growthByType` in the data), and they take the same shift without moving it.
- Every answer shows the growth rate at which it would flip, so nobody has to trust our estimate.

## Prices and rents

- Prices come from public listings and market reports, which run 10–40% above registered sale values. The typical price leans toward a realistic deal for a recently built flat in a gated complex.
- Rents are for that same kind of flat, so both sides compare the same home. They're set from the price and a typical yield (about 3.1% in premium cores to 4.5% in affordable belts), then checked against real rents.
- Each area carries a confidence label for its prices and rents, and another for its growth.
- Lower end / Typical / Premium tiers within each area cover older resale flats up to new launches, and rent moves with them.
- Full provenance of the first research pass is in [`data-research-2026-06.md`](../data-research-2026-06.md).

## The map

Ward boundaries are from the [DataMeet India community](https://github.com/datameet/Municipal_Spatial_Data) (CC BY 4.0). Our areas have no official borders: [`scripts/build-map.mjs`](../scripts/build-map.mjs) groups wards into areas by name, by listed ward groups, and then by distance. The old market core around Chamarajpet has too few gated flats to price and is shown as "no estimate".

## What it leaves out, on purpose

- Schools, commute, the flat itself, and the security of owning
- Renting the flat out as an investment
- Floating interest rates and price swings (everything grows at a steady rate)
- Illiquidity: a home takes months to sell, and some years are bad years to sell
