# Post-fix audit: dashboards and tests

Checked against the pre-fix snapshot, by separate browser scripts, screenshots and the suite.

## Test totals
- `node tests/run.js`: 153 tests, 153 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo, 2242 s (about 37 min).
- `tests/pages.test.js` against the pre-fix snapshot: 57 tests, 2 pass, 55 fail. The 2 that pass (G05 with Audio hidden, G06) describe behaviour the old code already had.

## Verdicts
| ID | Verdict | Note |
|---|---|---|
| G01-G04 | PASS | G03: only the live cards on 09 change on theme toggle |
| G05 | PASS | a hidden legend series returns after drill-back (same before the fix) |
| G06-G11 | PASS | |
| G12 | none | finding was rejected |
| G13-G16 | PASS | |
| G17 | PASS | for the listed cards; sunburst still loses its drill, see D1 |
| G18-G24 | PASS | |
| G25 | PASS | timing margin is small, see T1 |
| G26 | PASS | |
| G-N01, G-N02, G-N03 | PASS | |

Sample numbers on 12, 13, 18 and 19 agree with each other, except D4 and D5.

## Open defects
| # | Sev | Evidence | Suggested fix |
|---|---|---|---|
| D1 | P3 | 06 sunburst: click a sector (view root "Operations"), toggle theme, view root is "" | keep the node id on `sunburstrootnode` and dispatch `sunburstRootToNode` in `after`, as for the treemap |
| D2 | P3 | `assets/previews/*.png` are older than the page edits; the gallery thumbnail for marketing shows $38 cost per lead, the page shows $67 | run `node tools/make-previews.js` |
| D3 | P3, older | 04 pie labels are cut to "..." and "3" at 1400px, both themes | smaller radius or wider label box |
| D4 | P4 | 18: "Budget used 57%" tile, but the table now averages 47% after the 0% Partner API row | update the tile or state that it excludes unstarted projects |
| D5 | P4 | 13: campaign CAC is $90-420, spend / customers is about $636 | raise CAC values or say campaigns are a subset |
| D6 | P4, older | 02 Pareto x labels overlap at 390px | rotate or thin the labels |

## Test weaknesses
- T1: G25 times the theme toggle only at load; one run here took 992 ms against a 1000 ms limit, and 1010-1216 ms after scrolling.
- G25 idle CPU compares two noisy readings and can pass while both are high.
- G17 does not cover the sunburst. G10 does not check log dates. G21 checks five formatters, not `innerHTML` output. G22 only asserts that colours differ between themes.
