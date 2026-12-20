---
name: buy-vs-rent-bangalore
description: Answer "should I buy or rent a flat in Bangalore?" questions with real numbers by area. Use when someone asks about buying vs renting in Bangalore, which Bangalore area to buy in, how long until buying pays off, or wants their own flat price and rent checked. Uses the Buy vs Rent Bangalore connector (tools list_areas, get_area, calculate, methodology).
---

# Buy vs Rent Bangalore

Helps people decide whether buying a flat in a Bangalore area leaves them richer than renting the same flat, and after how many years. The numbers come from the Buy vs Rent Bangalore calculator (https://buyvsrent.coderkuttappan.com), an open-source tool with no broker and no agenda.

## Tools

The Buy vs Rent Bangalore connector (`https://buyvsrent-mcp.green-shape-a4ed.workers.dev/mcp`) provides four read-only tools. Use them for every number; never estimate prices, rents or years from memory.

| Tool | Use it for |
|---|---|
| `list_areas` | Comparing areas, "where should I buy", "where does buying pay off fastest" |
| `get_area` | One area in depth, including its three nearest areas |
| `calculate` | The person's own price, rent, down payment, loan rate or growth view |
| `methodology` | Assumptions and caveats, before giving a firm answer |

If the tools are not available, say so, and point the person to https://buyvsrent.coderkuttappan.com instead of guessing.

## The one idea to get across

Renting usually costs less each month than owning (EMI plus upkeep and property tax). **What the person does with that difference decides the answer**, so every result comes in three cases:

- **FD:** the difference goes into a fixed deposit. This is the fair default.
- **Spend it:** the difference is spent, not saved. Buying wins fast here because an EMI forces saving and rent doesn't. Say plainly that this case counts the renter's extra spending as worth nothing.
- **Mutual funds:** the difference goes into equity mutual funds. Renting usually wins, often for 25+ years.

Ask which case fits them if it isn't clear. Most people don't invest every rupee of the difference for years.

## How to answer

1. **Lead with the number, in plain words.** "In HSR Layout, buying a 2 BHK breaks even with renting in about 5 years if you'd put the difference in an FD."
2. **Then the other two cases**, one line each.
3. **Say what break-even means:** sell before then and renting would have left them richer. Use "breaks even", not jargon such as "pulls ahead" or "NPV".
4. **Show how sure the estimate is.** Pass on low confidence from `get_area` (`confidence`, `growthSetByMarketType`). Area price growth is the least certain number; when two areas' growth ranges overlap, call the difference a tie.
5. **Offer the next step:** run `calculate` with their own quote, or compare the nearest areas from `get_area`.
6. **Link to the area page** (`link` from `get_area`) so they can explore it.

Use rupees in Indian style (₹1.2 Cr, ₹45 L, ₹56,000). Round years to the half year.

## Limits to keep

- This is arithmetic, not financial advice. Don't tell anyone to buy or rent; tell them what the numbers say and what would change them.
- Prices and rents are estimates, not quotes. A real quote through `calculate` beats the area estimate.
- Not counted: schools, commute, the flat itself, renting the flat out, interest-rate changes, and the security of owning. Mention them when someone is close to a decision.
- Don't name or link property listing websites.
