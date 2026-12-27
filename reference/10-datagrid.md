# Data grid workbench (10-datagrid)

Sortable grid, pivot, frozen columns.

- Fits: record browsing, admin tools, reporting tables, pivot analysis
- Answers: Can I find, sort and total individual records?
- Data it needs: a flat table of records; two categories and a measure to pivot
- Live page: https://dashboard-library-psi.vercel.app/dashboards/10-datagrid.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/10-datagrid.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/10-datagrid.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Interactive data grid (`datagrid`) | 12 | auto | custom `render` | Interactive Data Grid, Expandable Rows, Summary Footer, Conditional Formatting, Drill-Through, Dynamic Filtering |
| 2 | Pivot table: revenue by region × product (`pivot`) | 6 | auto | custom `render` | Pivot Table, Heatmap Table, Summary Footer |
| 3 | Frozen column: scroll sideways (`frozen`) | 6 | auto | custom `render` | Frozen Columns, Heatmap Table |

## Cards

### Interactive data grid

- Shows: Click headers to sort, a row to expand, the ID to drill through
- Use: Looking up and comparing individual records.
- Avoid: Showing every row at once; paginate.
- Design: Numbers right-aligned with tabular figures; header stays put; negative margin is red with a minus sign.
- Link: https://dashboard-library-psi.vercel.app/dashboards/10-datagrid.html#datagrid

### Pivot table: revenue by region × product

- Use: Two-dimension summaries.
- Avoid: More than two nested dimensions on screen.
- Design: Heat shading behind numbers, totals unshaded.
- Link: https://dashboard-library-psi.vercel.app/dashboards/10-datagrid.html#pivot

### Frozen column: scroll sideways

- Use: Wide tables where the row name must stay visible.
- Avoid: Freezing so much that little is left to scroll.
- Design: Frozen column has the solid surface colour and a border.
- Link: https://dashboard-library-psi.vercel.app/dashboards/10-datagrid.html#frozen
