# Anant Panchang web

Free, static Panchang site for the Anant Panchang Android app. Hindi, English, Marathi, Gujarati. Every Panchang value is calculated in TypeScript from the sun and moon positions (the same algorithms as the app), in the browser or at build time, so any of ~153,000 cities works and there is no server.

Served for now at `https://smartuptech.in/anant-panchang-web/` (see "Moving to its own repo").

## Layout
- `src/engine/` the Panchang engine: a TypeScript port of the app's `PanchangMath`, `PanchangCalculator` (app mode: sunrise to sunrise), `SunMoonCalculator`, day parts and Choghadiya.
- `src/lib/` rendering (`render.ts` builds the page HTML for build time and browser alike), translations (`ui.ts`, `learn.ts`, `seo.ts`), festivals, routes.
- `src/pages/[lang]/...` the pages. `src/client/main.ts` the browser script (saved city, search, live "right now").
- `src/data/i18n/app.<lang>.json` the app's own translated strings; `public/data/festivals/` festival calendar 2019-2030 (JSON) and their names in hi/mr/gu; `public/data/search/` city search shards; `src/data/places/` all cities (build input).
- `public/icons/` the app's icons as SVG.

## Commands
- `npm run dev` / `npm run build` (builds all pages and `sitemap.xml`) / `npm test`
- `npm run parity` compares the engine with the app's original JS engine (`ORACLE_DIR=<hinducalendar>/tests/golden`).

## Refreshing data from the app
```
python3 scripts/export_from_app.py <hinducalendar repo>   # festivals, names, cities
python3 scripts/export_strings.py  <hinducalendar repo>   # translated strings
python3 scripts/export_icons.py    <hinducalendar repo>   # icons
python3 scripts/pick_top_cities.py && python3 scripts/build_search.py
```

## Pages and URLs
`/{lang}/` home, `/{lang}/panchang/{city}/` (49 pre-built cities) and `/{lang}/panchang/{city}/{date}/` (10 cities, 7 days back and 30 forward), `/{lang}/panchang/?c=...&d=...` (any city and date, built in the browser), `/{lang}/calendar/{year}/{month}/`, `/{lang}/festivals/{year}/`, `/{lang}/festival/{name}/` (all festivals), `/{lang}/learn/{topic}/`. 2026 to 2030 are covered by the festival data.

## Daily rebuild
The site's GitHub Actions workflow also runs every day at 00:05 IST so that "today" pages carry the new date. Between rebuilds the browser corrects the date itself.

## Moving to its own repo
1. Copy this folder to the new repo. In `astro.config.mjs` set `site` to the new domain and `base` to `'/'`, and in `src/lib/langs.ts` set `SITE` and `BASE = ''`.
2. Use a workflow that runs `npm ci && npm test && npm run build` and deploys `dist/` to GitHub Pages, with the same daily cron.
3. Remove the "Build Anant Panchang web" steps from smartuptech.github.io's workflow and add a redirect for `/anant-panchang-web/*`.
