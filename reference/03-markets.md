# Markets & forecasting (03-markets)

Candlestick, forecast, anomalies.

- Fits: stocks, crypto, trading, investment portfolio, any daily time series needing a forecast or anomaly detection
- Answers: Where is the price or measure heading? Which points are unusual?
- Data it needs: a daily series: date, open, high, low, close, volume; or date and one value
- Live page: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/03-markets.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/03-markets.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Price (candlestick) with 20-day average (`candles`) | 12 | 340 | ECharts `option` | Candlestick Chart, Date Range Picker, Zoom and Pan, Data Brushing, Dynamic Filtering |
| 2 | Forecast: next 30 days (`forecast`) | 8 | 300 | ECharts `option` | Forecasting, Predictive Analytics, Time-Series Analysis, Area Chart, Chart Annotations |
| 3 | Anomaly detection (`anomaly`) | 4 | 300 | ECharts `option` | Anomaly Detection, Threshold Lines |
| 4 | Stacked area: assets under management (`area`) | 8 | 260 | ECharts `option` | Area Chart, Stacked Chart, Zoom and Pan |
| 5 | Volume (`volume`) | 4 | 260 | ECharts `option` | Column Chart, Linked Charts |

## Cards

### Price (candlestick) with 20-day average

- Use: Open, high, low, close per period.
- Avoid: Audiences who only need the closing trend.
- Design: Up blue, down orange: safe for red-green colour blindness.
- Link: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html#candles

### Forecast: next 30 days

- Shows: Holt trend smoothing with approximate 95% interval
- Use: Projecting a trend while showing uncertainty.
- Avoid: A forecast line with no interval.
- Design: History solid, forecast dashed, interval a light wash of the same hue.
- Link: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html#forecast

### Anomaly detection

- Shows: Daily change beyond ±2 standard deviations
- Use: Flagging values outside the normal band.
- Avoid: Flagging so many points that none stand out.
- Design: Normal points grey, anomalies red and larger, limits dashed.
- Link: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html#anomaly

### Stacked area: assets under management

- Use: How a total and its parts evolve.
- Avoid: Series that cross often.
- Design: Surface-coloured seams between bands; largest series on the baseline.
- Link: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html#area

### Volume

- Shows: Zoom is shared with the price chart
- Use: Activity behind a price move.
- Avoid: Overlaying it on the price with a second axis.
- Design: Separate panel, same date range: two measures, two charts.
- Link: https://dashboard-library-psi.vercel.app/dashboards/03-markets.html#volume
