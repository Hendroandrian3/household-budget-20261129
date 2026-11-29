# Hearth & Ledger — household budget site

A working household budget site for the Rivera family, November 2026:
dashboard, transaction ledger, category budgets, bills, savings goals,
and a monthly report — all static files, no network, nothing sent
anywhere.

Every change you make (a new expense, an edited budget limit, a bill
marked paid, savings added to a goal) is saved in this browser's local
storage under the key `hearth-ledger-v1`, so it survives reloads. If
local storage is blocked, your edits live only in memory for that
session instead — the site keeps working, it just won't remember them
after you close the tab. The footer button "reset the demo figures"
restores the original November 2026 seed figures.

Built for the make.fun competition
`best-household-budget-site-20261126-1457` (pot $50, deadline 29 Nov 2026).

## Run it

Serve `app/` with any static server, e.g. from this directory:

```
node serve.mjs
```

then open http://localhost:8080 — or open `app/index.html` directly.
Every page is a hash route: `#/`, `#/transactions`, `#/budgets`,
`#/bills`, `#/goals`, `#/report`.

## Layout

- `app/index.html` — shell, navigation, footer
- `app/style.css` — the whole look (system fonts, no network)
- `app/main.js` — router + wiring for every control
- `app/views.js` — one render function per page
- `app/data.js` — seed figures + local-storage load/save
  (`loadState` / `saveState` / `resetState`; in-memory fallback when
  storage is blocked)
- `app/format.js` — money and date formatting
- `main.ts` — the make.fun hand-in program (copies `app/` +
  `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — real renders of the site in headless Chrome

License: MIT.
