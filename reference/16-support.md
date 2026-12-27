# Customer support (16-support)

Backlog, SLA, response times.

- Fits: helpdesk, ticketing, complaints, service requests
- Answers: Is the backlog growing? Are we inside the SLA? When do requests arrive?
- Data it needs: tickets with created, first response and resolved times, channel, priority and rating
- Live page: https://dashboard-library-psi.vercel.app/dashboards/16-support.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/16-support.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/16-support.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`sp-summary`) | 12 | auto | custom `render` | KPI Cards, Delta Indicators |
| 2 | Created vs resolved (`volume`) | 8 | 280 | ECharts `option` | Line Chart, Time-Series Analysis, Hover Tooltips |
| 3 | Time to first response (`firstresponse`) | 4 | 280 | ECharts `option` | Histogram, Statistical Distribution, Threshold Lines |
| 4 | Satisfaction by channel (`csat`) | 6 | 260 | ECharts `option` | Stacked Chart, Bar Chart, Diverging Bar Chart |
| 5 | When tickets arrive (`arrivals`) | 6 | 260 | ECharts `option` | Heatmap |
| 6 | Tickets at risk of breaching SLA (`atrisk`) | 12 | auto | custom `render` | Conditional Formatting |

## Cards

### Headline numbers

- Use: The state of the queue right now.
- Avoid: Averages alone; response times are skewed, so use the median.
- Design: Falling response time is green.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#sp-summary

### Created vs resolved

- Shows: Tickets per week
- Use: Whether the team keeps up.
- Avoid: Plotting backlog on a second axis.
- Design: Where resolved is under created, the backlog grows.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#volume

### Time to first response

- Shows: Tickets by wait
- Use: Seeing the long tail an average hides.
- Avoid: Unequal bins without labelling them.
- Design: Dashed line marks the promised time.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#firstresponse

### Satisfaction by channel

- Shows: % of ratings
- Use: Comparing rating mix across groups.
- Avoid: A pie per channel.
- Design: Bad to good in red, grey, blue; every bar totals 100.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#csat

### When tickets arrive

- Shows: Use it to plan shifts
- Use: Weekly rhythm of demand.
- Avoid: Printing a number in every cell at this density.
- Design: One hue; hover gives the count.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#arrivals

### Tickets at risk of breaching SLA

- Use: A work list: what to pick up next.
- Avoid: Colour as the only status signal.
- Design: Sorted by time left; status has a symbol and a word.
- Link: https://dashboard-library-psi.vercel.app/dashboards/16-support.html#atrisk
