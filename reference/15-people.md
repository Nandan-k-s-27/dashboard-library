# People & HR (15-people)

Headcount, attrition, hiring.

- Fits: HR, workforce, recruiting, employee surveys, school or team rosters
- Answers: How many people, where, and are they staying? How is hiring going?
- Data it needs: employees with department, start and end date; survey scores; candidates by stage
- Live page: https://dashboard-library-psi.vercel.app/dashboards/15-people.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/15-people.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/15-people.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`hr-summary`) | 12 | auto | custom `render` | KPI Cards, Delta Indicators, Progress Indicators |
| 2 | Headcount by department (`headcount`) | 6 | 280 | ECharts `option` | Stacked Chart, Column Chart, Interactive Legends |
| 3 | Joiners and leavers (`flow`) | 6 | 280 | ECharts `option` | Diverging Bar Chart, Variance Indicators |
| 4 | Tenure distribution (`tenure`) | 4 | 280 | ECharts `option` | Histogram, Statistical Distribution |
| 5 | Engagement survey (`engagement`) | 4 | 280 | ECharts `option` | Radar Chart, Interactive Legends |
| 6 | Hiring pipeline (`pipeline`) | 4 | 280 | custom `render` | Heatmap Table, Summary Footer, Conditional Formatting |

## Cards

### Headline numbers

- Use: Size, movement and hiring progress.
- Avoid: Showing personal data on a shared screen.
- Design: Aggregates only; no names anywhere on the page.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#hr-summary

### Headcount by department

- Shows: Stacked by contract type
- Use: Totals with a small number of parts.
- Avoid: Stacking more than 3 or 4 types.
- Design: Permanent sits on the baseline so it compares cleanly.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#headcount

### Joiners and leavers

- Shows: People per month; leavers shown below zero
- Use: Two opposing flows around zero.
- Avoid: Two separate charts with different scales.
- Design: Axis labels drop the minus sign; direction carries it.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#flow

### Tenure distribution

- Shows: People by years of service
- Use: The shape of one numeric variable.
- Avoid: Gaps between bins; they suggest categories.
- Design: Touching bars with a thin surface gap.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#tenure

### Engagement survey

- Shows: Score out of 10, this year vs last
- Use: Comparing two profiles on a few shared scales.
- Avoid: More than 3 overlapping shapes.
- Design: Outlines with light fill; all axes share one scale.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#engagement

### Hiring pipeline

- Shows: Candidates in each stage by open role
- Use: Finding where each role is stuck.
- Avoid: A funnel per role.
- Design: Shade by count; an empty late stage stands out.
- Link: https://dashboard-library-psi.vercel.app/dashboards/15-people.html#pipeline
