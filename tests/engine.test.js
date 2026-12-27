'use strict';
// Regression tests for docs/audit/validated-engine.md (shared engine). E-N01 is that file's N01.
const test = require('node:test'), assert = require('node:assert/strict');
const { sleep, onPage, onFixture, parseCSV } = require('./lib/harness');

const it = (name, fn) => test(name, { timeout: 300000 }, fn);
const norm = s => String(s).trim().toLowerCase();

for (const id of ['01-executive', '02-sales', '05-statistics']) {
  it(`E-N01 theme toggle restyles every chart on ${id}`, () => onPage(id, async p => {
    await p.showAll();
    for (let n = 0; n < 2; n++) {
      await p.theme();
      await p.showAll();
      const bad = await p.eval(() => {
        const t = DB.T(), same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
        return __charts().flatMap(({ id, c }) => {
          const o = c.getOption(), out = [];
          if (o.tooltip?.[0] && !same(o.tooltip[0].backgroundColor, t.surface)) out.push(`${id} tooltip ${o.tooltip[0].backgroundColor} != ${t.surface}`);
          for (const k of ['xAxis', 'yAxis']) {
            const col = o[k]?.[0]?.axisLabel?.color;
            if (col && !same(col, t.ink2)) out.push(`${id} ${k} label ${col} != ${t.ink2}`);
          }
          return out;
        });
      });
      assert.deepEqual(bad, [], `after toggle ${n + 1}`);
    }
  }));
}

// ---- data table ----
// each source point must appear as a row naming both categories and carrying the value
function missingPoints(table, points) {
  const rows = table.rows.map(r => ({ cells: r, text: r.join(' | ') }));
  return points.filter(({ names, value }) => !rows.some(r => {
    const i = r.cells.findIndex(c => c.replace(/[,%$\s]/g, '') === String(value));
    if (i < 0) return false;
    const rest = r.cells.filter((_, j) => j !== i).join(' | ');
    return names.every(n => rest.includes(n));
  }));
}
for (const [label, page, card] of [['heatmap', '16-support', 'arrivals'], ['cohort', '04-customer', 'cohort'], ['correlation', '05-statistics', 'corr']]) {
  it(`E01 ${label} table rows name row, column and value (${page} #${card})`, () => onPage(page, async p => {
    await p.show(card);
    const points = await p.eval(card => {
      const o = __chart(card).getOption();
      return o.series[0].data.map(d => Array.isArray(d) ? d : d.value).map(([x, y, v]) => ({ names: [o.xAxis[0].data[x], o.yAxis[0].data[y]].map(String), value: v }));
    }, card);
    const table = await p.dataTable(card);
    const missing = missingPoints(table, points);
    assert.equal(missing.length, 0, `${missing.length}/${points.length} points missing, e.g. ${JSON.stringify(missing[0])}; first rows ${JSON.stringify(table.rows.slice(0, 2))}`);
  }));
}
it('E01 calendar table rows pair each date with its value (09 #calendar)', () => onPage('09-operations', async p => {
  await p.show('calendar');
  const days = await p.eval(() => __chart('calendar').getOption().series[0].data.map(d => d.value || d));
  const table = await p.dataTable('calendar');
  const missing = missingPoints(table, days.map(([date, v]) => ({ names: [date], value: v })));
  assert.equal(missing.length, 0, `${missing.length}/365 missing; first rows ${JSON.stringify(table.rows.slice(0, 2))}`);
}));
it('E01 scatter table rows carry each point name with x and y (18 #risk)', () => onPage('18-projects', async p => {
  await p.show('risk');
  const pts = await p.eval(() => __chart('risk').getOption().series[0].data);
  const t = await p.dataTable('risk');
  for (const d of pts) {
    const row = t.rows.find(r => r.join(' | ').includes(d.name));
    assert.ok(row, 'no row for ' + d.name);
    const nums = row.join(' ').replace(d.name, '').match(/-?\d+(\.\d+)?/g) || [];
    for (const v of d.value) assert.ok(nums.includes(String(v)), `${d.name}: ${v} missing in ${JSON.stringify(row)}`);
  }
}));
it('E01 map table rows name the place, not an index (07 #bubblemap)', () => onPage('07-geo', async p => {
  await p.show('bubblemap');
  const pts = await p.eval(() => __chart('bubblemap').getOption().series[0].data);
  const t = await p.dataTable('bubblemap');
  for (const d of pts) {
    const row = t.rows.find(r => r.some(c => c.includes(d.name)));
    assert.ok(row, 'no row for ' + d.name);
    // one value per cell, not the raw "lon, lat, value" triple
    assert.ok(row.some(c => c.replace(/,/g, '') === String(d.value[2])), `${d.name}: no cell holds the value ${d.value[2]}: ${JSON.stringify(row)}`);
  }
}));
it('E01 candlestick table labels open, close, low and high (03 #candles)', () => onPage('03-markets', async p => {
  await p.show('candles');
  const src = await p.eval(() => { const o = __chart('candles').getOption(); const s = o.series.findIndex(s => s.type === 'candlestick'); return { date: o.xAxis[0].data[0], v: (o.series[s].data[0].value || o.series[s].data[0]).slice(-4) }; });
  const t = await p.dataTable('candles');
  const all = [...t.head, ...t.rows.filter(r => r.join('|').includes(src.date)).flat()].join(' | ');
  for (const re of [/\bopen\b|\bO\b/i, /\bclose\b|\bC\b/i, /\blow\b|\bL\b/i, /\bhigh\b|\bH\b/i]) assert.match(all, re);
  for (const v of src.v) assert.ok(all.replace(/,/g, '').includes(String(v)), `value ${v} missing for ${src.date}: ${all.slice(0, 200)}`);
}));
it('E01 a card can supply its own table rows with table:()=>({head,rows})', () => onFixture(async p => {
  await p.eval(() => { DB.card({ id: 'own', title: 'Own', option: () => ({ series: [{ type: 'pie', data: [1] }] }), table: () => ({ head: ['Who', 'How much'], rows: [['Ann', 3], ['Bo', 4]] }) }); });
  const t = await p.dataTable('own');
  assert.deepEqual(t, { head: ['Who', 'How much'], rows: [['Ann', '3'], ['Bo', '4']] });
}));

