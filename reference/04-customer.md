# Customer journey (04-customer)

Sankey, cohorts, retention.

- Fits: web or app analytics, user journey, conversion, retention study, survey of users
- Answers: Where do visitors come from and drop off? Who stays? How do users switch between plans?
- Data it needs: events with user, date, source, step and outcome; sign-up date per user; device; satisfaction ratings
- Live page: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/04-customer.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/04-customer.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Traffic flow: source → page → outcome (`sankey`) | 8 | 340 | ECharts `option` | Sankey Diagram |
| 2 | Funnel analysis: conversion by step (`funnelan`) | 4 | 340 | ECharts `option` | Funnel Analysis, Bar Chart |
| 3 | Cohort analysis: % still active (`cohort`) | 7 | 320 | ECharts `option` | Cohort Analysis, Heatmap |
| 4 | Retention curves (`retention`) | 5 | 320 | ECharts `option` | Retention Analysis, Line Chart |
| 5 | Chord: users switching between plans (`chord`) | 4 | 300 | ECharts `option` | Chord Diagram |
| 6 | Pie: device share (`pie`) | 4 | 300 | ECharts `option` | Pie Chart |
| 7 | Radar: product satisfaction profile (`radar`) | 4 | 300 | ECharts `option` | Radar Chart |

## Cards

### Traffic flow: source → page → outcome

- Use: Where volume comes from and where it goes.
- Avoid: Dozens of tiny links.
- Design: Link width is volume; node labels sit beside nodes.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#sankey

### Funnel analysis: conversion by step

- Use: Step conversion where the numbers matter more than the shape.
- Avoid: Hiding the step-to-step rate.
- Design: Horizontal bars are easier to read than a funnel; labels carry rate from previous step.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#funnelan

### Cohort analysis: % still active

- Shows: Rows = signup month, columns = months since signup
- Use: Comparing retention of different signup groups.
- Avoid: Rainbow scales.
- Design: One hue, darker = more; value printed in every cell because it is a table.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#cohort

### Retention curves

- Use: Where the curve flattens is your loyal base.
- Avoid: Plotting every cohort at once.
- Design: Three cohorts only; end labels replace a legend.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#retention

### Chord: users switching between plans

- Use: Two-way flows among a few groups.
- Avoid: Readers new to the form; a matrix is clearer.
- Design: Ribbons translucent so overlaps stay readable.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#chord

### Pie: device share

- Use: 2 to 5 slices with clearly different sizes.
- Avoid: Similar slices, or more than 6.
- Design: Labels outside with percent; no legend needed.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#pie

### Radar: product satisfaction profile

- Use: Comparing the shape of 2 or 3 profiles.
- Avoid: Precise reading, or many series.
- Design: Outline plus a faint wash.
- Link: https://dashboard-library-psi.vercel.app/dashboards/04-customer.html#radar
