'use strict';
// Regression tests for docs/audit/validated-pages.md. G-N01..03 are that file's "New findings".
const test = require('node:test'), assert = require('node:assert/strict');
const { sleep, onPage, onFixture } = require('./lib/harness');

const it = (name, fn) => test(name, { timeout: 300000 }, fn);
const filterClick = (p, text) => p.eval(async text => {
  const b = [...document.querySelectorAll('.filters button')].find(b => b.textContent.trim() === text);
  if (!b) throw new Error('no filter button ' + text);
  b.click(); await __raf();
}, text);
const num = s => parseFloat(String(s).replace(/[^\d.-]/g, ''));

it('G01 GPS keeps one live interval and removes old maps after theme toggles (08)', () => onPage('08-logistics', async p => {
  await p.showAll();
  for (let i = 0; i < 4; i++) { await p.theme(); await p.showAll(); }
  await sleep(1000); // orphaned timers get a tick to stop themselves
  assert.equal(await p.eval('__iv.size'), 1);
  const maps = await p.eval(() => ({ live: __maps.filter(m => !m.dead).length, onPage: document.querySelectorAll('.leaflet-container').length }));
  assert.equal(maps.live, maps.onPage, JSON.stringify(maps));
}));

it('G02 circular progress keeps one timer and never jumps backwards (09)', () => onPage('09-operations', async p => {
  await p.showAll();
  const before = await p.eval('__iv.size');
  for (let i = 0; i < 4; i++) { await p.theme(); await p.showAll(); }
  await p.show('circular');
  const seen = [];
  for (let i = 0; i < 40; i++) { seen.push(await p.eval(() => parseInt(__card('circular').querySelector('svg text').textContent, 10))); await sleep(200); }
  assert.ok(seen.every((v, i) => !i || v >= seen[i - 1] || seen[i - 1] === 100), 'values jumped: ' + seen.join(' '));
  assert.equal(await p.eval('__iv.size'), before);
}));

const snapshot = skip => {
  const val = d => d && typeof d === 'object' && !Array.isArray(d) ? d.value ?? null : d;
  const out = {};
  for (const c of document.querySelectorAll('.card')) {
    if (skip.includes(c.id)) continue;
    const lines = [...c.querySelectorAll('polyline')].map(l => l.getAttribute('points'));
    const ch = __chart(c.id);
    out[c.id] = JSON.stringify([lines, ch ? ch.getOption().series.map(s => (s.data || []).map(val)) : 0]);
  }
  return out;
};
const changed = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]);
for (const id of ['01-executive', '05-statistics', '09-operations', '12-finance', '13-marketing', '14-product', '15-people', '16-support', '19-reliability']) {
  const skip = id === '09-operations' ? ['gauge', 'rps', 'latency'] : []; // genuinely live
  it(`G03 theme toggle leaves the data unchanged (${id})`, () => onPage(id, async p => {
    const settle = async () => { await p.showAll(); if (id === '09-operations') await sleep(2000); };
    await settle();
    const before = await p.eval(snapshot, skip);
    await p.theme(); await settle();
    assert.deepEqual(changed(before, await p.eval(snapshot, skip)), [], 'cards whose data changed');
  }));
}
it('G03 region filter does not reroll the churn or AOV sparklines (01)', () => onPage('01-executive', async p => {
  const lines = () => p.eval(() => ['orders', 'aov', 'churn'].map(id => __card(id).querySelector('polyline').getAttribute('points')));
  const before = await lines();
  await filterClick(p, 'North');
  assert.deepEqual(await lines(), before);
}));