for (const [page, card, max] of [['02-sales', 'waterfall', 6], ['12-finance', 'cashbridge', 7], ['01-executive', 'bullet', 10]]) {
  it(`E02 no helper series listed as data (${page} #${card})`, () => onPage(page, async p => {
    const t = await p.dataTable(card);
    assert.ok(!/starts at|band|width/i.test(t.rows.join(' ')), 'helper series name listed');
    assert.ok(t.rows.length <= max, `${t.rows.length} rows, at most ${max} real values: ${JSON.stringify(t.rows.slice(0, 4))}`);
  }));
}
it('E02 forecast table has real Low and High bounds, no interval width (03 #forecast)', () => onPage('03-markets', async p => {
  const t = await p.dataTable('forecast');
  const all = [...t.head, ...t.rows.flat()].join(' | ');
  assert.doesNotMatch(all, /interval width/i);
  assert.match(all, /\blow\b/i);
  assert.match(all, /\bhigh\b/i);
  // in either layout the bounds must bracket the forecast values
  const col = n => t.head.findIndex(h => new RegExp('^' + n, 'i').test(h));
  let low, high, fc;
  if (col('low') >= 0) { const r = t.rows.filter(r => r[col('low')] && r[col('forecast')]).at(-1); [low, high, fc] = ['low', 'high', 'forecast'].map(n => parseFloat(r[col(n)].replace(/,/g, ''))); }
  else [low, high, fc] = [/^low/i, /^high/i, /^forecast/i].map(re => parseFloat(t.rows.filter(r => r.some(c => re.test(c))).at(-1).at(-1).replace(/,/g, '')));
  assert.ok(low < fc && fc < high, `low ${low}, forecast ${fc}, high ${high}`);
}));

const barCard = (cats, data, name = 'S') => [cats, data, name];
const addBar = (p, [cats, data, name]) => p.eval((cats, data, name) => { DB.card({ id: 'bar', title: 'Bar', option: () => ({ xAxis: { type: 'category', data: cats }, yAxis: {}, series: [{ name, type: 'bar', data }] }) }); }, cats, data, name);

