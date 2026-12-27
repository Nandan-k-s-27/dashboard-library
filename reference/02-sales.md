# Sales performance (02-sales)

Cross-filtering bars, waterfall, Pareto.

- Fits: sales, revenue, e-commerce, retail, orders, CRM pipeline
- Answers: Which region, product or seller drives revenue? What moved profit? What causes most complaints?
- Data it needs: orders or deals with date, region, product, seller, amount and stage; costs for a profit bridge; complaint causes
- Live page: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/02-sales.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/02-sales.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Sales by region (`region`) | 4 | 250 | ECharts `option` | Column Chart, Cross-Filtering, Linked Charts |
| 2 | Grouped: product by half-year (`grouped`) | 4 | 250 | ECharts `option` | Grouped Chart, Interactive Legends |
| 3 | Top sellers (`ranking`) | 4 | 250 | custom `render` | Ranking Cards |
| 4 | Stacked columns: monthly composition (`stacked`) | 8 | 280 | ECharts `option` | Stacked Chart, Drill-Down |
| 5 | Profit bridge (`waterfall`) | 4 | 280 | ECharts `option` | Waterfall Chart |
| 6 | Pareto: complaint causes (`pareto`) | 6 | 280 | ECharts `option` | Pareto Chart, Threshold Lines |
| 7 | Sales pipeline (`funnel`) | 3 | 280 | ECharts `option` | Funnel Chart |
| 8 | Slope: 2024 → 2025 (`slope`) | 3 | 280 | ECharts `option` | Slope Chart |
| 9 | Bump chart: brand rank by quarter (`bump`) | 6 | 280 | ECharts `option` | Bump Chart |
| 10 | Marimekko: segment size and mix (`marimekko`) | 6 | 280 | ECharts `option` | Marimekko Chart |

## Cards

### Sales by region

- Shows: Click a bar to filter
- Use: Comparing a few categories; also a visual filter.
- Avoid: A different colour per bar. One measure, one colour.
- Design: Selected bar stays solid, others fade.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#region

### Grouped: product by half-year

- Use: Comparing 2 or 3 series within each category.
- Avoid: More than 3 bars per group.
- Design: 2px gap between neighbours; legend top-left.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#grouped

### Top sellers

- Shows: Ranking with change in position
- Use: Named leaders, where exact order matters.
- Avoid: Ranking more than about 10.
- Design: Rank, name, inline meter, value: the eye scans one column at a time.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#ranking

### Stacked columns: monthly composition

- Use: Total and its composition over time.
- Avoid: Comparing middle segments precisely; their baseline floats.
- Design: 2px surface gap between segments. Click a segment to drill into that month by region.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#stacked

### Profit bridge

- Shows: How revenue becomes profit, $K
- Use: Explaining how a start value turns into an end value.
- Avoid: More than about 8 steps.
- Design: Gains blue, losses red, totals grey.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#waterfall

### Pareto: complaint causes

- Shows: Cumulative share labelled on each bar; dashed line marks the 80% cut
- Use: Finding the few causes behind most of the problem.
- Avoid: The classic second y-axis. Both are expressed here in percent.
- Design: Bars and cumulative line share one 0 to 100 scale.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#pareto

### Sales pipeline

- Use: Drop-off through ordered stages.
- Avoid: Stages that are not sequential.
- Design: One hue, stronger = later stage (ordinal ramp).
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#funnel

### Slope: 2024 → 2025

- Shows: Market share %
- Use: Change between exactly two points in time.
- Avoid: Many crossing lines of similar value.
- Design: Name and value at both ends; no y-axis needed.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#slope

### Bump chart: brand rank by quarter

- Use: How ranking order changes over time.
- Avoid: When the size of the gaps matters.
- Design: Axis inverted so rank 1 is on top; labels at line ends.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#bump

### Marimekko: segment size and mix

- Shows: Column width = market size, height = product share
- Use: Two part-to-whole questions at once.
- Avoid: Readers who need exact comparisons.
- Design: Surface-coloured 2px borders; labels only where they fit.
- Link: https://dashboard-library-psi.vercel.app/dashboards/02-sales.html#marimekko
