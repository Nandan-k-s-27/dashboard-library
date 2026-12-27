# Engineering report: dashboard library audit

Final verdict: **APPROVED WITH RISKS**

## Executive summary
- **Health:** 159 of 159 tests pass on the final working tree. The tree is not committed.
- **Architecture:** unchanged (static pages, one shared engine). The engine gained `DB.esc`, a cleanup return from `render`, per-card error handling, a `table` override, `lazy` cards and `sample:false`.
- **Security:** names and data reaching HTML are escaped, and CSV export guards formula prefixes. There is no backend, login or database, so those checks do not apply.
- **Performance:** off-screen charts are built late or paused. The geography page's theme toggle still takes about 1 s.
- **Testing:** there were no tests before. There is now a suite run by `node tests/run.js` (Node built-ins and an installed Chrome).

## Issue summary
| | P0 | P1 | P2 | P3 | P4 | Total |
|---|---|---|---|---|---|---|
| Confirmed by validation | 0 | 2 | 20 | 29 | 12 | 63 |

- 2 findings rejected: T08 (map tiles load from local files; a privacy note was added) and G12.
- All 63 confirmed findings have a fix in the working tree.
- The post-fix audits found more defects, listed below.

Per-issue description, root cause, reproduction and severity are in [validated-engine.md](validated-engine.md) (E, T and its N01) and [validated-pages.md](validated-pages.md) (G, N01 to N03). Tests in `tests/` are named by issue ID. Audit verdicts are in [audit-engine.md](audit-engine.md) and [audit-pages.md](audit-pages.md).

### The two P1 issues
| ID | Root cause | Fix | Test |
|---|---|---|---|
| E01 | The data table assumed every series is category-based | Table rows built per series type, with page overrides | `E01 ...` |
| N01 (engine) | `charts.forEach(draw)` passed the array index as the "keep instance" flag | Pass only the card | `E-N01 ...` |

### Found after the first fix round
| ID | Sev | Problem | Status |
|---|---|---|---|
| A1 | P3 | Console error from a paint left pending on a disposed chart | Fixed, tested |
| A2 | P2 | Off-screen charts printed blank after a redraw | Fixed, tested |
| A3 | P2 | Gantt table lost "Start week" | Fixed, tested |
| A4 | P3 | Opening the phone menu did not move focus into it | Fixed, tested |
| A6 | P4 | Docs on escaping and catalog, indexer on data scripts, meter names | Fixed in part (see risks) |
| A7 | P2 | The A2 fix removed the flow map's moving arrows | Fixed, tested |
| A8 (D3) | P3 | Pie labels clipped on the customer page | Fixed, no dedicated test |
| D1 | P3 | Sunburst drill level lost on theme change | Fixed, tested |
| D2 | P3 | Gallery previews out of date | Regenerated |
| D4 | P4 | "Budget used" tile disagreed with its table | Fixed |
| D6 | P4 | Pareto labels overlapped at phone width | Fixed |

The last changes (A7, A8 and the stronger A1 test) use the auditor's proposed fixes. They passed the suite but were not audited again after being applied.

## Code changes
- **Files:** `assets/core.js`, `assets/style.css`, `index.html`, the dashboard pages, `tools/`, `AGENTS.md`, `README.md`, `assets/world.js` (rounded coordinates), `assets/catalog.js` (rebuilt, 134 cards), `tests/` (new), `docs/audit/` (new). The working tree also holds the earlier, uncommitted redesign.
- **Dependencies:** none added. The bundled IBM Plex fonts were replaced with IBM's unmodified files and licence; `assets/fonts.css` grew from 95 KB to 272 KB.

## Test results
| Run | Tests | Pass | Fail |
|---|---|---|---|
| Baseline (before fixes, first 153 tests) | 153 | 44 | 109 |
| Final | 159 | 159 | 0 |

No tests were skipped. Code coverage was not measured.

## Remaining risks
**Open**
- A5 (P3): the geography page's theme toggle takes about 1 to 2 s on a loaded machine, so the G25 timing test can fail there.
- D5 (P4): marketing campaign acquisition cost ($90 to $420) does not reconcile with total spend per customer. Sample data only.
- The indexer skips cards that a page creates later from a timer or load event.
- The pareto chart picks its label layout when drawn, so resizing keeps the old one until a redraw.

**Sample values invented to make figures agree** (check them): reliability page severity series, log dates and uptime bad days; Partner API as "On track", 0% complete; finance monthly flows and forecast.

**Not tested**
- Firefox, Safari, real touch devices, a real GPU, a screen reader and live map tiles.
- `tools/make-world.js` was not run, because it needs npm packages.
- Some tests check only part of their issue (E08, E18, E22, G10, G14 to G17, G21, G22, T04, T07, T09).

**Next steps**
1. Review the diff, then commit and push if wanted. `docs/audit/` would become public with it.
2. Add CI that runs `node tests/run.js`.
