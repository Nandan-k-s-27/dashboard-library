# Validated findings: shared engine (E) and tools/docs (T)

Method: each item read in source and reproduced on a scratch copy in headless Chrome (DevTools) or Node. Source was not modified.
"RT" = regression test requirement. All data is hard-coded today, so data-dependent defects are rated for what happens when an agent copies the library and feeds real data.

## New

### N01 CONFIRMED P1: theme toggle leaves most charts on the old theme
- Where: `assets/core.js` `redraw()` / `draw()`.
- Cause: `charts.forEach(draw)` passes the array index as `keep`. Every chart except index 0 (and except `after` charts) reuses its ECharts instance, so the new theme is never applied.
- Repro: 01 or 05 in light, click theme. Only the first chart gets dark axis, legend and tooltip colours; the rest keep `#5c6470` text and `#fff` tooltips. Screenshot shows white gridlines and dim legends on dark cards.
- Expected / actual: all charts restyle / one does.
- Impact: visible on nearly every chart page, both directions. AGENTS.md says "check both themes".
- Fix: `charts.forEach(c=>draw(c))`.
- RT: after a toggle, every instance's axisLabel colour and tooltip background equal the new theme values.

## Shared engine

### E01 CONFIRMED P1: data table mislabels non-category series
- Where: `core.js` `table()` (`walk`, `cats`, `show`).
- Cause: item name falls back to `cats[seriesIndexOfPoint]`; array values are joined raw.
- Repro: 04 cohort rows `|M0|0, 0, 100`, `|M1|1, 0, 59`; 05 corr same; calendar rows `1 | 2026-01-01, 5`; scatter and maps print `1,2,3…` with `x, y, v`. Candlestick has the right date but an unlabelled O,C,L,H list.
- Expected / actual: row and column names with one value / wrong category, raw coordinates.
- Impact: the accessible twin and CSV are wrong.
- Fix: for array data, resolve x and y through category axes (and calendar/geo name), print the value dimension; let a card supply its own rows for custom series.
- RT: table rows for heatmap, cohort, calendar, scatter, map and candlestick match the source data.

### E02 CONFIRMED P2: helper series listed as data
- `table()`. Waterfall "Starts at"/offset base (02, 12), three bullet band series (01), forecast "Low" and "Interval width" (03).
- Cause: every series is walked. Fix: skip series flagged as helper (`silent` or an explicit flag); give forecast bounds real Low/High values.
- RT: no offset, band or width rows.

### E03 CONFIRMED P2: CSV holds display strings, no BOM
- `table()` CSV builder reads `textContent`. 12000 exports as `"12.0K"`; first bytes are not EF BB BF, so Excel garbles `›`, `→`, `▲`.
- Fix: keep the raw number per row for export; prefix `\uFEFF`.
- RT: CSV numeric cells parse as the source numbers; file starts with the BOM.

### E04 CONFIRMED P2: `table()` injects series and category names as HTML
- An `<img onerror>` category and series name both executed on "Show data table".
- Fix: build cells with `textContent` (or escape).
- RT: markup in a name is shown literally and does not run.

### E05 CONFIRMED P3 (was P2): text fields go to innerHTML; `progress` unclamped
- `el`, `card` (title, sub, use), `kpi` (value, note), `tiles` (label): all 7 injected handlers ran. `progress:150` gives `width:150%`; `'50%;background:red'` is injected into the style.
- Note: `el`'s html argument and `use/design` are written by the page author by design.
- Fix: escape title, sub, value, note and label; `progress=Math.max(0,Math.min(100,+progress||0))`.
- RT: markup in those fields is inert; meter width stays 0–100.

### E06 CONFIRMED P3: CSV formula guard incomplete
- `cell()` tests `^[=+@]` only. `-2+3` and a leading tab export unprefixed.
- Fix: `^[=+@\t\r-]`, but leave plain numbers alone (negative values are common).
- RT: `-2+3` prefixed, `-5` not.

### E07 CONFIRMED P2 (was P1): one throwing card stops later redraws
- `redraw()`, `draw()`, `card()`. With card 1 throwing, `DB.redraw()` threw and the next two cards were never redrawn; `card()` also throws into the page script, stopping later cards.
- No current page throws. Fix: try/catch per card with an in-card error line.
- RT: a throwing card leaves the others drawn.

