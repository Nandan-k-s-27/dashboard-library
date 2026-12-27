# Product & SaaS metrics (14-product)

Recurring revenue, retention, adoption.

- Fits: SaaS, subscriptions, app usage, membership
- Answers: Is recurring revenue growing? Do users come back? Which features get used?
- Data it needs: subscriptions with plan and amount; daily and monthly active users; sign-up cohort; feature events
- Live page: https://dashboard-library-psi.vercel.app/dashboards/14-product.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/14-product.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/14-product.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`pd-summary`) | 12 | auto | custom `render` | KPI Cards, Metric Cards, Delta Indicators, Sparkline |
| 2 | MRR movement (`mrr`) | 8 | 300 | ECharts `option` | Diverging Bar Chart, Stacked Chart, Interactive Legends |
| 3 | Accounts by plan (`plans`) | 4 | 300 | ECharts `option` | Donut Chart |
| 4 | Daily vs monthly active users (`active`) | 6 | 280 | ECharts `option` | Area Chart, Time-Series Analysis, Zoom and Pan |
| 5 | Retention by sign-up month (`retention`) | 6 | 280 | ECharts `option` | Cohort Analysis, Retention Analysis, Heatmap |
| 6 | Feature adoption (`adoption`) | 12 | 240 | ECharts `option` | Bar Chart, Ranking Cards |

## Cards

### Headline numbers

- Use: Recurring revenue and usage at a glance.
- Avoid: Cumulative totals that can only rise.
- Design: Churn is red when it rises.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#pd-summary

### MRR movement

- Shows: $K gained above zero, lost below
- Use: Separating growth from leakage.
- Avoid: Showing only the net figure.
- Design: Gains stack up, losses stack down from one zero line.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#mrr

### Accounts by plan

- Use: A rough split into a few parts.
- Avoid: More than 5 slices.
- Design: Labels sit on the legend; the ring stays clean.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#plans

### Daily vs monthly active users

- Use: Habit (daily) against reach (monthly).
- Avoid: Reporting stickiness without both inputs.
- Design: Drag the slider to narrow the range.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#active

### Retention by sign-up month

- Shows: % of accounts still active
- Use: Seeing whether newer cohorts stay longer.
- Avoid: Averaging cohorts of different age.
- Design: Empty cells stay empty; value printed in each cell.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#retention

### Feature adoption

- Shows: % of active accounts using each feature in 30 days
- Use: Ranking many named items.
- Avoid: Vertical columns with rotated names.
- Design: Horizontal, sorted, one colour, value at the bar end.
- Link: https://dashboard-library-psi.vercel.app/dashboards/14-product.html#adoption
