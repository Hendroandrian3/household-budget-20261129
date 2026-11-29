# Hearth & Ledger — household budget site

A working household budget site for the Rivera family, November 2026:
dashboard, transaction ledger, category budgets, bills, savings goals,
and a monthly report — all static files, no network, figures saved in
the browser's local storage.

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
- `app/format.js` — money and date formatting
- `main.ts` — the make.fun hand-in program (copies `app/` +
  `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — real renders of the site in headless Chrome

License: MIT.
