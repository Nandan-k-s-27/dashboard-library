# Post-fix audit: shared engine (E) and tools/docs (T)

Method: diff against the pre-fix snapshot, own headless Chrome and Node probes, and the repo test suite run on a scratch copy.
Suite: 153 tests, 151 pass, 2 fail (G25 109 and 110, both timing). Re-run of G25 alone: 110 passes, 109 fails again (theme toggle 1176 ms, limit 1000; 1884 ms in the full run).

## Verdicts

| ID | Verdict | Note |
|---|---|---|
| N01 | PASS | Every chart is rebuilt; legend selection and dataZoom survive. Exposes A1. |
| E01 | PASS | Table rows checked for all pages. |
| E02 | PASS with regression | Listed helpers gone; see A3. |
| E03-E13 | PASS | BOM, formula guard, escaping, clamp, per-card errors, cleanup (intervals and maps flat after toggles), overlay, dataset, sparkline, fmt, deltas. |
| E14 | PASS with defect | Closed nav unfocusable, Escape closes; see A4. |
| E15, E16 | PASS | Background inert, focus restored, first Escape closes only the palette. |
| E17 | PASS | Link 5.55-7.90, active nav 5.40/6.11, danger 5.19-7.11. |
| E18-E20 | PASS | |
| E21 | PASS with defect | See A2. |
| E22-E26 | PASS | |
| T01-T03 | PASS | 134 cards, 111/111 terms, `aov`/`churn` present, no phantoms, unknown tag fails the build. |
| T04 | PASS | One-page copy following AGENTS.md has no dead links. |
| T05, T06, T07, T09 | PASS | world.js max coordinate change 0.0005 degrees. |
| T08 note | PASS | |

## New defects

### A1 P3: "Cannot read properties of null (reading 'layerStack')"
- Cause: zrender paints incremental layers in slices with `requestAnimationFrame`. `painter.dispose()` sets `_i=null` but leaves `_redrawId`, so a pending slice still runs `_paintList` on the disposed painter. `draw()` now disposes every chart on a theme change (before N01 only the first).
- Evidence: forced one unfinished paint on 09 `#calendar`, then `DB.toggleTheme()`: the exact error. Natural sliced paints were seen on 09 (2 in 40 toggles); the error did not occur naturally in my runs. Console noise only.
- Fix (`core.js` `draw()`, before `dispose`): `const p=c.inst.getZr().painter;if(p)p._redrawId=null;`. Verified on a scratch copy.

### A2 P2: off-screen lazy charts print blank after a redraw
- Cause: `draw()` pauses the animation loop of an away chart, so a rebuilt chart stays on its first animation frame. `beforeprint` only builds cards still waiting.
- Evidence: 07, view cartogram, scroll to top, toggle theme, print: `#cartogram` canvas at `beforeprint` is empty.
- Fix: add `c.away` to the `still.matches` condition so away rebuilds use `animation:false`. Verified: cartogram painted.

### A3 P2: Gantt table and CSV lost "Start week"
- `rowsOf()` drops `silent`/transparent series; in 18 `#gantt` that series is real data. The table has only elapsed and remaining weeks.
- Fix: give the card `table:()=>({head:['Task','Start week','Weeks','Elapsed'],rows})`.

### A4 P3: opening the mobile menu does not move focus into it
- `.side.open` transitions `visibility`, so `.find` is still hidden when `focus()` runs. At 390 px, Enter on Menu leaves focus on Menu, and the nav precedes it in tab order.
- Fix: `.side.open{transition:transform .2s}`. Verified: focus lands on Search.

### A5 P3: 07 theme toggle misses its own time limit here
- Test 109 failed twice (1176 ms and 1884 ms). Test 110 failed once under load (39.9% idle CPU) and passed alone: flaky.

### A6 P4: smaller points
- AGENTS.md step 5 says to `DB.esc` every real string before HTML. Title, sub, use, KPI value/note and tile label are already escaped, so following it for those shows `&amp;`. Say which fields are escaped. `lazy` and `sample` are only partly documented.
- AGENTS.md step 6: `index.html` no longer *needs* catalog.js (it falls back to an empty list).
- `build-index.js` runs `<script type="application/json">` blocks as code and fails; cards created from a `load` listener or timer are skipped silently if the page has other cards.
- Meters on 09 `#progress` are all named by the card title, not by cluster.

## Re-audit of the follow-up fixes (both post-fix audits)

Own Chrome probes on the current files. `tests/audit.test.js` passes (5/5); the 158-test full run was not repeated here.

| Item | Verdict | Evidence |
|---|---|---|
| A1 stale paint | PASS | Forced unfinished paint, then theme toggle: no error. |
| A2 blank print | PASS with regression | Off-screen cartogram is painted; see A7. |
| A3 gantt table | PASS | Start week, weeks and elapsed listed. |
| A4 mobile menu | PASS | Enter moves focus to Search; Escape closes. |
| A6 AGENTS.md, meters, JSON blocks | PASS | Meters named per cluster; catalog.js is current (134 cards). |
| D1 sunburst drill | PASS | Real clicks: drill survives two toggles; drill-up stays at root. |
| D3 pie labels | PARTIAL | Fine at 1400px both themes; see A8. |
| D4 budget tile | PASS | 47% matches the table average (281/6). |
| D6 pareto at 390px | PASS | Rotated labels do not overlap, both themes. |

### A7 P2 (new): flow map loses its moving arrows after a redraw while off screen
- `draw()` applies the whole reduced-motion override to `c.away`, including `effect.show=false`, and nothing redraws on return.
- Evidence: 07, view flow map, scroll to top, toggle theme, scroll back: `animation:false`, `effect.show:false` (were `auto`, `true`).
- Fix: `...(c.away?{animation:false}:{}),...(still.matches?{animation:false,series:...}:{})`. Verified on a scratch copy: cartogram still painted, effect stays on.

### A8 P3: 04 pie "Desktop" label clipped at some widths
- Chart widths under about 255px: viewport 320px, 901px and 1101-1200px ("Desktop" starts at x=-11 at 1101px).
- Fix: add `alignTo:'edge',edgeDistance:4` to the pie label. Verified: no clipping at 16 widths from 320 to 1600px.

### Weak test and notes
- The A1 test in `tests/audit.test.js` also passes on the pre-fix code, so it guards nothing. Force `painter._doPaintList` to return false once, call `getZr().refreshImmediately()`, then toggle.
- No test covers A7.
- P4: 02 pareto picks rotated or wrapped labels only when drawn, so resizing keeps the old choice until a redraw.
