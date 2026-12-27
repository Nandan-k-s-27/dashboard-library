# World geo intelligence (07-geo)

Eleven map types.

- Fits: any data with country, city or coordinates: market coverage, demographics, shipments, public health
- Answers: Where is it concentrated? How do places compare? What flows between them?
- Data it needs: country names or latitude and longitude, with a value; origin and destination for flows
- Live page: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/07-geo.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/07-geo.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Choropleth: adoption index by country (`choropleth`) | 6 | 300 | ECharts `option` | Choropleth Map |
| 2 | Bubble map: sales by city (`bubblemap`) | 6 | 300 | ECharts `option` | Bubble Map |
| 3 | Point map: individual events (`pointmap`) | 6 | 300 | ECharts `option` | Point Map |
| 4 | Cluster map: counts that merge nearby points (`clustermap`) | 6 | 300 | ECharts `option` | Cluster Map |
| 5 | Geographic heatmap (`geoheat`) | 6 | 300 | ECharts `option` | Geographic Heatmap |
| 6 | Density map: events per grid cell (`density`) | 6 | 300 | ECharts `option` | Density Map |
| 7 | Hexbin map (`hexbin`) | 6 | 300 | ECharts `option` | Hexbin Map |
| 8 | Cartogram: tile size = population (`cartogram`) | 6 | 300 | ECharts `option` | Cartogram |
| 9 | Flow map: shipments (width = volume) (`flowmap`) | 6 | 300 | ECharts `option` | Flow Map |
| 10 | Arc map: connections between cities (`arcmap`) | 6 | 300 | ECharts `option` | Arc Map |
| 11 | 3D globe (drag to rotate) (`globe`) | 12 | 420 | custom `render` | 3D Globe |

## Cards

### Choropleth: adoption index by country

- Use: Rates or ratios by region.
- Avoid: Raw counts; big countries dominate.
- Design: One hue ramp; no-data stays grey.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#choropleth

### Bubble map: sales by city

- Use: Totals at specific places.
- Avoid: Heavy overlap.
- Design: Area proportional to value, translucent.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#bubblemap

### Point map: individual events

- Use: Where each thing happened.
- Avoid: Thousands of overlapping points.
- Design: Small dots, one colour.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#pointmap

### Cluster map: counts that merge nearby points

- Use: Many points at low zoom.
- Avoid: Hiding that clusters are aggregates.
- Design: Count printed in each circle.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#clustermap

### Geographic heatmap

- Use: Intensity hot spots.
- Avoid: When exact values matter.
- Design: Blurred single-hue ramp over a grey base.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#geoheat

### Density map: events per grid cell

- Use: Comparable counts per equal area.
- Avoid: Cells so small they are just points.
- Design: Square bins, sequential ramp with a legend.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#density

### Hexbin map

- Use: Density without square-grid bias.
- Avoid: Unlabelled colour scale.
- Design: Hexagons tile with even neighbour distance.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#hexbin

### Cartogram: tile size = population

- Use: When land area would mislead.
- Avoid: Readers who must locate precise borders.
- Design: Squares keep rough geography; area shows population (millions).
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#cartogram

### Flow map: shipments (width = volume)

- Use: Movement quantity from a hub.
- Avoid: Many crossing flows.
- Design: Width encodes volume; animated dot shows direction.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#flowmap

### Arc map: connections between cities

- Use: Which places are linked.
- Avoid: Implying arcs are real routes.
- Design: Thin arcs, endpoints labelled.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#arcmap

### 3D globe (drag to rotate)

- Use: Global context and great-circle relationships.
- Avoid: Comparing values; half the world is always hidden.
- Design: Ocean is the surface wash, land grey, points in one accent.
- Link: https://dashboard-library-psi.vercel.app/dashboards/07-geo.html#globe
