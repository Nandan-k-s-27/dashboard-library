# Logistics & terrain (08-logistics)

Routes, GPS, satellite, contour.

- Fits: delivery, fleet, transport, GPS tracking, field sites, outdoor routes, terrain
- Answers: Where are vehicles or sites? What route was taken? What does the ground look like?
- Data it needs: latitude, longitude and time; stops in order; warehouses and lanes; elevation grid
- Live page: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/08-logistics.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/08-logistics.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Route map: delivery sequence (`route`) | 6 | 340 | custom `render` | Route Map, Hover Tooltips, Zoom and Pan |
| 2 | GPS tracking: live vehicle (`gps`) | 6 | 340 | custom `render` | GPS Tracking Map, Real-Time Monitoring |
| 3 | Satellite map: site assets (`satellite`) | 4 | 300 | custom `render` | Satellite Map |
| 4 | Terrain map: hill route (`terrain`) | 4 | 300 | custom `render` | Terrain Map |
| 5 | Network map: warehouses and lanes (`netmap`) | 4 | 300 | custom `render` | Network Map |
| 6 | Contour map: elevation isolines (marching squares) (`contour`) | 12 | 340 | custom `render` | Contour Map |

## Cards

### Route map: delivery sequence

- Use: The order and path of stops.
- Avoid: Straight lines presented as road directions. These are schematic.
- Design: One strong line, numbered stops.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#route

### GPS tracking: live vehicle

- Use: Where is it now, and where has it been.
- Avoid: Redrawing the whole map on every ping.
- Design: Travelled path solid, planned path faint, current position largest.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#gps

### Satellite map: site assets

- Use: When physical context matters.
- Avoid: Busy imagery behind fine data.
- Design: Bright markers with white rings.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#satellite

### Terrain map: hill route

- Use: Routes where elevation affects cost or risk.
- Avoid: Dark overlays that hide the relief.
- Design: Thick high-contrast line over topography.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#terrain

### Network map: warehouses and lanes

- Use: Topology on real geography.
- Avoid: Drawing every possible pair.
- Design: Line width = daily loads; hubs larger.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#netmap

### Contour map: elevation isolines (marching squares)

- Use: A continuous surface: elevation, pressure, temperature.
- Avoid: Sparse data interpolated as if measured everywhere.
- Design: One hue; darker lines are higher; values labelled.
- Link: https://dashboard-library-psi.vercel.app/dashboards/08-logistics.html#contour
