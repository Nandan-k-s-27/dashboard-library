'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const { ROOT, PAGE_IDS, onPage, newPage } = require('./lib/harness');

// every card has something visible in its body, and every chart card has a drawn instance
const emptyCards = () => [...document.querySelectorAll('.card')].filter(c => {
  const body = c.querySelector('.body');
  if (c.querySelector('[aria-label="Show data table"]')) {
    const ch = __chart(c.id);
    return !(ch && ch.getOption().series.length && body.querySelector('canvas,svg'));
  }
  return !(body.querySelector('canvas,svg,table,img,.leaflet-container,.skel') || body.textContent.trim()) || body.getBoundingClientRect().height < 10;
}).map(c => c.id);

for (const id of PAGE_IDS) {
  test(`smoke ${id}: loads, all cards render, theme toggles, no errors`, { timeout: 300000 }, () => onPage(id, async p => {
    await p.showAll();
    assert.ok(await p.eval(() => document.querySelectorAll('.card').length) > 0, 'no cards');
    assert.deepEqual(await p.eval(emptyCards), [], 'cards that did not render');
    const before = await p.eval(() => document.documentElement.dataset.theme);
    await p.theme();
    await p.showAll();
    assert.notEqual(await p.eval(() => document.documentElement.dataset.theme), before, 'theme did not change');
    assert.deepEqual(await p.eval(emptyCards), [], 'cards empty after theme toggle');
    await p.theme();
    assert.equal(await p.eval(() => document.documentElement.dataset.theme), before);
    assert.deepEqual(p.errors, []);
  }));

  test(`smoke ${id}: no horizontal overflow at 390px`, { timeout: 300000 }, () => onPage(id, async p => {
    await p.showAll();
    const r = await p.eval(() => ({ scroll: document.documentElement.scrollWidth, width: innerWidth,
      wide: [...document.querySelectorAll('.card')].filter(c => c.getBoundingClientRect().right > innerWidth + 1).map(c => c.id) }));
    assert.ok(r.scroll <= r.width, `page scrolls sideways: ${r.scroll} > ${r.width}`);
    assert.deepEqual(r.wide, []);
    assert.deepEqual(p.errors, []);
  }, { width: 390, height: 844 }));
}

test('smoke index.html: gallery and index render, no errors', async () => {
  const p = await newPage();
  try {
    await p.goto(pathToFileURL(path.join(ROOT, 'index.html')).href);
    const r = await p.eval(() => ({ shots: document.querySelectorAll('.shot').length, terms: document.querySelectorAll('.term').length,
      broken: [...document.images].filter(i => i.complete && !i.naturalWidth && i.getBoundingClientRect().top < innerHeight).length }));
    assert.equal(r.shots, PAGE_IDS.length);
    assert.ok(r.terms > 0);
    assert.equal(r.broken, 0);
    assert.deepEqual(p.errors, []);
  } finally { await p.close(); }
});
