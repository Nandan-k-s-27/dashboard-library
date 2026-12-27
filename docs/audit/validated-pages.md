# Validated page findings (G##)

Independent validation: code read plus headless Chrome over file:// with http(s) blocked. All data is hard-coded sample data; severity reflects that.
Paths are under `dashboards/`. "Test" means the regression check a fix needs.

## G01 CONFIRMED, P2 (was P1)
- Where: 08-logistics.html:13 (`gps`), and `map()` at :6.
- Cause: the stop check tests `el.firstChild.isConnected`, which is the new map after a redraw. `owned` is declared and never used. `map.remove()` is never called.
- Repro: toggle theme 4 times. Live intervals 1 → 5. Expected 1.
- Impact: CPU and memory grow per toggle. Orphaned timers drive detached maps (not visible). Agents copy the pattern.
- Fix: `const owned=el.firstChild` before the timer; in the tick, `if(!owned.isConnected){clearInterval(timer);m.remove();return;}`. The other maps also need removal (engine cleanup hook, E08).
- Test: 1 live interval after N toggles; old Leaflet maps removed.

## G02 CONFIRMED, P2 (was P1)
- Where: 09-operations.html:15 (`circular`).
- Cause: `el.querySelector('.a')` finds the new SVG, so old timers never stop. Each holds its own `p`.
- Repro: toggle 4 times. Intervals 2 → 6. Expected 2. All circular timers write the same text, so the percentage jumps back and forth.
- Fix: capture `const a=el.querySelector('.a')`; stop when `!a.isConnected`; write to captured nodes.
- Test: interval count stable; value never decreases except on wrap.

## G03 CONFIRMED, P2
- Where: `DB.series/int/rnd/gauss` called inside render/option: 01:15, 05 `bubble` (:31) and `parallel` (:38), 09 `status`/`skeleton`, 12–16 and 19 headline tiles.
- Cause: the seeded stream advances on every redraw.
- Repro: toggle theme. Sparklines differ on 01, 09, 12, 13, 14, 15, 16, 19; bubble and parallel data differ on 05. Region button on 01 also changes the `aov` sparkline.
- Expected: same data. Impact: the charts look fabricated or live when nothing changed.
- Fix: generate once at module level. Add the rule to AGENTS.md.
- Test: series and polyline points identical before and after toggle and filter.

## G04 CONFIRMED, P2 (was P1)
- Where: 02-sales.html:32 (drill).
- Cause: drill data is `regions.map(...)data[r][p][m]`, ignoring `pick`.
- Repro: filter North, click Phones/Mar. All four regions show (46, 63, 68, 45). Expected: North only, or North highlighted with the others faded.
- Fix: use `rs()` for the drill categories and data, or fade non-picked regions.
- Test: drill under each region filter.

## G05 CONFIRMED, P2 (was P1)
- Where: 02-sales.html:31.
- Cause: the hit test sums all products, including legend-hidden ones.
- Repro: hide Laptops, click the Phones segment for Mar. Title reads "Laptops · Mar by region". Expected Phones.
- Fix: skip products where `c.getOption().legend[0].selected[name]===false`, or use the series click event's `seriesIndex`/`dataIndex`.
- Test: drill with each single series hidden.

## G06 CONFIRMED (fragility only), P4 (was P3)
- Where: 02-sales.html:28.
- Cause: `linked[2]` assumes card order. Drill-back works today.
- Fix: keep `const stacked=add(...)` and call `stacked.redraw()`.
- Test: drill, click back, series restored.

## G07 CONFIRMED, P2
- Where: 01-executive.html:5-6, :12, `bullet` (:27), `variance`, `compare`.
- Repro: pick North. Hero, orders, target and donut total scale; bullet, variance and compare do not change. Actual beats plan in 12 of 12 months, text says "10 of 12". (AOV and churn staying put is reasonable.)
- Fix: label the unfiltered cards "All regions" (or scale them); compute the sentence from `rev` and `plan`.
- Test: narrative count equals computed count.

## G08 CONFIRMED, P3 (was P2)
- Where: 02-sales.html:3 (`sub`).
- Cause: "cross-filter the page", but only region, grouped and stacked listen.
- Fix: change the subtitle to name the three charts.
- Test: text matches the linked cards.

