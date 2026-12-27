# Inventory & supply chain (17-inventory)

Reorder points, ABC, suppliers.

- Fits: stock, warehouse, supply chain, procurement, manufacturing materials
- Answers: What must be reordered? Which items matter most? Which suppliers are late?
- Data it needs: items with stock, reorder point, daily use and value; suppliers with spend and on-time rate; shipments
- Live page: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/17-inventory.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/17-inventory.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`iv-summary`) | 12 | auto | custom `render` | KPI Cards, Delta Indicators, Target vs Actual |
| 2 | Stock against reorder point (`reorder`) | 6 | 300 | ECharts `option` | Bullet Chart, Target vs Actual, Threshold Lines, Conditional Formatting |
| 3 | ABC analysis (`abc`) | 6 | 300 | ECharts `option` | Pareto Chart, Area Chart, Threshold Lines |
| 4 | Supplier reliability vs spend (`suppliers`) | 6 | 300 | ECharts `option` | Scatter Plot, Threshold Lines |
| 5 | Days of stock cover (`cover`) | 6 | 300 | ECharts `option` | Line Chart, Forecasting, Predictive Analytics, Interactive Legends |
| 6 | Inbound shipments (`inbound`) | 12 | auto | custom `render` | Progress Indicators |

## Cards

### Headline numbers

- Use: Stock value, availability and supplier reliability.
- Avoid: Unit counts across unlike products.
- Design: Money and rates, which can be added and compared.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#iv-summary

### Stock against reorder point

- Shows: Bar = units on hand, tick = reorder point; red needs ordering
- Use: Many items, each with its own threshold.
- Avoid: One shared threshold line for unlike items.
- Design: Only items under their point turn red, and the axis label says so.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#reorder

### ABC analysis

- Shows: Cumulative % of stock value by product group
- Use: Deciding which items deserve close control.
- Avoid: A second axis for the cumulative line.
- Design: Share and cumulative share use one 0 to 100 scale.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#abc

### Supplier reliability vs spend

- Shows: Lower right = big spend, often late
- Use: Finding which suppliers to talk to first.
- Avoid: A legend of many supplier colours.
- Design: One colour, direct labels, a line at the on-time target.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#suppliers

### Days of stock cover

- Shows: Days left, projected at current demand
- Use: When each product will run out.
- Avoid: Projecting far past the lead time.
- Design: Red line is the supplier lead time; order before crossing it.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#cover

### Inbound shipments

- Use: Tracking a short list of arrivals.
- Avoid: A progress bar with no expected date.
- Design: Meter for stage, date and a worded status beside it.
- Link: https://dashboard-library-psi.vercel.app/dashboards/17-inventory.html#inbound