### E08 CONFIRMED P2 (was P1): `render` has no cleanup hook
- `card()` / `redraw()`. After 10 toggles: 08 has 11 intervals and 45 detached, never removed Leaflet maps; 09 goes from 2 to 12 intervals. The page guards test the new DOM, so old timers never stop.
- Growth needs repeated toggles. It is the root of G01 and G02 (rate those with the pages).
- Fix: let `render` return a disposer and call it before clearing.
- RT: interval and live map counts unchanged after N toggles.

### E09 CONFIRMED P3: open data table is stale after `DB.redraw()` or theme toggle
- Value changed 1→2→3; overlay still shows 1. `card().redraw()` removes the overlay, `redraw()` does not.
- Fix: remove or rebuild overlays in `redraw()`. RT: overlay is current or closed.

### E10 CONFIRMED P3: dataset-driven chart gives an empty table
- `table()` reads only `series.data`; a `dataset.source` chart yields 0 rows. No page uses dataset.
- Fix: fall back to `o.dataset[0].source`. RT: two-row dataset gives two rows.

### E11 CONFIRMED P3 (was P2): `sparkline`/`kpi` edge inputs
- `[]` throws; `[5]` and any NaN give `NaN` points; 300,000 values overflow the stack (`Math.min(...v)`).
- Fix: filter to finite numbers, return '' under 2 points, reduce for min/max. RT: those four inputs.

### E12 CONFIRMED P3 (was P2): `fmt` edge values
- `undefined`→`NaN`, `Infinity`→`InfinityM`, `999999`→`1000.0K`, `1e9`→`1000.0M`, `-0`→`-0`, `null`→`0`.
- Fix: non-finite or nullish returns `–`; add a B tier and choose the tier after rounding; `v||0`.
- RT: table of those values.

### E13 CONFIRMED P3 (was P2): `kpi` deltas
- `NaN%`, `0.30000000000000004%`, zero with `good:false` shows red `▲ 0%`.
- Fix: format with `fmt`, skip non-finite, neutral class for 0. RT: those three.

### E14 CONFIRMED P2: mobile sidebar
- `init()`, `.side` CSS. At 390px the hidden nav links take focus; Menu has no `aria-expanded`; Escape leaves it open.
- Fix: `visibility:hidden` when closed, set `aria-expanded`, close on Escape.
- RT: at 390px, closed nav is not focusable; Escape closes it.

### E15 CONFIRMED P2: full-screen card is not a dialog
- `card()` `max` tool. No role or aria-modal; sidebar still focusable; Escape from a focused background link leaves focus there.
- Fix: `role=dialog`, `aria-modal`, `inert` on the rest, restore focus to the button.
- RT: background not focusable while open; focus returns.

### E16 CONFIRMED P3: one Escape closes palette and full-screen card
- Global keydown in `core.js`. Real key event closed both. Fix: ignore Escape when `dialog[open]` exists. RT: first Escape closes only the palette.

### E17 CONFIRMED P2: contrast
- Light: link 4.13 (surface), 3.75 (page), active nav 3.65, danger text 4.41. Dark: active nav 4.27, danger 3.99. White on light series fills 2.05–3.79 (dark 2.76–3.70); used for in-mark labels on 01, 02, 06, 07, 13, 19.
- Fix: separate text tokens for link and danger (as `--goodtext`); ink-coloured or darker-step in-mark labels.
- RT: computed ratios ≥ 4.5 for those token pairs.

### E18 CONFIRMED P3: missing ARIA
- No chart has an aria-label (ECharts `aria` off), meters have no role, palette list has no listbox/option roles, sparklines are all named "trend"; 09 circular SVG has `role=img` with no name.
- Fix: `aria:{enabled:true}` in `base()`/`setOption`, label charts with the card title, roles on palette and meters.
- RT: every chart and `role=img` has a name.

### E19 CONFIRMED P3: copy link and catalog loader
- `card()` link tool: with no clipboard it does nothing; a rejected write is an unhandled rejection; no "throws" seen. `search()`: two quick calls append two catalog.js scripts (one dialog, harmless); no `onerror`.
- Fix: `.catch` plus a visible failure title; cache the load promise; add `onerror`. RT: both clipboard paths give feedback.

### E20 CONFIRMED P3: reduced motion
- With `reduce` emulated, ECharts `animation` stays `auto` and `scroll-behavior` stays `smooth`.
- Fix: `animation:false` in `draw()` when the media query matches; `html{scroll-behavior:auto}` in the CSS block. RT: both off.

### E21 CONFIRMED P3: no print styles
- In print media the fixed sidebar, 232px margin and tools remain; no `@media print` rule exists.
- Fix: small print block hiding `.side`, `.tools`, `.filters`, resetting margin. RT: computed styles under print.