## G09 CONFIRMED, P2
- Where: 13-marketing.html:8 and :27.
- Repro: headline cost per lead $38; table says 67 blended (598000/8940 = 66.9, so the table is right). Table spend total 598; spend chart sums to 1,004.
- Fix: set headline to $67; make the spend series total the table's per-channel figures (or label the periods).
- Test: headline = table total / leads; chart 12-month total = table total.

## G10 CONFIRMED, P3 (was P2)
- Where: 19-reliability.html:7, :15, :23.
- Repro: SEV1 months are Jan, May, Jun, Jul only; the "Recent incidents" list is led by a SEV1. The log has no dates, so this half is weak. Stronger: headline "Incidents 7" while Dec in the chart totals 8.
- Fix: hard-code `sev` so its last month matches the headline and log; add dates to the log.
- Test: last-month total equals headline; log severities present in that window.

## G11 CONFIRMED, P2
- Where: 18-projects.html:9-10 and the `portfolio` rows.
- Cause: "Partner API" has no `health` entry and no table row.
- Repro: All shows 6 gantt rows and 5 table rows; no status button ever shows Partner API. Headline says 6 active.
- Fix: add its health and a table row.
- Test: sum of the three filtered views = 6.

## G12 REJECTED (not a defect)
- 17-inventory.html:7. "14 below reorder point" is an inventory-wide headline; the chart is a 7-item selection with 3 low. Nothing states the chart is the full list. Optional polish: subtitle "Selected items".

## G13 CONFIRMED, P3 (was P2)
- Where: 16-support.html:15.
- Cause: `xAxis:3` is the centre of the "2-4h" category. 3.5 does not work: it rounds to bin 4.
- Repro: screenshot shows the line through the middle of the 2-4h bar. Expected: between 2-4h and 4-8h.
- Fix: hidden second value xAxis (0-6) with an empty line series carrying `markLine {xAxis:4}`.
- Test: line pixel = midpoint of bin 3 and bin 4 centres.

## G14 CONFIRMED in part, P3 (was P2)
- Upheld: 02 `stacked` "Stacked Area" (columns only) and "Drill-Through" (no records); 16/19 "Real-Time Monitoring" on static cards (16:5, 19:5, 19 `uptime`); 16 `atrisk` and 17 `inbound` "Interactive Data Grid" (no sort or row action); 19 "Calendar Heatmap" on a status strip; 19 "Anomaly Detection" (only a max pin and SLO line).
- Weak: 03 "Linked Charts" (only the shared range filter).
- Rejected part: 03 "Data Brushing" works; brushing highlights the selected candles.
- Impact: catalog search sends agents to examples that do not show the technique.
- Fix: remove the tags and rebuild assets/catalog.js.
- Test: tag list per card reviewed against behaviour; catalog regenerated.

## G15 CONFIRMED, P2
- Where: 10-datagrid.html:14, :17; 12:14; 13:28; 19 `log`:27. 06:30 is partly fine.
- Repro: Enter on a sortable header (10) or row (12, 13, 19) leaves focus on BODY. Grid rows on 10 have no tabindex, so expanding is mouse-only. No row exposes a button role or aria-expanded; Space does nothing. 06 keeps focus.
- Fix: a real `<button>` in the first cell with `aria-expanded`; after redraw, refocus by data key.
- Test: keyboard expand and sort; focus stays on the same control.

## G16 CONFIRMED, P3 (was P2)
- Where: 02 `region`/`stacked` clicks; 06 treemap, sunburst, decision tree.
- Repro: nothing focusable inside the chart bodies; the 02 filter button can only clear.
- Fix: a region segmented control on 02 (`DB.range`); note the 06 tables as the keyboard path.
- Test: set and clear the 02 filter by keyboard.

## G17 CONFIRMED, P3 (was P2)
- Where: core `draw`/`redraw`; 02:30-32, 06 `htable`, 06 `treemap`, 10:20.
- Repro: theme toggle drops the 02 drill, 06 expanded rows, 10 detail view. Correction: 10 expanded rows do survive; 12 and 19 too (state held outside render).
- Fix: keep drill/expanded/detail state in page variables and apply it in option/render.
- Test: state equal before and after toggle.

## G18 CONFIRMED, P3
- Where: 03-markets.html:9-10.
- Repro: pick 2026-07-01: 150 points shown, "90D" still pressed. Then click 30D: date box still reads 01-07-2026.
- Fix: date change clears `aria-pressed`; range click sets or clears the date.
- Test: at most one control claims the range.

