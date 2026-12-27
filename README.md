# Dashboard library

Open `index.html` in a browser. No server or build step. All data is sample data.

- `dashboards/` 19 pages: 18 themed dashboards and a design system page
- `assets/core.js` shared card, theme, KPI and table-view code
- `assets/style.css` color, spacing and grid tokens
- `vendor/` ECharts 6, Leaflet (bundled, work offline)
- Press Ctrl+K or `/` on any page to search every card

Map tiles on page 08 (OpenStreetMap, Esri, OpenTopoMap) need internet; check each provider's usage terms before using them in a real product. Loading tiles sends your IP address and the area you are viewing to that provider.

## Use it as a reference with your agent
Paste this into the agent working on your project:

```
Understand my project and the data it really has. Then read
https://dashboard-library-psi.vercel.app/llms.txt and follow its steps to pick
the dashboard structure that fits best. Tell me which page and cards you chose,
why, and what data is missing, before you build.
```

## Starting a new dashboard
Find the question in the chooser on page 11, then follow [Build a dashboard](AGENTS.md#build-a-dashboard) in AGENTS.md. That is the one procedure, for people and agents alike.

## Deploy
Static site. On Vercel, import the repo with framework preset "Other" and leave the build and output settings empty. `vercel.json` sets security headers; `.vercelignore` keeps docs, tests and tools off the site.

## Tests
`node tests/run.js`

## For agents
Read [AGENTS.md](AGENTS.md) to use this repo as a reference for building dashboards.

## License
[MIT](LICENSE). Bundled third-party code and data keep their own licenses, in `vendor/licenses/`:

- [Apache ECharts](https://github.com/apache/echarts): Apache-2.0
- [Leaflet](https://github.com/Leaflet/Leaflet): BSD-2-Clause
- [IBM Plex Sans](https://github.com/IBM/plex) (inlined in `assets/fonts.css`): OFL-1.1
- [world-atlas](https://github.com/topojson/world-atlas) (source of `assets/world.js`): ISC
