# ParkerTools Product Atlas

Offline learning dashboard for getting to know the ParkerTools (parkertools.co.uk, UK B2B tool/fixings supplier) product range from a purchasing point of view. Built only from publicly available information. Not affiliated with or endorsed by ParkerTools. The owner is a non-developer: report in plain language, no code unless asked.

## Stack
- Plain static site: `index.html`, `assets/app.css`, `assets/app.js`. No build step, no npm, no external resources (fonts, CDNs, analytics).
- Must work by double-clicking `index.html` (file://). So: classic scripts only (no ES modules, no fetch of local files).
- Hash routing: `#/`, `#/cat/<id>`, `#/item/<id>`, `#/glossary`, `#/trades`, `#/brands`, `#/uk`, `#/uk/<id>`, `#/decode?q=`, `#/journeys`, `#/journey/<id>/<step>`, `#/brand/<slug>`, `#/trade/<code>`, `#/add`.

## Data
- Content is separate from code. `data/catalogue.js` (real, written by another process; never overwrite it by hand-rolling code changes) sets `window.CATALOGUE`. `data/sample.js` is the fallback.
- Schema is documented by example in `data/sample.js`. Every field may be missing; render gracefully. Escape all data with `esc()` before inserting into HTML.
- User state (notes, learned flags, added items) lives in localStorage key `ptatlas.v1`, always wrapped in try/catch.

## Commands
- Validate data and asset references: `node scripts/check.mjs` (exit 1 on errors)
- Syntax check: `node --check assets/app.js`
- Visual check: headless Chrome with `--screenshot` on `file://.../index.html#/item/<id>`

## Conventions
- Light and dark via CSS variables and prefers-color-scheme; responsive to 390px wide.
- Update `scripts/check.mjs` and `data/sample.js` whenever the schema changes.
- Small commits; solo, straight to main.

- Decoder test: `node scripts/decoder-test.mjs` (realistic enquiry lines; add a case whenever a real enquiry is misread).
- Hidden sections: UK Essentials, journeys ("What a job needs") and Trades are switched off via `SHOW` at the top of assets/app.js (not needed for purchasing). Data is kept; flip a flag to restore.
- Mobile: headless Chrome lays pages out at >=500px even with --window-size=390 (screenshots are cropped, not reflowed). Test phones by loading the page in a 390px / 360px <iframe> inside a wider window. Touch sizing lives in the `@media (pointer:coarse),(max-width:760px)` block of app.css (40px+ tap targets, 16px inputs so iOS does not zoom).