it('E03 CSV starts with a BOM and holds raw numbers', () => onFixture(async p => {
  const data = [12000, 1234567, 999999.5, -5];
  await addBar(p, barCard(['a', 'b', 'c', 'd'], data));
  await p.dataTable('bar');
  const { bom, text } = await p.csv('bar');
  assert.deepEqual(bom, [0xEF, 0xBB, 0xBF], 'no UTF-8 BOM');
  const cells = parseCSV(text).slice(1).map(r => r.at(-1));
  assert.deepEqual(cells.map(Number), data, 'cells were ' + JSON.stringify(cells));
}));

const EVIL = '<img src=x onerror="window.__pwn=1">';
it('E04 markup in series and category names is shown literally and does not run', () => onFixture(async p => {
  await addBar(p, barCard([EVIL], [1], EVIL));
  const t = await p.dataTable('bar');
  await sleep(200);
  assert.equal(await p.eval('window.__pwn||0'), 0, 'injected handler ran');
  assert.equal(await p.eval(() => __card('bar').querySelectorAll('.overlay img').length), 0);
  assert.ok(t.rows.flat().includes(EVIL), 'name not shown literally: ' + JSON.stringify(t.rows));
}));

it('E05 title, sub, KPI value and note, and tile label are inert', () => onFixture(async p => {
  await p.eval(evil => {
    DB.card({ id: 'x', title: evil, sub: evil, render: (el, t) => {
      const k = DB.el('div'); el.append(k); DB.kpi(k, { value: evil, delta: 1, note: evil }, t);
      DB.tiles(el, [[evil, { value: '1' }]], t); } });
  }, EVIL);
  await sleep(300);
  assert.equal(await p.eval('window.__pwn||0'), 0, 'injected handler ran');
  assert.equal(await p.eval(() => __card('x').querySelectorAll('img').length), 0);
  assert.ok(await p.eval(evil => __card('x').querySelector('h2').textContent === evil, EVIL), 'title not literal');
}));
it('E05 progress meter stays within 0-100 and takes no style injection', () => onFixture(async p => {
  const r = await p.eval(() => {
    const out = [];
    DB.card({ id: 'm', title: 'm', render: (el, t) => [150, -20, '50%;background:rgb(255, 0, 0)'].forEach(progress => { const k = DB.el('div'); el.append(k); DB.kpi(k, { value: 1, progress }, t); }) });
    __card('m').querySelectorAll('.meter i').forEach(i => out.push({ style: i.style.width, ratio: parseFloat(i.style.width), bg: i.style.background }));
    return out;
  });
  assert.equal(r.length, 3);
  for (const m of r) { assert.ok(!(m.ratio < 0 || m.ratio > 100), 'width ' + m.style); assert.equal(m.bg, ''); }
}));

it('E06 CSV formula guard covers minus and tab but leaves plain numbers', () => onFixture(async p => {
  const names = ['-2+3', '\tTAB', '=1+1', '+A1', '@x', 'plain'];
  await addBar(p, barCard(names, [-5, -5, -5, -5, -5, -5]));
  await p.dataTable('bar');
  const rows = parseCSV((await p.csv('bar')).text).slice(1);
  const all = rows.map(r => r.join('\u0001')).join('\u0002');
  for (const n of names.slice(0, 5)) assert.ok(rows.some(r => r.includes("'" + n)), `${JSON.stringify(n)} not prefixed: ${JSON.stringify(rows)}`);
  assert.ok(!all.includes("'-5"), 'negative number was prefixed');
  assert.ok(rows.every(r => r.at(-1) === '-5'), 'numbers: ' + JSON.stringify(rows.map(r => r.at(-1))));
}));

it('E07 one throwing card does not stop creation or redraw of the others', () => onFixture(async p => {
  const r = await p.eval(() => {
    window.n = { b: 0, c: 0 }; let boom = false, threw = [];
    const opt = () => ({ series: [{ type: 'pie', data: [1] }] });
    const add = s => { try { return DB.card(s); } catch (e) { threw.push(s.id + ' at creation'); } };
    add({ id: 'a', title: 'a', option: () => { if (boom) throw new Error('boom'); return opt(); } });
    add({ id: 'r', title: 'r', render: () => { throw new Error('render boom'); } });
    add({ id: 'b', title: 'b', option: () => { n.b++; return opt(); } });
    add({ id: 'c', title: 'c', render: () => { n.c++; } });
    boom = true;
    try { DB.redraw(); } catch (e) { threw.push('redraw: ' + e.message); }
    return { threw, n };
  });
  assert.deepEqual(r.threw, []);
  assert.deepEqual(r.n, { b: 2, c: 2 });
}));

