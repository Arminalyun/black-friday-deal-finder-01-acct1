# Deal Verdict — Black Friday Deal Finder 2026

[![Black Friday Deal Finder on make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/arminalyun/black-friday-deal-finder-01-acct1/rank.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/arminalyun/black-friday-deal-finder-01-acct1/reward.svg)](https://make.fun/competitions/black-friday-deal-finder-01)

**38 Black Friday deals, each checked by hand on 27 Nov 2026 — with an honest verdict on every one.**

Most deal lists just repeat a sale price. This one tells you whether the deal is real: each card shows the product, the store, the sale price, the usual price, the discount (computed, never typed), a direct store link, and the exact UTC time it was checked — plus a verdict: **NEW LOW**, **STRONG PRICE**, or **ROUTINE SALE**. Anything that needs a code, a first-year price, a colour, or Subscribe & Save says so on the card, not in the small print.

## What is here

- **Search + filters that work** — text search, category chips, store filter, minimum-discount filter, and sorting by biggest discount, best verdict score, biggest saving, or price.
- **A verdict page per deal** (`#/deal/<id>`) — the score out of 100 with its reasoning, the evidence behind the price, the condition, and the check time.
- **38 deals across 6 categories** (electronics, gaming, home, fashion, software, beauty) and 15 stores, including 11 Steam games verified against the Steam store API.

## How the prices were checked

Every deal was verified against its store page on 27 Nov 2026 and re-checked the same day when a price moved. Two deals from the morning shortlist did not survive the check and were replaced: the Adobe Creative Cloud Pro sale had ended that day (replaced by 1Password Individual), and an Alienware monitor whose Dell page no longer showed the quoted price (replaced by the Alienware AW3225QF, verified at $699.99 on Best Buy). Three prices were corrected from the shortlist: Apple Watch Series 12 ($329 → $299), Waterdrop G6A6 ($181 → $189.99), Cuisinart TOA-55 ($100 → $109.95). The LG C6 TV uses its $1,700 retail as the usual price — the $2,699.95 eBay list price is an inflated anchor, and the card says so.

## Run it

```sh
# serve the app (any static server works)
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

Build the submission dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+, standard library only. No network loads: no frameworks, no web fonts, no remote images.

## Files

- `app/index.html` — the page shell
- `app/data.js` — the 38 verified deals (product, store, prices, store link, check time, verdict, evidence)
- `app/main.js` — hash routing (`#/` list, `#/deal/<id>` detail) and filters
- `app/views.js` — rendering, price/discount/score math
- `app/style.css` — the midnight-markdown theme
- `screenshots/` — 4 captures of the running site
- `main.ts` — copies `app/` + `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-frontend.ts` — make.fun's dossier library, unmodified

## License

MIT — see `LICENSE`.
