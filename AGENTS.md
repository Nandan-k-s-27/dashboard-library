# Instructions for agents

This repo is a reference for building clean dashboards. Copy its patterns; do not invent new ones when one here fits.

## Using this library for another project
Start at `llms.txt`: it says how to match a project to a page and lists every page with the data it needs. `reference/<id>.md` is the layout blueprint of one page.

## Find a pattern
- `assets/catalog.js` maps chart and layout terms (`tags`) to a card: `page` is the file in `dashboards/`, `id` is the card. Search it first.
- Read that card's `use`, `avoid` and `design` fields before copying it.
- `dashboards/11-design.html` covers color, spacing, layout and the chart chooser.

## Build a dashboard
These steps are for a new project. To add a page inside this repo, start at step 2 and add your entry to `PAGES` instead of replacing the array.

1. Copy `assets/`, `vendor/` and `tools/`, keeping the folder layout. Copy `index.html` too if your project has more than one page; the sidebar's "Dashboard library" link opens it (with a single entry in `PAGES` there is no link).
2. Copy the closest page into `dashboards/` (pages must live there). Keep the script order: vendor libraries, data scripts such as `assets/world.js`, `assets/core.js`, then the page script.
3. In `assets/core.js`, replace the `PAGES` array with your own pages as `[id,title,group,summary]`, where `id` is the file name without `.html`. It drives the sidebar, search and gallery, so entries you leave behind are dead links.
4. Call `DB.init({id,title,sub})` once, then `DB.card({...})` for each card. Use `option` for an ECharts chart or `render` for custom HTML. For a row of headline numbers, call `DB.tiles` inside `render`.
5. Replace every sample array with real data, pass each real string through `DB.esc` before putting it into HTML you build yourself (`render` output, `DB.el` content, tooltip formatters; titles, subtitles, design notes and KPI/tile text are escaped for you, so do not escape those twice), and remove the `Sample data` pill with `DB.init({...,sample:false})`.
6. `assets/catalog.js` holds the card search index. It is optional (without it search finds pages only and the gallery lists no cards). The copied file points at this repo's cards, so delete it or rebuild it with `node tools/build-index.js`. In a copy, the rebuild also lists the vocabulary terms you have no card for and exits with code 1; the file is still written.
7. If you use the gallery, run `node tools/make-previews.js` for its thumbnails.

## Cards
- The data table (with CSV) exists on ECharts (`option`) cards. To override its contents, or to give a `render` card one, pass `table:()=>({head:[...],rows:[[...]]})`. Keep numbers as numbers in `rows`.
- Design notes, link and expand come with every card. Do not rebuild them.
- Use `DB.range(filters,label,options,value,onChange)` for period and status filters, then call `redraw()` on the cards they affect.
- Generate or fetch data outside `option` and `render`; they run again on filter and theme changes.
- If `render` starts a timer, a map or a listener, return a function that removes it. It runs before the card is rendered again.

## Rules
- Colors come from the theme object `t` or the CSS variables in `assets/style.css`. No hard-coded series colors.
- Gaps and padding come from the `--sp*` scale. The grid has 12 columns; set card width with `w`.
- Check both light and dark themes.
- One hero number per screen. No dual y-axes.
- Do not edit `vendor/` or the generated `assets/catalog.js`, `assets/world.js`, `llms.txt` and `reference/`.

## In this repo
- A new page needs an entry in `tools/guide.json` (what projects it fits and what data it needs).
- After changing cards, run `node tools/build-index.js`. It rebuilds the index and fails on a tag that is not in `tools/vocabulary.json` or a vocabulary term with no example.
- Run the tests with `node tests/run.js`.
