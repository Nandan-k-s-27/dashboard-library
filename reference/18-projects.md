# Project portfolio (18-projects)

Gantt, burndown, risk matrix.

- Fits: project management, software sprints, construction schedule, portfolio tracking
- Answers: Are projects on schedule? What is at risk? Who is overloaded?
- Data it needs: tasks with start, end, owner and status; story points by day; risks with likelihood and impact
- Live page: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/18-projects.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/18-projects.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Headline numbers (`pj-summary`) | 12 | auto | custom `render` | KPI Cards, Progress Indicators, Executive Summary |
| 2 | Roadmap (`gantt`) | 12 | 260 | ECharts `option` | Gantt Chart, Chart Annotations, Threshold Lines |
| 3 | Sprint burndown (`burndown`) | 6 | 280 | ECharts `option` | Burndown Chart, Line Chart, Target vs Actual, Trend Indicators |
| 4 | Risk matrix (`risk`) | 6 | 280 | ECharts `option` | Scatter Plot, Heatmap |
| 5 | Project status (`portfolio`) | 7 | auto | custom `render` | Scorecards, Conditional Formatting, Progress Indicators |
| 6 | Team workload (`workload`) | 5 | auto | custom `render` | Heatmap Table, Conditional Formatting |

## Cards

### Headline numbers

- Use: Portfolio health in one row.
- Avoid: A single blended status that hides the bad one.
- Design: Counts by state, then budget and delivery.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#pj-summary

### Roadmap

- Shows: Weeks from kickoff; dashed line is today
- Use: Overlap, sequence and duration.
- Avoid: Hundreds of tasks; show projects or milestones.
- Design: Done portion solid, remaining faded; one hue.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#gantt

### Sprint burndown

- Shows: Story points remaining
- Use: Whether remaining work will finish in time.
- Avoid: Hiding scope added mid-sprint.
- Design: Ideal is grey and dashed; actual is solid.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#burndown

### Risk matrix

- Shows: Likelihood by impact, 1 to 5
- Use: Triage: top right first.
- Avoid: Implying precision; these are judgements.
- Design: Zone shading is faint; risk names label the points.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#risk

### Project status

- Use: One row per project with the same measures.
- Avoid: Red, amber, green with no words.
- Design: Symbol, word and colour together.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#portfolio

### Team workload

- Shows: % of capacity booked; over 100 is outlined
- Use: Spotting overbooked teams ahead of time.
- Avoid: Tracking individuals on a shared screen.
- Design: Teams, not people; overload gets an outline and a mark.
- Link: https://dashboard-library-psi.vercel.app/dashboards/18-projects.html#workload
