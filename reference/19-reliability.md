# Service reliability (19-reliability)

Uptime, incidents, error budgets.

- Fits: SRE, uptime, incidents, API performance, DevOps
- Answers: Did we meet the objective? How much error budget is left? How slow is the slowest request?
- Data it needs: availability by day; incidents with severity and duration; request latencies
- Live page: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/19-reliability.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/19-reliability.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`sr-summary`) | 12 | auto | custom `render` | KPI Cards, Delta Indicators |
| 2 | Uptime, last 60 days (`uptime`) | 8 | auto | custom `render` | Hover Tooltips |
| 3 | Error budget remaining (`budget`) | 4 | auto | custom `render` | Progress Indicators, Variance Indicators, Scorecards |
| 4 | Incidents by severity (`incidents`) | 6 | 260 | ECharts `option` | Stacked Chart, Column Chart, Interactive Legends |
| 5 | Latency percentiles (`latency`) | 6 | 260 | ECharts `option` | Line Chart, Threshold Lines, Chart Annotations |
| 6 | Recent incidents (`log`) | 12 | auto | custom `render` | Expandable Rows, Interactive Data Grid, Drill-Down |

## Cards

### Headline numbers

- Use: Availability and recovery at a glance.
- Avoid: Rounding 99.95% up to 100%.
- Design: Fewer incidents and faster recovery are green.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#sr-summary

### Uptime, last 60 days

- Shows: One block per day; hover for detail
- Use: A status history people can scan.
- Avoid: A line chart of a value that is almost always 100.
- Design: Bad days are taller as well as coloured.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#uptime

### Error budget remaining

- Shows: Allowed downtime not yet used
- Use: Deciding whether to ship or to stabilise.
- Avoid: Showing availability without the target.
- Design: Label says what to do when the budget is low.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#budget

### Incidents by severity

- Use: Count and seriousness over time.
- Avoid: Treating severity as unrelated categories.
- Design: Ordered ramp: stronger is more severe.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#incidents

### Latency percentiles

- Shows: Milliseconds, last 24 hours
- Use: Typical and worst-case experience together.
- Avoid: Averaging percentiles across hosts.
- Design: The spike is annotated where it happened.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#latency

### Recent incidents

- Shows: Click a row for the cause
- Use: From a count to what actually happened.
- Avoid: Blaming a person in the cause field.
- Design: Cause and fix stay one click away.
- Link: https://dashboard-library-psi.vercel.app/dashboards/19-reliability.html#log
