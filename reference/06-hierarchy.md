# Hierarchy & networks (06-hierarchy)

Treemap, sunburst, trees, graphs.

- Fits: org or category trees, file or budget breakdowns, dependency or relationship graphs, classification rules
- Answers: What is the whole made of? How are items connected? Which rules lead to an outcome?
- Data it needs: parent-child rows with a size; or nodes and edges
- Live page: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/06-hierarchy.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/06-hierarchy.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Treemap: headcount (click to drill down) (`treemap`) | 6 | 320 | ECharts `option` | Treemap, Drill-Down |
| 2 | Sunburst: the same hierarchy as rings (`sunburst`) | 6 | 320 | ECharts `option` | Sunburst, Drill-Down, Expandable Visualizations |
| 3 | Dendrogram: product similarity clusters (`dendrogram`) | 6 | 340 | ECharts `option` | Dendrogram |
| 4 | Decision tree: will the customer renew? (`decision`) | 6 | 340 | ECharts `option` | Decision Tree, Predictive Analytics, Expandable Visualizations |
| 5 | Force-directed graph (`force`) | 6 | 340 | ECharts `option` | Force-Directed Graph, Network Graph, Hover Tooltips, Zoom and Pan |
| 6 | Network graph: circular layout (`circular`) | 6 | 340 | ECharts `option` | Network Graph |
| 7 | Hierarchical table with expandable rows (`htable`) | 12 | auto | custom `render` | Hierarchical Table, Expandable Rows, Summary Footer |

## Cards

### Treemap: headcount (click to drill down)

- Use: Part-to-whole across two levels with many items.
- Avoid: Comparing similar rectangles precisely.
- Design: 2px gaps between tiles, larger gaps between groups; breadcrumb to go back. Keyboard: the table below lists the same data.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#treemap

### Sunburst: the same hierarchy as rings

- Use: Showing depth: inner ring parents, outer ring children.
- Avoid: More than 3 rings.
- Design: Child inherits parent hue. Click a sector to expand it. Keyboard: the table below lists the same data.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#sunburst

### Dendrogram: product similarity clusters

- Use: Result of hierarchical clustering.
- Avoid: Reading leaf order as ranking.
- Design: Right-angle links; labels only on leaves.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#dendrogram

### Decision tree: will the customer renew?

- Use: Explaining a rule-based prediction.
- Avoid: Trees deeper than 3 or 4 levels.
- Design: Leaf colour = outcome, plus the words, so colour is not the only cue. Click a node to fold it. Keyboard: Show data table lists every node.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#decision

### Force-directed graph

- Shows: Drag nodes; hover to isolate neighbours
- Use: Finding clusters and hubs.
- Avoid: Hundreds of nodes without filtering.
- Design: Node size = number of connections.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#force

### Network graph: circular layout

- Use: Stable positions for comparing snapshots.
- Avoid: Dense graphs.
- Design: Same data and colours as beside: entity keeps its colour.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#circular

### Hierarchical table with expandable rows

- Use: Exact values with roll-ups.
- Avoid: When the shape of the data is the message.
- Design: Indent children; totals in the footer.
- Link: https://dashboard-library-psi.vercel.app/dashboards/06-hierarchy.html#htable