it('E08 render may return a cleanup function, run before each redraw', () => onFixture(async p => {
  const r = await p.eval(() => {
    let made = 0, cleaned = 0;
    const card = DB.card({ id: 'a', title: 'a', render: () => { made++; return () => cleaned++; } });
    DB.redraw(); DB.redraw(); card.redraw();
    return { made, cleaned };
  });
  assert.deepEqual(r, { made: 4, cleaned: 3 });
}));
it('E08 live interval and Leaflet map counts do not grow with theme toggles (08)', () => onPage('08-logistics', async p => {
  await p.showAll();
  const count = () => p.eval(() => ({ intervals: __iv.size, maps: __maps.filter(m => !m.dead).length }));
  await sleep(500);
  const before = await count();
  for (let i = 0; i < 6; i++) { await p.theme(); await p.showAll(); }
  await sleep(800);
  assert.deepEqual(await count(), before);
}));

it('E09 an open data table is current or closed after DB.redraw()', () => onFixture(async p => {
  await p.eval(() => { window.v = 111; DB.card({ id: 'a', title: 'a', option: () => ({ xAxis: { type: 'category', data: ['k'] }, yAxis: {}, series: [{ type: 'bar', data: [v] }] }) }); });
  await p.dataTable('a');
  const text = await p.eval(async () => { v = 222; DB.redraw(); await __raf(); return __card('a').querySelector('.overlay')?.textContent || null; });
  if (text !== null) { assert.match(text, /222/); assert.doesNotMatch(text, /111/); }
}));

it('E10 a dataset-driven chart fills the data table', () => onFixture(async p => {
  await p.eval(() => { DB.card({ id: 'a', title: 'a', option: () => ({ dataset: { source: [['product', 'units'], ['Alpha', 5], ['Beta', 7]] }, xAxis: { type: 'category' }, yAxis: {}, series: [{ type: 'bar' }] }) }); });
  const t = await p.dataTable('a');
  assert.equal(t.rows.length, 2, JSON.stringify(t.rows));
  assert.match(t.rows[0].join(' '), /Alpha.*5/);
  assert.match(t.rows[1].join(' '), /Beta.*7/);
}));

it('E11 sparkline handles empty, single, NaN and very large inputs', () => onFixture(async p => {
  const r = await p.eval(() => [[], [5], [1, NaN, 3, 4], Array.from({ length: 300000 }, (_, i) => i % 100)].map(v => { try { return { out: DB.sparkline(v, '#000') }; } catch (e) { return { err: e.message.slice(0, 60) }; } }));
  assert.deepEqual(r.map(x => x.err), [undefined, undefined, undefined, undefined]);
  assert.equal(r[0].out, '');
  assert.equal(r[1].out, '');
  for (const x of r.slice(2)) { assert.match(x.out, /<polyline/); assert.doesNotMatch(x.out, /NaN|Infinity/); }
}));

it('E12 fmt edge values', () => onFixture(async p => {
  const got = await p.eval(() => [undefined, null, NaN, Infinity, -Infinity, 999999, 1e9, -0, 0, 12000, 1234.5].map(v => DB.fmt(v)));
  assert.deepEqual(got, ['–', '–', '–', '–', '–', '1.0M', '1.0B', '0', '0', '12.0K', '1,234.5']);
}));

it('E13 KPI delta: NaN skipped, float noise rounded, zero is neutral', () => onFixture(async p => {
  const r = await p.eval(() => {
    const k = (delta, good) => { const b = DB.el('div'); document.body.append(b); DB.kpi(b, { value: 1, delta, good }, DB.T()); return { text: b.textContent, up: !!b.querySelector('.up'), down: !!b.querySelector('.down') }; };
    return { nan: k(NaN, true), noise: k(0.1 + 0.2, true), zero: k(0, false) };
  });
  assert.doesNotMatch(r.nan.text, /NaN/);
  assert.match(r.noise.text, /(^|[^\d.])0\.3%/);
  assert.ok(!r.zero.up && !r.zero.down, 'zero delta coloured: ' + JSON.stringify(r.zero));
}));

