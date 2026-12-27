# Real-time operations (09-operations)

Gauges, live lines, calendar.

- Fits: live monitoring, IoT sensors, server or factory status, job queues
- Answers: Is everything healthy right now? What is near its limit? Which days had incidents?
- Data it needs: a stream of timestamped readings with limits; status per service; event counts per day
- Live page: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/09-operations.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/09-operations.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Gauge: CPU load (`gauge`) | 3 | 220 | ECharts `option` | Gauge Chart, Real-Time Monitoring, Micro Interactions |
| 2 | Radial gauge: uptime SLA (`radial`) | 3 | 220 | ECharts `option` | Radial Gauge, Target vs Actual |
| 3 | Circular progress: daily jobs (`circular`) | 3 | 220 | custom `render` | Circular Progress, Progress Indicators |
| 4 | Progress: capacity by cluster (`progress`) | 3 | 220 | custom `render` | Progress Indicators |
| 5 | Requests per second (`rps`) | 6 | 220 | ECharts `option` | Line Chart, Real-Time Monitoring, Threshold Lines, Time-Series Analysis |
| 6 | Latency p95 (ms) (`latency`) | 6 | 220 | ECharts `option` | Line Chart, Real-Time Monitoring, Threshold Lines, Time-Series Analysis |
| 7 | Calendar heatmap: incidents per day, 2026 (`calendar`) | 12 | 170 | ECharts `option` | Calendar Heatmap, Heatmap |
| 8 | Service status (`status`) | 8 | auto | custom `render` | Scorecards, Trend Indicators, Sparkline, Variance Indicators |
| 9 | Skeleton loading (`skeleton`) | 4 | auto | custom `render` | Skeleton Loading, Micro Interactions |

## Cards

### Gauge: CPU load

- Use: One reading against safe zones.
- Avoid: A wall of gauges; a bullet chart is denser.
- Design: Zones are status colours with numbers on the axis.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#gauge

### Radial gauge: uptime SLA

- Use: Progress toward one target.
- Avoid: A wall of gauges; a bullet chart is denser.
- Design: Single arc, value in the middle.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#radial

### Circular progress: daily jobs

- Use: Completion of a fixed total.
- Avoid: Values above 100%.
- Design: Track is a light step of the fill hue.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#circular

### Progress: capacity by cluster

- Use: Several meters compared.
- Avoid: Colour alone for warnings.
- Design: Icon and word appear past 80%.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#progress

### Requests per second

- Use: The last few minutes of a signal.
- Avoid: Animating so much that values cannot be read.
- Design: Window slides; y-axis stays fixed so movement is honest.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#rps

### Latency p95 (ms)

- Use: The last few minutes of a signal.
- Avoid: Animating so much that values cannot be read.
- Design: Window slides; y-axis stays fixed so movement is honest.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#latency

### Calendar heatmap: incidents per day, 2026

- Use: Weekday and seasonal patterns.
- Avoid: Short date ranges.
- Design: One hue, 2px gaps between days.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#calendar

### Service status

- Use: Many services, one row each.
- Avoid: Colour-only status dots.
- Design: Dot plus word; sparkline beside the number.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#status

### Skeleton loading

- Use: First load, to hold the layout.
- Avoid: Flashing skeletons on every refresh.
- Design: Placeholder has the same shape as the content, so nothing jumps.
- Link: https://dashboard-library-psi.vercel.app/dashboards/09-operations.html#skeleton