// ---- 02 drill-down ----
const PRODUCTS = ['Laptops', 'Phones', 'Tablets', 'Audio'], REGIONS = ['North', 'South', 'East', 'West'], MONTH = 2; // Mar
async function clickRegion(p, i) {
  await p.show('region'); await sleep(900);
  const [x, y] = await p.eval(i => { const c = __chart('region'), r = c.getDom().getBoundingClientRect(), d = c.getOption().series[0].data[i];
    const [x, y] = c.convertToPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [i, (d.value ?? d) / 2]); return [r.left + x, r.top + y]; }, i);
  await p.clickAt(x, y); await p.settle(400);
}
// click the middle of one product's segment of the March column; returns that segment's value
async function drill(p, product) {
  await p.show('stacked'); await sleep(900);
  const hit = await p.eval((product, m, names) => {
    const c = __chart('stacked'), o = c.getOption(), sel = o.legend?.[0]?.selected || {}, val = d => d.value ?? d;
    let below = 0, mid = 0, value = 0;
    for (const s of o.series) { if (sel[s.name] === false) continue; const v = val(s.data[m]); if (s.name === names[product]) { mid = below + v / 2; value = v; } below += v; }
    const r = c.getDom().getBoundingClientRect(), [x, y] = c.convertToPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [m, mid]);
    return { x: r.left + x, y: r.top + y, value };
  }, product, MONTH, PRODUCTS);
  await p.clickAt(hit.x, hit.y); await p.settle(600);
  return hit.value;
}
const drillState = () => {
  const o = __chart('stacked').getOption();
  return { title: o.title?.[0]?.text || '', cats: o.xAxis[0].data, series: o.series.map(s => s.name),
    data: o.series[0].data.map(d => ({ v: d && typeof d === 'object' ? d.value : d, faded: (d?.itemStyle?.opacity ?? 1) < 1 })) };
};
for (const r of [0, 2]) {
  it(`G04 drill respects the ${REGIONS[r]} filter (02)`, () => onPage('02-sales', async p => {
    await clickRegion(p, r);
    const expected = await drill(p, 1);
    const s = await p.eval(drillState);
    assert.match(s.title, /Phones/, 'did not drill into Phones');
    const i = s.cats.indexOf(REGIONS[r]);
    assert.ok(i >= 0, 'picked region missing from drill');
    assert.equal(s.data[i].v, expected);
    assert.ok(!s.data[i].faded, 'picked region is faded');
    s.data.forEach((d, j) => j === i || assert.ok(d.faded || d.v == null, `${s.cats[j]} shown like the picked region: ${JSON.stringify(s.data)}`));
  }));
}
PRODUCTS.forEach((hidden, h) => {
  it(`G05 drill picks the clicked product with ${hidden} hidden (02)`, () => onPage('02-sales', async p => {
    await p.show('stacked');
    await p.eval(name => __chart('stacked').dispatchAction({ type: 'legendUnSelect', name }), hidden);
    const target = (h + 1) % 4;
    await drill(p, target);
    const s = await p.eval(drillState);
    assert.match(s.title, new RegExp('^\\W*' + PRODUCTS[target]), 'drill title: ' + s.title);
  }));
});
it('G06 clicking a drilled chart restores all four series (02)', () => onPage('02-sales', async p => {
  await drill(p, 1);
  assert.equal((await p.eval(drillState)).series.length, 1, 'did not drill');
  await p.show('stacked');
  const [x, y] = await p.eval(() => { const r = __chart('stacked').getDom().getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.clickAt(x, y); await p.settle(600);
  assert.deepEqual((await p.eval(drillState)).series, PRODUCTS);
}));

it('G07 plan narrative matches the chart in every region and unfiltered cards say so (01)', () => onPage('01-executive', async p => {
  const unfiltered = () => p.eval(() => Object.fromEntries(['bullet', 'variance', 'compare'].map(id => [id, { text: __card(id).textContent,
    data: __chart(id) ? JSON.stringify(__chart(id).getOption().series.map(s => s.data)) : __card(id).querySelector('.body').textContent }])));
  const all = await unfiltered();
  for (const region of ['All', 'North', 'South', 'West']) {
    await filterClick(p, region); await p.settle();
    const r = await p.eval(() => { const s = __chart('target').getOption().series; const val = d => d.value ?? d;
      return { text: __card('hero').querySelector('.body').textContent, beat: s[0].data.filter((v, i) => val(v) > val(s[1].data[i])).length }; });
    const m = r.text.match(/(\d+) of (\d+) months/);
    if (m) assert.equal(+m[1], r.beat, `${region}: text says ${m[1]}, chart shows ${r.beat}`);
  }
  await filterClick(p, 'North'); await p.settle();
  const north = await unfiltered();
  for (const id of Object.keys(all)) assert.ok(north[id].data !== all[id].data || /all regions/i.test(north[id].text), `#${id} ignores the region filter without saying "All regions"`);
}));

it('G08 subtitle does not promise page-wide cross-filtering (02)', () => onPage('02-sales', async p => {
  const sub = await p.eval(() => document.querySelector('header .muted').textContent);
  assert.doesNotMatch(sub, /filter (the|this|the whole) page/i);
}));

it('G09 cost per lead and spend totals agree (13)', () => onPage('13-marketing', async p => {
  await p.showAll();
  const r = await p.eval(() => {
    const tile = [...__card('mk-summary').querySelectorAll('.kpi')].find(k => /cost per lead/i.test(k.parentElement.textContent)).querySelector('.v').textContent;
    const tb = __card('mk-table');
    return { tile, spend: [...tb.querySelectorAll('tbody tr')].map(r => r.cells[1].textContent), total: tb.querySelector('tfoot tr').cells[1].textContent, leads: tb.querySelector('tfoot tr').cells[2].textContent,
      chart: __chart('mk-spend').getOption().series.flatMap(s => s.data.map(d => d.value ?? d)).reduce((a, b) => a + b, 0) };
  });
  const total = num(r.total);
  assert.equal(r.spend.reduce((a, s) => a + num(s), 0), total, 'table rows do not sum to total');
  assert.equal(num(r.tile), Math.round(total * 1000 / num(r.leads)), `headline ${r.tile} vs table ${total}K / ${r.leads}`);
  assert.ok(Math.abs(r.chart - total) <= 1, `12-month chart total ${r.chart} vs table ${total}`);
}));

it('G10 incident headline, last chart month and log agree (19)', () => onPage('19-reliability', async p => {
  await p.showAll();
  const r = await p.eval(() => ({
    tile: [...__card('sr-summary').querySelectorAll('.kpi')].find(k => /incidents/i.test(k.parentElement.textContent)).querySelector('.v').textContent,
    last: Object.fromEntries(__chart('incidents').getOption().series.map(s => { const d = s.data.at(-1); return [s.name, d.value ?? d]; })),
    log: [...__card('log').querySelectorAll('tbody tr')].map(r => r.textContent.match(/SEV\d/)?.[0]).filter(Boolean) }));
  assert.equal(Object.values(r.last).reduce((a, b) => a + b, 0), num(r.tile), `last month ${JSON.stringify(r.last)} vs headline ${r.tile}`);
  for (const sev of new Set(r.log)) assert.ok(r.last[sev] >= r.log.filter(s => s === sev).length, `log has ${sev}, last month shows ${r.last[sev]}`);
}));

it('G11 the three status views add up to the six active projects (18)', () => onPage('18-projects', async p => {
  await p.showAll();
  let gantt = 0, rows = 0;
  for (const s of ['On track', 'Watch', 'Off track']) {
    await filterClick(p, s); await p.settle();
    gantt += await p.eval(() => __chart('gantt').getOption().yAxis[0].data.length);
    rows += await p.eval(() => __card('portfolio').querySelectorAll('tbody tr').length);
  }
  assert.deepEqual({ gantt, rows }, { gantt: 6, rows: 6 });
}));

it('G13 4h target line sits between the 2-4h and 4-8h bars (16)', () => onPage('16-support', async p => {
  await p.show('firstresponse'); await sleep(1200);
  const r = await p.eval(() => {
    const c = __chart('firstresponse'), at = i => c.convertToPixel({ xAxisIndex: 0 }, i);
    const lines = c.getZr().storage.getDisplayList(true).filter(e => e.shape && 'x1' in e.shape && e.style.lineDash && Math.abs(e.shape.x1 - e.shape.x2) < 1 && Math.abs(e.shape.y2 - e.shape.y1) > 40)
      .map(e => e.transformCoordToGlobal(e.shape.x1, e.shape.y1)[0]);
    return { lines, want: (at(3) + at(4)) / 2 };
  });
  assert.equal(r.lines.length, 1, 'target line not found');
  assert.ok(Math.abs(r.lines[0] - r.want) <= 2, `line at ${r.lines[0].toFixed(0)}px, boundary at ${r.want.toFixed(0)}px`);
}));

const BANNED = [
  ['02-sales', 'stacked', 'Stacked Area'], ['02-sales', 'stacked', 'Drill-Through'],
  ['16-support', 'sp-summary', 'Real-Time Monitoring'], ['19-reliability', 'sr-summary', 'Real-Time Monitoring'], ['19-reliability', 'uptime', 'Real-Time Monitoring'],
  ['16-support', 'atrisk', 'Interactive Data Grid'], ['17-inventory', 'inbound', 'Interactive Data Grid'],
  ['19-reliability', 'uptime', 'Calendar Heatmap'], ['19-reliability', 'latency', 'Anomaly Detection'],
];
it('G14 cards are not tagged with techniques they do not show, and the catalog agrees', async () => {
  const bad = [];
  for (const [page, card, tag] of BANNED) {
    await onPage(page, async p => {
      await p.key('Ctrl+K'); await p.settle(500); // loads the catalog the way a reader does
      const r = await p.eval((card, tag, page) => {
        const c = __card(card), grid = tag === 'Interactive Data Grid' && c.querySelector('th button,tbody button,th[tabindex]');
        return { onCard: !grid && [...c.querySelectorAll('.tags button')].some(b => b.textContent === tag),
          inCatalog: !grid && CATALOG.some(e => e.page === page + '.html' && e.id === card && e.tags.includes(tag)) };
      }, card, tag, page);
      if (r.onCard || r.inCatalog) bad.push(`${page} #${card} "${tag}"${r.onCard ? ' on card' : ''}${r.inCatalog ? ' in catalog' : ''}`);
    });
  }
  assert.deepEqual(bad, []);
});

// ---- keyboard access ----
const focusInfo = () => { const a = document.activeElement; return { tag: a.tagName, card: a.closest('.card')?.id || null, expanded: a.getAttribute('aria-expanded'), pressed: a.getAttribute('aria-pressed'), key: a.getAttribute('data-key'), text: (a.closest('th,tr')?.textContent || '').replace(/[▲▼▸▾✓]/g, '').trim() }; };
it('G15 keyboard sort keeps focus on the same header control (10)', () => onPage('10-datagrid', async p => {
  const focusHeader = () => p.eval(() => { const th = [...__card('datagrid').querySelectorAll('th')].find(t => /units/i.test(t.textContent)); (th.querySelector('button') || th).focus(); return document.activeElement.tagName; });
  assert.equal(await focusHeader(), 'BUTTON', 'header has no real button');
  for (const want of ['descending', 'ascending']) {
    await p.key('Enter');
    const f = await p.eval(focusInfo);
    assert.match(f.text, /^units/i, 'focus lost after sort: ' + JSON.stringify(f));
    assert.equal(await p.eval(() => document.activeElement.closest('th').getAttribute('aria-sort')), want);
  }
}));
for (const [page, card] of [['10-datagrid', 'datagrid'], ['12-finance', 'pl'], ['19-reliability', 'log']]) {
  for (const key of ['Enter', 'Space']) {
    it(`G15 ${key} expands a row and focus stays on its button (${page} #${card})`, () => onPage(page, async p => {
      await p.show(card);
      const state = await p.eval(card => {
        const all = [...__card(card).querySelectorAll('tbody button[aria-expanded]')];
        const b = all.find(b => b.getAttribute('aria-expanded') === 'false');
        if (!b) return null;
        b.focus(); return b.closest('tr').textContent.replace(/[▲▼▸▾✓]/g, '').trim();
      }, card);
      assert.ok(state, 'no row button with aria-expanded');
      for (const want of ['true', 'false']) {
        await p.key(key);
        const f = await p.eval(focusInfo);
        assert.deepEqual({ tag: f.tag, card: f.card, expanded: f.expanded, text: f.text }, { tag: 'BUTTON', card, expanded: want, text: state });
      }
    }));
  }
}
it('G15 keyboard row selection keeps focus on the scorecard button (13)', () => onPage('13-marketing', async p => {
  await p.show('mk-table');
  assert.ok(await p.eval(() => { const b = __card('mk-table').querySelector('tbody button'); b?.focus(); return !!b; }), 'no row button');
  await p.key('Enter');
  const f = await p.eval(focusInfo);
  assert.deepEqual({ tag: f.tag, card: f.card, pressed: f.pressed }, { tag: 'BUTTON', card: 'mk-table', pressed: 'true' });
}));

it('G16 the region filter can be set and cleared by keyboard (02)', () => onPage('02-sales', async p => {
  const data = () => p.eval(() => JSON.stringify(__chart('grouped').getOption().series.map(s => s.data)));
  const all = await data();
  const press = async re => {
    assert.ok(await p.eval(src => { const b = [...document.querySelectorAll('.filters button')].find(b => new RegExp(src, 'i').test(b.textContent.trim())); b?.focus(); return !!b; }, re.source), 'no filter button matching ' + re);
    await p.key('Enter'); await p.settle(400);
  };
  await press(/^north$/);
  assert.notEqual(await data(), all, 'filter not applied');
  await press(/^all( regions)?$/);
  assert.equal(await data(), all);
}));

it('G17 drill state survives a theme toggle (02)', () => onPage('02-sales', async p => {
  await drill(p, 1);
  const before = await p.eval(drillState);
  assert.equal(before.series.length, 1, 'did not drill');
  await p.theme(); await p.settle(600);
  const after = await p.eval(drillState);
  assert.deepEqual([after.title, after.cats, after.data.map(d => d.v)], [before.title, before.cats, before.data.map(d => d.v)]);
}));
it('G17 expanded hierarchy rows survive a theme toggle (06)', () => onPage('06-hierarchy', async p => {
  await p.show('htable');
  const visible = () => p.eval(() => [...__card('htable').querySelectorAll('tbody tr')].filter(r => !r.hidden && r.getClientRects().length).map(r => r.cells[0].textContent.replace(/[▸▾]/g, '').trim()));
  const closed = await visible();
  await p.eval(async () => { const t = __card('htable').querySelector('tbody button') || __card('htable').querySelector('tbody tr'); t.click(); await __raf(); });
  const open = await visible();
  assert.ok(open.length > closed.length, 'row did not expand');
  await p.theme(); await p.show('htable');
  assert.deepEqual(await visible(), open);
}));
it('G17 the order detail view survives a theme toggle (10)', () => onPage('10-datagrid', async p => {
  const title = () => p.eval(() => __card('datagrid').querySelector('.body h2,.body h3')?.textContent || null);
  await p.eval(async () => { __card('datagrid').querySelector('[data-drill],tbody a').click(); await __raf(); });
  const before = await title();
  assert.match(before || '', /Order \d+/);
  await p.theme();
  assert.equal(await title(), before);
}));

it('G18 date box and range buttons never both claim the range (03)', () => onPage('03-markets', async p => {
  const state = () => p.eval(() => { const i = document.querySelector('.filters input[type=date]'), d = __chart('candles').getOption().xAxis[0].data;
    return { date: i.value, first: d[0], n: d.length, pressed: [...document.querySelectorAll('.filters button[aria-pressed=true]')].map(b => parseInt(b.textContent, 10)) }; });
  await p.eval(async () => { const i = document.querySelector('.filters input[type=date]'); const d = new Date(i.min); d.setUTCDate(d.getUTCDate() + 30); i.value = d.toISOString().slice(0, 10); i.dispatchEvent(new Event('change', { bubbles: true })); await __raf(); });
  let s = await state();
  assert.equal(s.n, 150);
  assert.deepEqual(s.pressed.filter(n => n !== s.n), [], 'a range button is still pressed');
  await filterClick(p, '30D'); await p.settle();
  s = await state();
  assert.equal(s.n, 30);
  assert.ok(s.date === '' || s.date === s.first, `date box still reads ${s.date}, chart starts ${s.first}`);
}));

it('G19 search does not match across rep and product (10)', () => onPage('10-datagrid', async p => {
  const count = q => p.eval(async q => { const i = document.querySelector('.filters input'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); await __raf(); return +__card('datagrid').querySelector('tfoot th').textContent.match(/\d+/)[0]; }, q);
  assert.ok(await count('ines') > 0);
  assert.ok(await count('audio') > 0);
  assert.equal(await count('saud'), 0);
}));

it('G20 stream axis spans the real 90 second window (09)', () => onPage('09-operations', async p => {
  await p.show('rps');
  for (const id of ['rps', 'latency']) assert.equal(await p.eval(id => __chart(id).getOption().xAxis[0].data[0], id), '-90s');
}));

it('G21 DB.esc escapes markup characters', () => onFixture(async p => {
  const r = await p.eval(() => typeof DB.esc === 'function' ? DB.esc('<img src=x a="1" b=\'2\'>&') : null);
  assert.ok(r !== null, 'DB.esc is missing');
  assert.doesNotMatch(r, /[<>"']/);
  assert.match(r, /&amp;$/);
}));
it('G21 tooltip formatters escape markup in names (02, 07, 09, 13)', async () => {
  const bad = [];
  for (const [page, card] of [['02-sales', 'marimekko'], ['07-geo', 'choropleth'], ['07-geo', 'bubblemap'], ['09-operations', 'calendar'], ['13-marketing', 'mk-unit']]) {
    await onPage(page, async p => {
      await p.show(card);
      const out = await p.eval(card => {
        const evil = '<img src=x>';
        const value = card === 'calendar' ? [evil, 3] : [1, 2, 3, 4, 0];
        return String(__chart(card).getOption().tooltip[0].formatter({ name: evil, seriesName: evil, value, data: { name: evil, value }, dataIndex: 0 }));
      }, card);
      if (/<img/i.test(out)) bad.push(`${page} #${card}: ${out.slice(0, 80)}`);
    });
  }
  assert.deepEqual(bad, []);
});

const itemColors = card => __chart(card).getOption().series.flatMap(s => [s.itemStyle?.color, s.color, ...(s.data || []).map(d => d?.itemStyle?.color)]).concat(__chart(card).getOption().visualMap?.[0]?.inRange?.color || []).filter(c => typeof c === 'string');
for (const [page, card] of [['02-sales', 'funnel'], ['14-product', 'retention'], ['19-reliability', 'incidents'], ['13-marketing', 'mk-funnel']]) {
  it(`G22 chart colours follow the theme (${page} #${card})`, () => onPage(page, async p => {
    await p.show(card);
    const a = await p.eval(itemColors, card);
    await p.theme(); await p.show(card);
    const b = await p.eval(itemColors, card);
    assert.ok(a.length, 'no explicit colours');
    assert.notDeepEqual(b, a, 'same colours in both themes: ' + a.join(' '));
  }));
}
it('G22 pages 01 and 03 use the segmented range control', async () => {
  for (const page of ['01-executive', '03-markets']) {
    await onPage(page, async p => assert.ok(await p.eval(() => !!document.querySelector('.filters [role=group][aria-label] button[aria-pressed]')), page + ': hand-built filter'));
  }
});

it('G23 design page states the real card padding and dark tokens (11)', () => onPage('11-design', async p => {
  const r = await p.eval(async () => {
    const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const hex = c => { g.fillStyle = c.trim(); g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).join(); };
    const rows = [...__card('spacing').querySelectorAll('.bar,tr,li')].filter(e => /card padding/i.test(e.textContent));
    const stated = rows.map(e => parseInt(e.textContent.match(/(\d+)\s*px/)?.[1], 10));
    const real = parseInt(getComputedStyle(__card('spacing')).paddingTop, 10);
    const sample = __card('modes').querySelector('[data-theme=dark]'), s = getComputedStyle(sample);
    const got = [hex(s.backgroundColor), hex(s.color)];
    document.documentElement.dataset.theme = 'dark';
    const root = getComputedStyle(document.documentElement);
    const surface = hex(root.getPropertyValue('--surface')), page = hex(root.getPropertyValue('--page')), ink = hex(root.getPropertyValue('--ink'));
    return { stated, real, got, surface, page, ink };
  });
  assert.ok(r.stated.includes(r.real), `spacing card says ${r.stated}, padding is ${r.real}px`);
  assert.ok([r.surface, r.page].includes(r.got[0]), `dark sample background ${r.got[0]} is not a token (${r.surface} / ${r.page})`);
  assert.equal(r.got[1], r.ink);
}));

it('G24 the selected scorecard row is marked in text and ARIA (13)', () => onPage('13-marketing', async p => {
  await p.show('mk-table');
  const r = await p.eval(async () => {
    const row = () => [...__card('mk-table').querySelectorAll('tbody tr')].find(r => /Search/.test(r.textContent));
    (row().querySelector('button') || row()).click(); await __raf();
    return { check: row().textContent.includes('✓'), pressed: !!row().querySelector('[aria-pressed=true]') || row().getAttribute('aria-selected') === 'true' };
  });
  assert.deepEqual(r, { check: true, pressed: true });
}));

it('G25 off-screen maps are built on demand (card lazy:true)', () => onFixture(async p => {
  const has = () => p.eval(() => !!__chart('far'));
  await p.eval(() => { const opt = () => ({ series: [{ type: 'pie', data: [1] }] });
    DB.card({ id: 'pad', title: 'pad', w: 12, h: 3000, render: () => {} }); DB.card({ id: 'far', title: 'far', w: 12, h: 300, lazy: true, option: opt }); });
  await p.settle(400);
  assert.equal(await has(), false, 'lazy card was drawn while far off screen');
  await p.show('far'); await p.settle(400);
  assert.equal(await has(), true, 'lazy card not drawn when scrolled to');
}));
it('G25 page 07 does not build the flow map at load and toggles theme within 1s', () => onPage('07-geo', async p => {
  assert.equal(await p.eval(() => !!__chart('flowmap')), false, 'flow map built at load');
  const ms = await p.eval(() => { const t = performance.now(); DB.toggleTheme(); return performance.now() - t; });
  assert.ok(ms < 1000, `theme toggle blocked ${ms.toFixed(0)}ms`);
}));
it('G25 the off-screen flow effect costs no idle CPU (07)', () => onPage('07-geo', async p => {
  await p.showAll(); await sleep(1500);
  const busy = async () => {
    const t = async () => Object.fromEntries((await p.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const a = await t(); await sleep(4000); const b = await t();
    return (b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp);
  };
  const withFlow = await busy();
  await p.eval(() => __chart('flowmap')?.dispose()); await sleep(500);
  const without = await busy();
  assert.ok(withFlow - without < 0.05, `idle CPU ${(withFlow * 100).toFixed(1)}% with the off-screen flow map, ${(without * 100).toFixed(1)}% without`);
}));

it('G26 globe draws at most once per frame while dragged (07)', () => onPage('07-geo', async p => {
  await p.show('globe'); await p.settle(500);
  const [x, y] = await p.eval(() => { const r = __card('globe').querySelector('canvas').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse('mousePressed', x, y);
  const r = await p.eval(async (x, y) => {
    const cv = __card('globe').querySelector('canvas'), g = cv.getContext('2d'), clear = g.clearRect.bind(g);
    let n = 0; g.clearRect = (...a) => { n++; clear(...a); };
    await new Promise(requestAnimationFrame);
    for (let i = 1; i <= 10; i++) cv.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: x + i, clientY: y, bubbles: true }));
    const sync = n; await __raf();
    return { sync, total: n };
  }, x, y);
  await p.mouse('mouseReleased', x + 10, y);
  assert.ok(r.total >= 1, 'drag did not redraw');
  assert.ok(r.total <= 1, `10 moves in one frame drew ${r.total} times`);
}));

it('G-N01 finance: quarter money in minus out equals closing minus opening (12)', () => onPage('12-finance', async p => {
  await p.showAll();
  const r = await p.eval(() => {
    const val = d => d && typeof d === 'object' ? d.value : d;
    const flows = __chart('inout').getOption().series.map(s => s.data.map(val).slice(-3).reduce((a, b) => a + b, 0));
    const b = __chart('cashbridge').getOption(), amounts = b.series.at(-1).data.map(val);
    const run = __chart('runway').getOption().series[0].data.map(val).filter(v => v != null);
    return { net: flows[0] - flows[1], change: amounts.at(-1) - amounts[0], closing: amounts.at(-1), runway: run.at(-1) };
  });
  assert.equal(r.net, r.change, `money in-out ${r.net}, bridge change ${r.change}`);
  assert.equal(r.runway, r.closing, 'runway actual does not end at the closing balance');
}));

it('G-N02 forecast history and forecast share one hue (03)', () => onPage('03-markets', async p => {
  await p.show('forecast');
  const c = await p.eval(() => Object.fromEntries(__chart('forecast').getModel().getSeries().map(s => [s.name, s.getData().getVisual('style')[s.getData().getVisual('drawType')]])));
  assert.ok(c.Forecast, 'no forecast colour');
  assert.equal(c.Actual, c.Forecast);
}));

it('G-N03 calendar low-incident days are Saturday and Sunday (09)', () => onPage('09-operations', async p => {
  await p.show('calendar');
  const days = await p.eval(() => __chart('calendar').getOption().series[0].data.map(d => d.value || d));
  const sum = Array(7).fill(0), n = Array(7).fill(0);
  for (const [date, v] of days) { const d = new Date(date + 'T00:00:00Z').getUTCDay(); sum[d] += v; n[d]++; }
  const low = sum.map((s, d) => [s / n[d], d]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]).sort();
  assert.deepEqual(low, [0, 6], 'quietest weekdays (0=Sun): ' + low);
}));
