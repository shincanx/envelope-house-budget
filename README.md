# Envelope House — The Novak Family Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/shincanx/envelope-house-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/shincanx/envelope-house-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Entry for the make.fun bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457).

**Envelope House** is the Novak family's household budget for November 2026.
On payday the take-home pay of $6,850 is split before anything is spent:
$2,044 goes straight to savings and the rest fills 11 labelled envelopes —
Housing, Groceries, Transport, Utilities, Dining out, Kids & school, Fun,
Clothing, Health, Subscriptions, Household & misc. Every dollar has an
envelope, every envelope has a job.

## What it does

- **Dashboard** — take-home pay, spent, saved and left-to-spend at a glance;
  a spending donut, envelope snapshot, upcoming bills, the family savings
  race and a subscription-audit callout.
- **Envelopes** — all 12 envelopes with fill levels; drag a slider to change
  a monthly budget and the totals update.
- **Ledger** — all 61 November transactions; add or delete one and every
  envelope, total and report updates. Filter by envelope, search by text.
- **Bills & subs** — 11 recurring bills (mark paid, add new ones) and a
  subscription audit that flags the two wasted subscriptions ($24.55/mo,
  $294.60/yr).
- **Goals & race** — 4 savings goals with add-funds, a November family
  savings race (Petra, Jonas, Mia, Leo) and an 11-week savings streak.
- **Reports** — 12 months of income vs spending, spending by envelope and
  the savings rate month by month.
- **Calculators** — 50/30/20 splitter, debt payoff planner and an emergency
  fund countdown.

All data lives in the browser (localStorage). No account, no network
requests. Static files under `app/` — open `app/index.html` or serve it with
`node serve.ts` (http://localhost:8080).

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # copies app/ + screenshots/, writes dossier.json
```

Self-test: open `http://localhost:8080/?selftest=1` — the page runs its own
checks (totals, routes, calculators) and prints the result.
