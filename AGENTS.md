# Instructions for agents

This repo is a reference for building clean dashboards. Copy its patterns; do not invent new ones when one here fits.

## Find a pattern
- `assets/catalog.js` maps chart and layout terms (`tags`) to a card: `page` is the file in `dashboards/`, `id` is the card. Search it first.
- Read that card's `use`, `avoid` and `design` fields before copying it.
- `dashboards/11-design.html` covers color, spacing, layout and the chart chooser.

## Build a dashboard
1. Copy `assets/`, `vendor/` and the closest page in `dashboards/`, keeping the folder layout.
2. Keep the script order: vendor libraries, `assets/core.js`, then the page script.
3. Call `DB.init({id,title,sub})` once, then `DB.card({...})` for each card. Use `option` for an ECharts chart or `render` for custom HTML. For a row of headline numbers, call `DB.tiles` inside `render`.
4. Add the page to `PAGES` in `assets/core.js` (header number and Prev/Next).
5. Replace every sample array with real data, then remove the `sample data` pill in `DB.init`.

## Rules
- Colors come from the theme object `t` or the CSS variables in `assets/style.css`. No hard-coded series colors.
- Gaps and padding come from the `--sp*` scale. The grid has 12 columns; set card width with `w`.
- Check both light and dark themes.
- One hero number per screen. No dual y-axes.
- Do not edit `vendor/` or the generated `assets/catalog.js` and `assets/world.js`.

## In this repo
After changing cards, run `node tools/build-index.js`. It rebuilds the index and fails if a vocabulary term has no example.
