# Finance & cash flow (12-finance)

P&L table, cash bridge, runway.

- Fits: accounting, budgeting, P&L, cash flow, startup runway, personal finance
- Answers: Are we profitable? Where did cash go? How long will it last?
- Data it needs: income and expense lines by month with budget; opening and closing cash
- Live page: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/12-finance.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/12-finance.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`fin-summary`) | 12 | auto | custom `render` | KPI Cards, Executive Summary, Delta Indicators, Sparkline |
| 2 | Profit and loss (`pl`) | 7 | auto | custom `render` | Hierarchical Table, Expandable Rows, Variance Indicators, Conditional Formatting, Summary Footer |
| 3 | Cash bridge, this quarter (`cashbridge`) | 5 | 300 | ECharts `option` | Waterfall Chart |
| 4 | Money in vs money out (`inout`) | 6 | 260 | ECharts `option` | Line Chart, Hover Tooltips, Interactive Legends, Time-Series Analysis |
| 5 | Cash balance forecast (`runway`) | 6 | 260 | ECharts `option` | Forecasting, Threshold Lines, Chart Annotations |

## Cards

### Headline numbers

- Use: The four figures a finance review opens with.
- Avoid: More than 5 tiles; the eye stops ranking them.
- Design: Same order in every tile: label, value, change, trend.
- Link: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html#fin-summary

### Profit and loss

- Shows: Click a group to expand
- Use: Exact values with a natural hierarchy.
- Avoid: Charting what people need to quote to the dollar.
- Design: Variance is signed and coloured by effect on profit.
- Link: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html#pl

### Cash bridge, this quarter

- Shows: Opening to closing balance
- Use: Explaining why the balance changed.
- Avoid: Mixing flows and balances without marking totals.
- Design: Inflows blue, outflows red, balances grey.
- Link: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html#cashbridge

### Money in vs money out

- Shows: Monthly
- Use: Two flows in the same unit.
- Avoid: A second y-axis.
- Design: The gap between lines is the story; keep both on one scale.
- Link: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html#inout

### Cash balance forecast

- Shows: Solid is actual, dashed is projected with next year’s hiring plan; red line is the minimum reserve
- Use: Showing when a limit will be reached.
- Avoid: A projection that looks like measured data.
- Design: Change line style, not hue, where the forecast starts.
- Link: https://dashboard-library-psi.vercel.app/dashboards/12-finance.html#runway
