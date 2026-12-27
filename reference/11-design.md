# Design system (11-design)

Colour, spacing, layout, chart chooser.

- Fits: read this for every project: chart chooser, color, spacing and layout rules
- Answers: Which chart answers my question? How should the page be laid out?
- Data it needs: none
- Live page: https://dashboard-library-psi.vercel.app/dashboards/11-design.html
- Source code (fetch raw, the layout is built by its script): https://raw.githubusercontent.com/Nandan-k-s-27/dashboard-library/main/dashboards/11-design.html
- Screenshot: https://dashboard-library-psi.vercel.app/assets/previews/11-design.png

## Layout

Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.

| # | Card | Width | Height | Built as | Techniques |
|---|---|---|---|---|---|
| 1 | Which chart? Start from the question (`chooser`) | 12 | auto | custom `render` | Information Architecture, Visual Hierarchy |
| 2 | Color placement: four jobs, four palettes (`colors`) | 12 | auto | custom `render` | Light Mode, Dark Mode |
| 3 | Spacing scale and padding rules (`spacing`) | 6 | auto | custom `render` | Modular Layout, Card-Based Layout |
| 4 | Mark and chart rules (`rules`) | 6 | auto | custom `render` | Visual Hierarchy |
| 5 | Layout: bento grid (`bento`) | 4 | auto | custom `render` | Bento Grid, Information Architecture |
| 6 | Layout: modular / card (`modular`) | 4 | auto | custom `render` | Modular Layout, Card-Based Layout |
| 7 | Layout: analyst (filter rail + detail) (`analyst`) | 4 | auto | custom `render` | Responsive Dashboard, Information Architecture |
| 8 | Light and dark, side by side (`modes`) | 6 | auto | custom `render` | Light Mode, Dark Mode |
| 9 | Glassmorphism (`glass`) | 6 | auto | custom `render` | Glassmorphism |
| 10 | Don’t: eight-slice pie (`bad`) | 6 | 240 | ECharts `option` |  |
| 11 | Do: sorted bars (`good`) | 6 | 240 | ECharts `option` |  |

## Cards

### Which chart? Start from the question

- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#chooser

### Color placement: four jobs, four palettes

- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#colors

### Spacing scale and padding rules

- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#spacing

### Mark and chart rules

- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#rules

### Layout: bento grid

- Use: Executive pages with a clear priority.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#bento

### Layout: modular / card

- Use: Peers of equal importance.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#modular

### Layout: analyst (filter rail + detail)

- Use: Exploration tools with many filters.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#analyst

### Light and dark, side by side

- Design: Dark is its own set of color steps, not an automatic inversion.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#modes

### Glassmorphism

- Use: A decorative header or a few KPI tiles.
- Avoid: Behind dense charts; contrast suffers.
- Design: Keep the panel at least 75% opaque so text stays readable.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#glass

### Don’t: eight-slice pie

- Design: Which is second largest? Nobody can tell.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#bad

### Do: sorted bars

- Design: Same data, answered instantly.
- Link: https://dashboard-library-psi.vercel.app/dashboards/11-design.html#good