## G19 CONFIRMED, P4 (was P3)
- Where: 10-datagrid.html:9.
- Repro: search "saud" matches "Ines" + "Audio". Expected no rows.
- Fix: match `rep` and `product` separately (or join with a newline).
- Test: "saud" returns 0 rows.

## G20 CONFIRMED, P4 (was P3)
- Where: 09-operations.html:20.
- Repro: labels end -3s, -2s, -1s; ticks are 1.5 s, so the window is 90 s, not 60.
- Fix: label `-(n-i)*1.5`s.
- Test: first label -90s.

## G21 CONFIRMED (hardening, not exploitable), P3
- Where: custom HTML formatters (02 marimekko, 07, 09 calendar, 13, 17, 05); innerHTML tables (10, 18, 19); Leaflet `bindTooltip` (08).
- Repro: marimekko formatter given name `<img src=x>` returns it raw. No page takes outside input into these paths today.
- Fix: a `DB.esc` helper used where names are interpolated; state in AGENTS.md that real data must be escaped.
- Test: a markup-bearing name renders as text.

## G22 CONFIRMED, P3
- Where: 02-sales.html:43 funnel `color:[...]`, 08 map colours, 14 retention ramp, 19:18 severity; 01:5-6 and 03:8-10 hand-built filters.
- Cause: literal hex bypasses theme tokens (funnel and ramps do not change in dark mode).
- Fix: use `t.q`/`t.s`; use `DB.range` on 01 and 03. Leaflet overlays over light tiles may stay literal.
- Test: chart colours change with theme where tokens differ.

## G23 CONFIRMED, P3
- Where: 11-design.html:11 and :18.
- Repro: page says card padding 16px; computed padding is 20px (gap 16px). Dark sample uses #191919/#efefef; tokens are #16191f/#eceef2.
- Fix: correct the spacing row; use the token values.
- Test: stated values equal computed styles.

## G24 CONFIRMED in part, P4 (was P3)
- Upheld: 13 selected scorecard row is a background wash with no `aria-selected`/`aria-pressed`.
- Rejected part: 02 is not opacity-only; the filter button reads "Filter: North ✕".
- Fix: mark the row name with "✓" and set `aria-pressed` on its button (with G15).
- Test: selection exposed in text and ARIA.

## G25 CONFIRMED, P3 (was P2)
- Where: 07-geo.html (all maps built at load; `flowmap` :31).
- Measured: load event 4.6-5.0 s; theme toggle 1.2-2.0 s blocking; flow map off screen 21% CPU vs 6% without it.
- Fix: create charts when first near the viewport; pause the flow effect with IntersectionObserver.
- Test: off-screen idle CPU near baseline; toggle time budget.

## G26 CONFIRMED (headless only), P4 (was P3)
- Where: 07-geo.html `globe` (:37-45).
- Measured: 60 drag moves took 4.6 s; frame p90 70 ms (median 16 ms). Software rendering; not checked on a GPU.
- Fix: draw at most once per `requestAnimationFrame`.
- Test: one draw per frame during drag.

# New findings

## N01 P3: finance cash story contradicts itself
- 12-finance.html:7, :23, `cashbridge`, `inout`.
- "Money in vs out" nets about +857K over 12 months and P&L shows profit; the runway chart actuals fall 6100 → 5385 and forecast to 3350; the quarter bridge rises 5200 → 5385 with about 4.6M collections against about 1.5M "money in" for 3 months.
- Fix: hard-code `income`/`spend` and the runway actuals to agree with the bridge. Test: quarter in minus out equals closing minus opening.

## N02 P4: forecast history is not the same hue as the forecast
- 03-markets.html:30. `Actual` has no `color`, so it takes palette slot 3 (green); forecast and band are blue. The card's design note says same hue.
- Fix: `color:t.s[0]` on Actual. Test: both series same colour.

## N03 P4: calendar "weekend" dip lands on Wednesday and Thursday
- 09-operations.html:24. `(i%7)%6` assumes day 0 is a Sunday; 1 Jan 2026 is a Thursday. Mean incidents: Wed 2.3, Thu 1.7, others about 8.
- Fix: derive weekday with `getUTCDay()`. Test: low days are Sat and Sun.

# Counts
G01-G26: 25 CONFIRMED (G14 and G24 in part), 1 REJECTED (G12), 0 DUPLICATE. 3 new (N01-N03).
Confirmed by severity: P0 0, P1 0, P2 9, P3 11, P4 5.
