# Marketing performance (13-marketing)

Funnel, spend mix, CAC vs LTV.

- Fits: advertising, campaigns, channels, lead generation, social media
- Answers: Which channel is worth its spend? Where do leads drop off? When do people engage?
- Data it needs: spend, visits, leads and customers by channel and campaign; lifetime value; engagement by day and hour
- Live page: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/13-marketing.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/13-marketing.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`mk-summary`) | 12 | auto | custom `render` | KPI Cards, Delta Indicators, Trend Indicators, Progress Indicators |
| 2 | Visitor to customer (`mk-funnel`) | 4 | 300 | ECharts `option` | Funnel Chart, Funnel Analysis |
| 3 | Spend by channel (`mk-spend`) | 8 | 300 | ECharts `option` | Stacked Chart, Interactive Legends, Hover Tooltips |
| 4 | Cost vs lifetime value by campaign (`mk-unit`) | 6 | 320 | ECharts `option` | Bubble Chart, Scatter Plot, Threshold Lines |
| 5 | When people engage (`mk-time`) | 6 | 320 | ECharts `option` | Heatmap, Hover Tooltips |
| 6 | Channel scorecard (`mk-table`) | 12 | auto | custom `render` | Scorecards, Heatmap Table, Summary Footer |

## Cards

### Headline numbers

- Use: Volume, cost and efficiency side by side.
- Avoid: Vanity counts with no cost beside them.
- Design: Rising cost is red even though the arrow points up.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-summary

### Visitor to customer

- Use: Where people drop between ordered stages.
- Avoid: Stages people can skip.
- Design: One hue, stronger for later stages.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-funnel

### Spend by channel

- Shows: $K per month
- Use: Total budget and its mix over time.
- Avoid: More than about 6 segments; group the tail.
- Design: Fixed hue per channel on every chart of this page.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-spend

### Cost vs lifetime value by campaign

- Shows: Bubble size = customers won. Above the line pays back 3x.
- Use: Three measures per item: two positions and a size.
- Avoid: Encoding the key measure as size.
- Design: Reference line turns position into a verdict; names label the points.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-unit

### When people engage

- Shows: Email click rate index by day and hour
- Use: Spotting patterns across two cycles.
- Avoid: A rainbow scale.
- Design: One hue ramp; darker means more.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-time

### Channel scorecard

- Shows: Last 12 months. Click a row to show only that channel in the spend chart
- Use: Ranking channels on several measures at once.
- Avoid: Colouring every column.
- Design: Shade only the column that drives the decision.
- Link: https://dashboard-library-psi.vercel.app/dashboards/13-marketing.html#mk-table
