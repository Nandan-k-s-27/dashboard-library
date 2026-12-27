# Statistics lab (05-statistics)

Distributions, regression, correlation.

- Fits: exploratory data analysis, data science or ML project, research or experiment results, survey statistics
- Answers: How is a variable distributed? How do groups differ? What correlates with what?
- Data it needs: one row per observation with several numeric columns and a few categories
- Live page: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/05-statistics.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/05-statistics.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Histogram: response time (ms) (`histogram`) | 4 | 280 | ECharts `option` | Histogram |
| 2 | Statistical distribution vs normal curve (`distribution`) | 4 | 280 | ECharts `option` | Statistical Distribution |
| 3 | Box plot: score by team (`box`) | 4 | 280 | ECharts `option` | Box Plot |
| 4 | Violin plot: same data, full shape (`violin`) | 4 | 280 | ECharts `option` | Violin Plot |
| 5 | Scatter plot with regression (`scatter`) | 4 | 280 | ECharts `option` | Scatter Plot, Regression Analysis, Data Brushing |
| 6 | Residuals of that regression (`residuals`) | 4 | 280 | ECharts `option` | Regression Analysis |
| 7 | Bubble chart: price, rating, units (`bubble`) | 6 | 320 | ECharts `option` | Bubble Chart |
| 8 | Correlation matrix (`corr`) | 6 | 320 | ECharts `option` | Correlation Matrix, Heatmap |
| 9 | Parallel coordinates: 6 attributes per car (`parallel`) | 12 | 300 | ECharts `option` | Parallel Coordinates, Data Brushing, Interactive Legends |

## Cards

### Histogram: response time (ms)

- Use: Shape of one numeric variable.
- Avoid: Gaps between bars; bins are continuous.
- Design: Bars touch, with a 2px seam.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#histogram

### Statistical distribution vs normal curve

- Use: Checking whether data is roughly normal.
- Avoid: Assuming it is without looking.
- Design: Observed as bars, theory as a line, same unit.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#distribution

### Box plot: score by team

- Use: Median, spread and outliers across groups.
- Avoid: Audiences unfamiliar with quartiles; add a note.
- Design: Light fill, solid outline. Note how it hides Team C’s two peaks.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#box

### Violin plot: same data, full shape

- Use: When a distribution may have several peaks.
- Avoid: Very small samples.
- Design: Mirrored density with a median dot. Team C is clearly bimodal.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#violin

### Scatter plot with regression

- Shows: Ad spend vs sales · slope 0.75 · R² 0.80
- Use: Relationship between two numeric variables.
- Avoid: Reading correlation as cause.
- Design: Points small with a surface ring; fit line in neutral ink. Box-select with the toolbar.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#scatter

### Residuals of that regression

- Use: Checking the model: residuals should look like noise.
- Avoid: Trusting R² alone.
- Design: Zero line is the reference.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#residuals

### Bubble chart: price, rating, units

- Use: A third variable as area.
- Avoid: Encoding value as radius; it exaggerates.
- Design: Three categories maximum for scattered colours; translucent fills.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#bubble

### Correlation matrix

- Use: Scanning all pairwise relationships.
- Avoid: A one-hue scale; correlation has two directions.
- Design: Diverging blue ↔ red with grey at zero.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#corr

### Parallel coordinates: 6 attributes per car

- Use: Patterns across many variables. Drag on an axis to filter lines.
- Avoid: Using it without brushing.
- Design: Thin translucent lines; legend isolates a class.
- Link: https://dashboard-library-psi.vercel.app/dashboards/05-statistics.html#parallel