### E22 CONFIRMED P3 (was P2): hover tools cover titles
- `style.css` `.card:not(.max) .tools` absolute. Overlaps on narrow cards (up to 60px at 1400px: 01, 02, 04, 05, 08, 09). Screenshot: "Averag(e) order value" hidden. Only while hovered or focused.
- Fix: reserve `padding-right` on `.head` (about 96px) or keep tools in flow. RT: no title/tool rect intersection.

### E23 CONFIRMED P4 (was P3): unbroken text overflows
- 120-character title is 1147px wide in a 266px card. Only with artificial strings.
- Fix: `overflow-wrap:anywhere` on `h2` and `.kpi .v`. RT: scrollWidth ≤ card width.

### E24 CONFIRMED P3 (was P2): "Sample data" pill is hard-coded
- `init()`; AGENTS.md step 5 tells the copier to edit shared code. Fix: `sample=true` option on `init`. RT: `sample:false` renders no pill.

### E25 CONFIRMED P3: appended PAGES entry repeats a group heading
- `sidebar()` only compares with the previous group. Appending a Business page gives "…Reference, Business". Following AGENTS.md step 4 does this.
- Fix: iterate unique groups, then filter pages. RT: headings unique after append.

### E26 CONFIRMED P4: dead code
- No page passes `s.rows` or `s.grid`; unused destructured names on most pages (e.g. 17 and 18 import five). Fix: delete. RT: none beyond page smoke test.

## Tools, packaging, docs

### T01 CONFIRMED P2: catalog has 19 phantom entries
- `build-index.js` regex matches `DB.init({id,title`. 151 entries, 19 with `id` = page name and no such anchor; they also duplicate pages in search.
- Fix: skip matches belonging to `DB.init`. RT: every catalog id exists as a card in the DOM.

### T02 CONFIRMED P2: `aov` and `churn` missing
- 134 cards in DOM; these two are absent (loop-built; only `orders` is hand-added).
- Fix: hand-add all three, or generate the catalog from the rendered DOM. RT: DOM card set equals catalog set.

### T03 CONFIRMED P3 (was P2): silent drops
- `build-index.js`. Probe page: double-quoted, spaced and title-first cards were dropped without warning; an unknown tag is discarded (live case: "Stacked Area" on 02 `stacked`). Stream and metric tags are hard-coded. Exit code stays 0.
- Fix: warn and fail on unknown tags; compare `add/card` call count with entries, or read cards from the DOM.
- RT: probe page is indexed or the build fails.

### T04 CONFIRMED P2: copied page has dead links
- Copy of `assets`, `vendor`, 01 per AGENTS.md: 19 of 20 sidebar links dead, 32 of 40 search results dead, `tools/` not copied.
- Fix: in AGENTS.md, say to trim `PAGES`, delete or rebuild `catalog.js`, copy `tools/`. RT: follow the steps in a temp folder, no dead links.

### T05 CONFIRMED P3: docs overstate and disagree
- "DB.card already provides the data table" is true only for `option` cards. README steps omit `PAGES` and previews; AGENTS.md omits nothing there but README says to run build-index instead.
- Fix: correct the sentence; make README point to AGENTS.md steps. RT: review.

### T06 CONFIRMED P4: preview tool
- `make-previews.js`: `mkdtempSync` never removed (2 `previews-*` folders present in %TEMP%); `execFileSync` has no timeout.
- Fix: `timeout` option and `fs.rmSync` in `finally`. RT: no new temp folder after a run.

### T07 CONFIRMED P4: font subset keeps the reserved name
- Upstream IBM `LICENSE.txt` reads `Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"`. The three subset faces keep the internal name "IBM Plex Sans", CSS calls them `Plex`, and the bundled licence has no Reserved Font Name line.
- Fix: ship upstream's licence text and use unmodified upstream files, or rename the subset. RT: licence text review.

### T08 REJECTED (residual P4 doc note)
- Page 08 loaded over file:// in headless Chrome: 24 OSM, 6 Esri, 4 OpenTopoMap tiles all loaded with real imagery. Blocking did not reproduce (provider policy could change).
- Residual: README does not say tile requests reveal IP and viewed area. One sentence fixes it.

### T09 CONFIRMED P4: `world.js` size
- 410 KB; rounding to 2 decimals gives 162 KB (60% smaller), 3 decimals 181 KB.
- Fix: round in `make-world.js` and regenerate. RT: 07 maps and globe render the same.
