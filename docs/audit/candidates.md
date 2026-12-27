# Candidate findings (merged from six reviewers, not yet validated)

Sources: A architecture, Q QA, S security, P performance, E edge cases, M maintainability/accessibility. Severity is the reviewers' proposal.

## Shared engine: assets/core.js, assets/style.css
- E01 P1 (M,A,Q,E) `table()` mislabels heatmap, cohort, calendar, custom, scatter, map rows: series index used as category, raw [x,y,v] printed.
- E02 P2 (M,A,Q) `table()` lists helper series: waterfall offset base, bullet bands, forecast interval width.
- E03 P2 (Q,E) CSV exports formatted strings ("12.0K"), no UTF-8 BOM.
- E04 P2 (S,E) `table()` puts series and category names into innerHTML.
- E05 P2 (S,E) `el`, `card`, `init`, `kpi`, `tiles` put text fields into innerHTML; `progress` is not coerced or clamped.
- E06 P3 (S) CSV formula guard misses leading `-`, tab, CR.
- E07 P1 (E) One throwing `option` or `render` stops all later redraws; no per-card error handling.
- E08 P1 (M,A,P,E,Q) `render` has no cleanup hook, so redraw leaks timers and Leaflet maps (root of G01, G02).
- E09 P3 (E) Open data table is stale after `DB.redraw()` or theme toggle.
- E10 P3 (E) Dataset-driven charts get an empty data table.
- E11 P2 (E) `sparkline`/`kpi` fail on [], one value, NaN, very large arrays.
- E12 P2 (E) `fmt` mishandles null, undefined, Infinity, 999999, 1e9, -0.
- E13 P2 (E) `kpi` prints NaN or long-float deltas; zero delta with good:false is red.
- E14 P2 (M) Mobile sidebar is off screen but tabbable; Menu has no aria-expanded; Escape does not close it.
- E15 P2 (M) Full-screen card has no dialog semantics, inert background or focus restore.
- E16 P3 (Q) One Escape closes both search palette and full-screen card.
- E17 P2 (M) Text contrast below 4.5:1 for links, active nav and danger text; white labels on light series fills.
- E18 P3 (M) No ECharts `aria`, unnamed SVGs and meters, search palette lacks listbox roles.
- E19 P3 (E,M) Copy link fails silently or throws; catalog.js loader has no onerror and can load twice.
- E20 P3 (E) Reduced motion: ECharts still animates, smooth scroll remains.
- E21 P3 (E) No print stylesheet.
- E22 P2 (E) Hover tools cover card titles.
- E23 P3 (E) Long unbroken titles or values overflow cards.
- E24 P2 (A) "Sample data" pill cannot be removed without editing shared code.
- E25 P3 (A) `sidebar()` duplicates a group heading when a page is appended to PAGES.
- E26 P4 (M) Unused `s.rows`, `s.grid`, and unused imports in pages.

## Tools, packaging, docs
- T01 P2 (A) build-index.js indexes `DB.init` as a card: 19 phantom entries with dead anchors.
- T02 P2 (Q,M) `aov` and `churn` cards on page 01 missing from the catalog.
- T03 P2 (A) build-index.js silently drops differently formatted cards and unknown tags; hard-coded special cases.
- T04 P2 (A) Following AGENTS.md to copy a page gives dead sidebar and search links and no make-previews.js.
- T05 P3 (A,M) AGENTS.md and README overstate (data table on every card) or disagree on steps.
- T06 P4 (S) make-previews.js leaves temp Chrome profiles and has no timeout.
- T07 P3 (S) Font subset naming and OFL notice differ from upstream IBM Plex.
- T08 P3 (S) Page 08 tiles may be blocked from file://; tiles reveal viewed area (undocumented).
- T09 P4 (P) assets/world.js could be half the size by rounding coordinates.

## Pages
- G01 P1 (P,Q,E,M) 08: Leaflet maps and GPS interval multiply on theme toggle.
- G02 P1 (P,Q,E,M) 09: circular progress intervals multiply on theme toggle.
- G03 P2 (Q,M) Data regenerates on theme or filter change: series()/gauss() inside render/option (01,05,09,12-16,19).
- G04 P1 (Q) 02: drill-down ignores region filter.
- G05 P1 (Q) 02: drill-down picks the wrong product when a legend item is hidden.
- G06 P3 (A) 02: drill-back depends on `linked[2]`.
- G07 P2 (Q,M) 01: region filter affects only some cards; narrative "10 of 12 months" is false.
- G08 P2 (Q,M) 02: subtitle overstates cross-filtering.
- G09 P2 (Q) 13: cost per lead $38 vs 67; scorecard spend 598 vs chart 1,004.
- G10 P2 (Q) 19: incident log SEV1 disagrees with severity chart.
- G11 P2 (Q,M) 18: Partner API has no status, vanishes under filters; count 6 vs 5.
- G12 P3 (Q) 17: headline "14 below reorder point" vs 3 listed.
- G13 P2 (M,Q) 16: "4h target" line drawn mid-bin.
- G14 P2 (M) Card tags claim behaviour the card lacks (02 Stacked Area, Drill-Through; 16, 19 Real-Time; 16, 17 Interactive Data Grid; 19 Anomaly Detection, Calendar Heatmap; 03 Linked Charts, Data Brushing).
- G15 P2 (M,Q) Clickable rows/headers not keyboard operable; focus lost after redraw (10, 06, 12, 13, 19).
- G16 P2 (M) Chart click actions are mouse-only (02, 06).
- G17 P2 (Q) Theme toggle discards drill-down, expanded rows and detail views (02, 06, 10).
- G18 P3 (Q,E) 03: date picker and range buttons stay out of sync.
- G19 P3 (Q) 10: search matches across rep and product boundary.
- G20 P3 (Q) 09: live chart time labels imply 1 s steps, updates are 1.5 s.
- G21 P3 (S) Custom tooltip formatters, page tables and Leaflet tooltips interpolate names unescaped.
- G22 P3 (M,A) Hard-coded hex series colours; 01 and 03 hand-roll filters instead of DB.range.
- G23 P3 (M) 11: design page padding and dark colours disagree with style.css.
- G24 P3 (M) Selection shown by colour or opacity only (02, 13).
- G25 P2 (P) 07: slow load (~4.7 s), ~1.2 s theme toggle, flow-map animation uses CPU off screen.
- G26 P3 (P) 07: globe drag below 30 fps in headless.
