# Dashboard library

Open `index.html` in a browser. No server or build step. All data is sample data.

- `dashboards/` 19 pages: 18 themed dashboards and a design system page
- `assets/core.js` shared card, theme, KPI and table-view code
- `assets/style.css` color, spacing and grid tokens
- `vendor/` ECharts 6, Leaflet (bundled, work offline)

Map tiles on page 08 (OpenStreetMap, Esri, OpenTopoMap) need internet; check each provider's usage terms before using them in a real product.

## Starting a new dashboard
1. Find the question in the chooser on page 11.
2. Copy the closest page and keep the `DB.init` / `DB.card` calls.
3. Replace the sample arrays with your data.
4. Run `node tools/build-index.js` to refresh the search index.

## For agents
Read [AGENTS.md](AGENTS.md) to use this repo as a reference for building dashboards.

## License
[MIT](LICENSE). Bundled third-party code and data keep their own licenses, in `vendor/licenses/`:

- [Apache ECharts](https://github.com/apache/echarts): Apache-2.0
- [Leaflet](https://github.com/Leaflet/Leaflet): BSD-2-Clause
- [world-atlas](https://github.com/topojson/world-atlas) (source of `assets/world.js`): ISC