const navState = () => {
  const links = [...document.querySelectorAll('.side a')];
  const focusable = links.filter(a => { document.activeElement.blur(); a.focus(); return document.activeElement === a; }).length;
  document.activeElement.blur();
  return { focusable, total: links.length, expanded: document.querySelector('.menu').getAttribute('aria-expanded') };
};
it('E14 mobile sidebar: closed nav not focusable, aria-expanded, Escape closes', () => onPage('01-executive', async p => {
  let s = await p.eval(navState);
  assert.equal(s.focusable, 0, 'closed nav links take focus');
  assert.equal(s.expanded, 'false');
  await p.eval(() => document.querySelector('.menu').click()); await p.settle(400);
  s = await p.eval(navState);
  assert.equal(s.focusable, s.total);
  assert.equal(s.expanded, 'true');
  await p.key('Escape'); await p.settle(400);
  s = await p.eval(navState);
  assert.equal(s.focusable, 0, 'Escape did not close');
  assert.equal(s.expanded, 'false');
}, { width: 390, height: 844 }));

const expand = id => { const b = __card(id).querySelector('[aria-label="Expand"]'); b.focus(); b.click(); };
it('E15 full-screen card is a modal dialog with inert background and focus return', () => onPage('01-executive', async p => {
  await p.eval(expand, 'target'); await p.settle();
  const r = await p.eval(() => {
    const c = __card('target'), a = document.querySelector('.side a');
    a.focus(); const leaked = document.activeElement === a;
    c.querySelector('[aria-label="Expand"]').focus();
    return { role: c.getAttribute('role'), modal: c.getAttribute('aria-modal'), leaked };
  });
  assert.deepEqual(r, { role: 'dialog', modal: 'true', leaked: false });
  await p.key('Escape');
  const after = await p.eval(() => ({ max: __card('target').classList.contains('max'), label: document.activeElement.getAttribute('aria-label'), card: document.activeElement.closest('.card')?.id }));
  assert.deepEqual(after, { max: false, label: 'Expand', card: 'target' });
  assert.ok(await p.eval(() => { const a = document.querySelector('.side a'); a.focus(); return document.activeElement === a; }), 'background stayed inert');
}));

it('E16 first Escape closes only the search palette, second the full-screen card', () => onPage('01-executive', async p => {
  await p.eval(expand, 'target');
  await p.key('Ctrl+K'); await p.settle(500);
  assert.ok(await p.eval(() => !!document.querySelector('dialog[open]')), 'palette did not open');
  const state = () => p.eval(() => ({ pal: !!document.querySelector('dialog[open]'), max: !!document.querySelector('.card.max') }));
  await p.key('Escape');
  assert.deepEqual(await state(), { pal: false, max: true });
  await p.key('Escape');
  assert.deepEqual(await state(), { pal: false, max: false });
}));

