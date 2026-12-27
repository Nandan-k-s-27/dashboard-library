# Executive overview (01-executive)

One headline number, KPIs, scorecard.

- Fits: company or product overview, leadership or board summary, monthly business review
- Answers: Are we on plan? Which one number matters most? Which department needs attention?
- Data it needs: a headline measure by month with its target; a few KPIs with their previous value; scores by department
- Live page: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/01-executive.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/01-executive.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Revenue, year to date (`hero`) | 6 | 150 | custom `render` | KPI Cards, Executive Summary, Delta Indicators, Trend Indicators, Sparkline, Bento Grid, Visual Hierarchy |
| 2 | Orders (`orders`) | 2 | 150 | custom `render` | Metric Cards, Delta Indicators, Sparkline, Card-Based Layout |
| 3 | Average order value (`aov`) | 2 | 150 | custom `render` | Metric Cards, Delta Indicators, Sparkline, Card-Based Layout |
| 4 | Churn rate (`churn`) | 2 | 150 | custom `render` | Metric Cards, Delta Indicators, Sparkline, Card-Based Layout |
| 5 | Revenue vs target (`target`) | 8 | 260 | ECharts `option` | Line Chart, Target vs Actual, Hover Tooltips, Threshold Lines, Chart Annotations |
| 6 | Revenue mix (`mix`) | 4 | 260 | ECharts `option` | Donut Chart, Interactive Legends |
| 7 | Department scorecard (`bullet`) | 6 | 240 | ECharts `option` | Bullet Chart, Scorecards, Target vs Actual |
| 8 | Variance to budget (`variance`) | 6 | 240 | ECharts `option` | Bar Chart, Variance Indicators |
| 9 | This quarter vs last (`compare`) | 12 | 90 | custom `render` | Comparison Cards, Progress Indicators, Modular Layout |

## Cards

### Revenue, year to date

- Use: The single number the reader came for.
- Avoid: More than one hero per screen.
- Design: Largest type on the page, top-left, twice the width of other tiles.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#hero

### Orders

- Use: A current value plus its direction.
- Avoid: Arrows without saying what they compare to.
- Design: Arrow color means good or bad, not up or down: rising churn is red.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#orders

### Average order value

- Use: A current value plus its direction.
- Avoid: Arrows without saying what they compare to.
- Design: Arrow color means good or bad, not up or down: rising churn is red.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#aov

### Churn rate

- Use: A current value plus its direction.
- Avoid: Arrows without saying what they compare to.
- Design: Arrow color means good or bad, not up or down: rising churn is red.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#churn

### Revenue vs target

- Shows: Monthly, $K
- Use: Trend over time against a plan.
- Avoid: Two y-axes. Both series here share one scale.
- Design: Actual is solid and coloured; plan is grey and dashed so it recedes.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#target

### Revenue mix

- Shows: Share of total
- Use: Part-to-whole with 6 slices or fewer.
- Avoid: Comparing close values. Use bars for that.
- Design: Total sits in the hole; 2px surface gap separates slices.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#mix

### Department scorecard

- Shows: All regions. Actual bar, target tick, shaded bands = poor / ok / good
- Use: Many actual-vs-target pairs in little space.
- Avoid: A row of dials saying the same thing.
- Design: Bands are greys so only the actual carries colour.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#bullet

### Variance to budget

- Shows: All regions, $K above or below, by cost line
- Use: Showing over and under around zero.
- Avoid: Rainbow colours; direction is the only message.
- Design: Diverging pair: blue under budget, red over. Sorted by size.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#variance

### This quarter vs last

- Shows: All regions
- Use: Before and after for a few headline measures.
- Avoid: Making the reader subtract.
- Design: Equal-width tiles, same internal order: name, now, before, progress.
- Link: https://dashboard-library-psi.vercel.app/dashboards/01-executive.html#compare
