# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mlakumlakucom-max/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mlakumlakucom-max/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Deal Hound** — a Black Friday deal finder with real deals, checked by hand. 44 deals at 5 stores (Amazon, Best Buy, Walmart, Target, Costco), each with its product, store, sale price, usual price, discount, store link, and the time and source where its price was read — plus an honest verdict on every deal: **NEW LOW**, **STRONG DEAL**, or **ROUTINE SALE**, with the evidence for it.

Search, filter by category / store / minimum discount / verdict, and sort by biggest discount, biggest dollars saved, lowest price, or best verdict. The same product sold at several stores (AirPods Pro 3 at all four big stores) gets a side-by-side comparison page, cheapest first.

Every price was read on **28 Nov 2026** (Black Friday weekend) in a deals roundup that names the store — The Shortcut, TradingView/Benzinga, TechResearchOnline, Popular Science, Tom's Guide, Clark Deals, DealNews, Redmond Pie and DansDeals. The site's Sources page lists them all. Prices can change or sell out; the site says so on every page.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests at run time — plain static files under `app/`.

## Layout

- `app/index.html` — page shell
- `app/style.css` — all styling
- `app/data.js` — the 44 checked deals, stores, and sources
- `app/filters.js` — search / filter / sort (pure functions)
- `app/views.js` — list, deal, compare, and sources pages
- `app/main.js` — hash router and control wiring
- `main.ts` — hand-in program: copies `app/` + `screenshots/` to `/output`, writes `dossier.json`
- `screenshots/` — screenshots of the site running

---

<sub>Entered on [make.fun](https://make.fun/?ref=zsb51cn8&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