// composite every ancestor background, then the text colour, on a 1px canvas
const contrast = selector => {
  const el = document.querySelector(selector), cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const g = cv.getContext('2d', { willReadFrequently: true }), chain = [];
  for (let e = el; e; e = e.parentElement) chain.unshift(getComputedStyle(e).backgroundColor);
  const px = () => [...g.getImageData(0, 0, 1, 1).data].slice(0, 3);
  const lum = c => c.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1, 1);
  chain.forEach(c => { g.fillStyle = c; g.fillRect(0, 0, 1, 1); });
  const bg = lum(px());
  g.fillStyle = getComputedStyle(el).color; g.fillRect(0, 0, 1, 1);
  const fg = lum(px());
  return +((Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05)).toFixed(2);
};
for (const theme of ['light', 'dark']) {
  it(`E17 ${theme} link, active nav and danger text contrast >= 4.5`, () => onFixture(async p => {
    if (theme === 'dark') await p.theme();
    await p.eval(() => {
      DB.card({ id: 'c', title: 'c', render: el => el.innerHTML = '<a href="#c" id="link-surface">link</a> <span class="down" id="danger">down</span>' });
      document.querySelector('.wrap').insertAdjacentHTML('beforeend', '<a href="#c" id="link-page">link</a>');
    });
    await sleep(300);
    const bad = [];
    for (const s of ['#link-surface', '#link-page', '.side a[aria-current=page]', '#danger']) {
      const r = await p.eval(contrast, s);
      if (r < 4.5) bad.push(`${s} ${r}`);
    }
    assert.deepEqual(bad, []);
  }));
  it(`E17 ${theme} in-mark labels contrast >= 4.5 with their fill (01, 02, 06, 07, 13, 19)`, async () => {
    const bad = [];
    for (const id of ['01-executive', '02-sales', '06-hierarchy', '07-geo', '13-marketing', '19-reliability']) {
      await onPage(id, async p => {
        const current = await p.eval(() => document.documentElement.dataset.theme);
        if (current !== theme) await p.theme();
        await p.showAll();
        bad.push(...await p.eval(page => {
          const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          const rgb = c => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
          const lum = c => c.slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
          const ratio = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
          // what is painted when a fill is translucent over the card surface
          const over = (fill, alpha) => { g.clearRect(0, 0, 1, 1); g.fillStyle = DB.T().surface; g.fillRect(0, 0, 1, 1); g.globalAlpha = alpha; g.fillStyle = fill; g.fillRect(0, 0, 1, 1); g.globalAlpha = 1; const [r, gr, b] = g.getImageData(0, 0, 1, 1).data; return `rgb(${r},${gr},${b})`; };
          const out = new Set();
          for (const { id, c } of __charts()) {
            const o = c.getOption();
            const check = (label, fill) => { if (typeof label === 'string' && typeof fill === 'string') { const r = ratio(label, fill); if (r < 4.5) out.add(`${page} #${id}: ${label} on ${fill} = ${r.toFixed(2)}`); } };
            o.series.forEach((s, i) => {
              const own = s.itemStyle?.color || s.color || o.color[i % o.color.length];
              const inside = (s.type === 'funnel' && s.label?.position === 'inside') || s.type === 'treemap' || s.type === 'sunburst' || (s.type === 'scatter' && s.label?.show && s.label.position === 'inside');
              // treemap and sunburst label parents as well as leaves
              if (inside) { const walk = (d, depth) => { const fill = typeof d?.itemStyle?.color === 'string' ? d.itemStyle.color : own;
                  if (d?.value !== undefined || d?.children) check(d.label?.color || s.label?.color, over(fill, d.itemStyle?.opacity ?? s.levels?.[depth]?.itemStyle?.opacity ?? 1));
                  d?.children?.forEach(k => walk(k, depth + 1)); }; s.data.forEach(d => walk(d, 1)); }
              if (s.markPoint?.data?.length && s.markPoint.label?.show !== false) check(s.markPoint.label?.color, s.markPoint.itemStyle?.color || own);
            });
          }
          return [...out];
        }, id));
      });
    }
    assert.equal(bad.length, 0, `${bad.length} low-contrast label/fill pairs:\n${bad.slice(0, 12).join('\n')}`);
  });
}

it('E18 every chart and role=img has an accessible name; meters have a role', async () => {
  const bad = [];
  for (const id of ['01-executive', '04-customer', '09-operations']) {
    await onPage(id, async p => {
      await p.showAll();
      bad.push(...await p.eval(page => {
        const name = e => (e.getAttribute('aria-label') || e.querySelector(':scope>title')?.textContent || (e.getAttribute('aria-labelledby') && 'ref') || '').trim();
        const out = [];
        for (const { id, host } of __charts()) if (![host, ...host.querySelectorAll('[aria-label]')].some(name)) out.push(`${page} chart #${id} unnamed`);
        document.querySelectorAll('[role=img]').forEach(e => { if (!name(e)) out.push(`${page} role=img in #${e.closest('.card')?.id} unnamed`); });
        document.querySelectorAll('.meter').forEach(e => { if (!['meter', 'progressbar', 'img'].includes(e.getAttribute('role'))) out.push(`${page} meter in #${e.closest('.card')?.id} has no role`); });
        return [...new Set(out)];
      }, id));
    });
  }
  assert.deepEqual(bad, []);
});
it('E18 search palette exposes listbox and option roles', () => onPage('01-executive', async p => {
  await p.key('Ctrl+K'); await p.settle(500);
  const r = await p.eval(() => ({ list: document.querySelectorAll('dialog [role=listbox]').length, options: document.querySelectorAll('dialog [role=listbox] [role=option]').length }));
  assert.ok(r.list === 1 && r.options > 0, JSON.stringify(r));
}));

