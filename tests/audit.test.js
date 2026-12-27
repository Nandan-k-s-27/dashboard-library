'use strict';
// Regression tests for the defects the post-fix audits found (docs/audit/audit-*.md).
const test = require('node:test'), assert = require('node:assert/strict');
const { onPage } = require('./lib/harness');

const it = (name, fn) => test(name, { timeout: 300000 }, fn);

it('A1 an unfinished paint never runs on a disposed chart', () => onPage('09-operations', async p => {
  await p.showAll();
  await p.show('calendar');
  await p.eval(async () => { const zr = __chart('calendar').getZr(), painter = zr.painter, real = painter._doPaintList; painter._doPaintList = () => false; zr.refreshImmediately(); painter._doPaintList = real; DB.toggleTheme(); await __raf(); });
  await p.settle(500);
  assert.deepEqual(p.errors, []);
}));

it('A2 an off-screen chart rebuilt by a theme change is painted for print', () => onPage('07-geo', async p => {
  await p.show('cartogram');
  await p.eval(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.settle(600);
  await p.theme();
  await p.settle(1500);
  const painted = await p.eval(() => {
    dispatchEvent(new Event('beforeprint'));
    return [...__card('cartogram').querySelectorAll('canvas')].some(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 500; });
  });
  assert.ok(painted, 'canvas is blank');
}));

it('A3 the Gantt data table keeps the start week', () => onPage('18-projects', async p => {
  const t = await p.dataTable('gantt');
  assert.ok(t.head.includes('Start week'), t.head.join());
  assert.deepEqual(t.rows[1].slice(0, 3), ['Mobile app', '3', '12']);
}));

it('A4 opening the mobile menu moves focus into it', () => onPage('01-executive', async p => {
  await p.eval(() => document.querySelector('.menu').focus());
  await p.key('Enter'); await p.settle(400);
  assert.ok(await p.eval(() => !!document.activeElement.closest('.side')), 'focus stayed outside the menu');
}, { width: 390, height: 844 }));

it('D1 sunburst drill level survives a theme toggle', () => onPage('06-hierarchy', async p => {
  await p.show('sunburst');
  const root = () => p.eval(() => __chart('sunburst').getModel().getSeriesByIndex(0).getViewRoot().name);
  await p.eval(() => { const c = __chart('sunburst'), node = c.getModel().getSeriesByIndex(0).getData().tree.root.children.find(n => n.name === 'Operations'); c.dispatchAction({ type: 'sunburstRootToNode', seriesIndex: 0, targetNodeId: node.getId() }); });
  await p.settle(800);
  assert.equal(await root(), 'Operations');
  await p.theme(); await p.show('sunburst'); await p.settle(800);
  assert.equal(await root(), 'Operations');
}));

it('A7 moving arrows survive a theme change made while the map is off screen', () => onPage('07-geo', async p => {
  const arrows = () => p.eval(() => __charts().flatMap(x => x.c.getOption().series.filter(s => s.effect?.show).map(() => x.id)));
  await p.showAll();
  const before = await arrows();
  assert.ok(before.length, 'no moving arrows to begin with');
  await p.eval(() => scrollTo({ top: 0, behavior: 'instant' })); await p.settle(600);
  await p.theme(); await p.showAll();
  assert.deepEqual(await arrows(), before);
}));