for (const [label, stub] of [['missing', 'undefined'], ['rejecting', '({writeText:()=>Promise.reject(new Error("denied"))})']]) {
  it(`E19 copy link gives feedback when the clipboard is ${label}`, () => onFixture(async p => {
    await p.eval(() => { DB.card({ id: 'a', title: 'a', render: () => {} }); });
    await p.eval(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:${stub}});window.__before=document.body.innerHTML;`);
    await p.eval(() => __card('a').querySelector('[aria-label^="Copy link"],[title^="Copy link"]').click());
    await p.settle(300);
    assert.ok(await p.eval('__before!==document.body.innerHTML'), 'nothing visible happened');
    assert.deepEqual(await p.eval('__unhandled'), []);
    assert.deepEqual(p.errors, []);
  }));
}
it('E19 two quick searches load catalog.js once', () => onFixture(async p => {
  await p.eval(() => { DB.search(); DB.search(); });
  await p.settle(600);
  assert.equal(await p.eval(() => document.querySelectorAll('script[src$="catalog.js"]').length), 1);
  assert.equal(await p.eval(() => document.querySelectorAll('dialog[open]').length), 1);
}));

it('E20 reduced motion turns off chart animation and smooth scrolling', () => onPage('01-executive', async p => {
  await p.showAll();
  const r = await p.eval(() => ({ scroll: getComputedStyle(document.documentElement).scrollBehavior, animated: __charts().filter(x => x.c.getOption().animation !== false).map(x => x.id) }));
  assert.deepEqual(r, { scroll: 'auto', animated: [] });
}, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }));

it('E21 print hides sidebar, tools and filters and removes the side margin', () => onPage('01-executive', async p => {
  const r = await p.eval(() => {
    const shown = s => [...document.querySelectorAll(s)].some(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
    return { side: shown('.side'), tools: shown('.card .tools'), filters: shown('.filters'), margin: getComputedStyle(document.querySelector('.wrap')).marginLeft };
  });
  assert.deepEqual(r, { side: false, tools: false, filters: false, margin: '0px' });
}, { media: 'print' }));

it('E22 card tools never cover title or subtitle text (1400px)', async () => {
  const bad = [];
  for (const id of ['01-executive', '02-sales', '04-customer', '05-statistics', '08-logistics', '09-operations']) {
    await onPage(id, async p => bad.push(...await p.eval(page => [...document.querySelectorAll('.card')].filter(c => {
      const tools = c.querySelector('.tools').getBoundingClientRect();
      return [...c.querySelectorAll('.head>div:first-child>*')].some(t => {
        const r = document.createRange(); r.selectNodeContents(t);
        return [...r.getClientRects()].some(a => a.right > tools.left + .5 && a.left < tools.right - .5 && a.bottom > tools.top + .5 && a.top < tools.bottom - .5);
      });
    }).map(c => page + ' #' + c.id), id)));
  }
  assert.deepEqual(bad, []);
});

it('E23 unbroken title and KPI text stay inside the card', () => onFixture(async p => {
  const r = await p.eval(() => {
    const long = 'W'.repeat(120);
    DB.card({ id: 'a', title: long, w: 3, render: (el, t) => DB.kpi(el, { value: long }, t) });
    const c = __card('a');
    return ['h2', '.kpi .v'].map(s => { const e = c.querySelector(s), range = document.createRange(); range.selectNodeContents(e); return { s, over: Math.round(Math.max(...[...range.getClientRects()].map(r => r.right)) - c.getBoundingClientRect().right) }; });
  });
  for (const x of r) assert.ok(x.over <= 0, `${x.s} overflows by ${x.over}px`);
}));

it('E24 DB.init sample:false renders no "Sample data" pill; default keeps it', async () => {
  const pill = p => p.eval(() => /sample data/i.test(document.querySelector('header').textContent));
  await onFixture(async p => assert.equal(await pill(p), true));
  await onFixture(async p => assert.equal(await pill(p), false), { init: "{id:'11-design',title:'F',sub:'f',sample:false}" });
});

it('E25 an appended PAGES entry does not repeat a group heading', () => onFixture(async p => {
  const r = await p.eval(() => ({ h: [...document.querySelectorAll('.side h3')].map(h => h.textContent), link: [...document.querySelectorAll('.side a')].some(a => a.textContent === 'Added page') }));
  assert.ok(r.link);
  assert.deepEqual(r.h, [...new Set(r.h)]);
}, { before: "DB.PAGES.push(['20-added','Added page','Business','x'])" }));
