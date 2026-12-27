'use strict';
// Index build, tools, packaging and docs (T items of validated-engine.md).
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { spawnSync } = require('node:child_process'), { pathToFileURL } = require('node:url');
const { ROOT, CHROME, PAGE_IDS, tmpDir, onPage, newPage } = require('./lib/harness');

const it = (name, fn) => test(name, { timeout: 600000 }, fn);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const catalogOf = dir => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(dir, 'assets/catalog.js'), 'utf8'), { window: w }); return JSON.parse(JSON.stringify(w)); };
function copy(entries = ['assets', 'dashboards', 'tools', 'vendor']) {
  const dir = tmpDir('dbtests-copy-');
  for (const e of entries) fs.cpSync(path.join(ROOT, e), path.join(dir, e), { recursive: true });
  return dir;
}
const node = (dir, script, env) => spawnSync(process.execPath, [path.join(dir, script)], { cwd: dir, encoding: 'utf8', timeout: 150000, env: { ...process.env, ...env } });

it('build-index succeeds and the committed catalog.js is up to date', () => {
  const dir = copy();
  const r = node(dir, 'tools/build-index.js');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(catalogOf(dir), catalogOf(ROOT), 'assets/catalog.js differs from a fresh build');
});

it('build-index: the agent reference (llms.txt, reference/) is up to date and covers every page', () => {
  const dir = copy(['assets', 'dashboards', 'tools', 'vendor', 'llms.txt']);
  const r = node(dir, 'tools/build-index.js');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const lf = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  for (const f of ['llms.txt', 'reference/index.json', ...PAGE_IDS.map(id => 'reference/' + id + '.md')])
    assert.equal(lf(path.join(ROOT, f)), lf(path.join(dir, f)), f + ' differs from a fresh build');
});

it('build-index: every vocabulary term has an example and every tag is in the vocabulary', () => {
  const { VOCAB, CATALOG } = catalogOf(ROOT), terms = VOCAB.flatMap(g => g.terms), tags = new Set(CATALOG.flatMap(c => c.tags));
  assert.deepEqual(terms.filter(t => !tags.has(t)), []);
  assert.deepEqual([...tags].filter(t => !terms.includes(t)), []);
});

let dom; // "page.html#id" for every card that really exists
const domCards = () => dom ||= (async () => {
  const all = [];
  for (const id of PAGE_IDS) await onPage(id, async p => all.push(...await p.eval(id => [...document.querySelectorAll('.card')].map(c => id + '.html#' + c.id), id)));
  return all;
})();
it('T01 every catalog entry is a card in the DOM', async () => {
  const cards = new Set(await domCards());
  assert.deepEqual(catalogOf(ROOT).CATALOG.map(c => c.page + '#' + c.id).filter(k => !cards.has(k)), []);
});
it('T02 every card in the DOM is in the catalog, once', async () => {
  const keys = catalogOf(ROOT).CATALOG.map(c => c.page + '#' + c.id);
  assert.deepEqual((await domCards()).filter(k => !keys.includes(k)), []);
  assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), []);
});

const probe = body => `<!doctype html><html><head><meta charset="utf-8"></head><body><script src="../vendor/echarts.min.js"></script><script src="../assets/core.js"></script><script>
DB.init({id:'zz-probe',title:'Probe',sub:'p'});
${body}
</script></body></html>`;
it('T03 double-quoted, spaced and title-first cards are indexed or the build fails', () => {
  const dir = copy();
  fs.writeFileSync(path.join(dir, 'dashboards/zz-probe.html'), probe(`DB.card({id:"pdouble",title:"Double quoted",tags:["Bar Chart"],render:el=>{}});
DB.card({ id: 'pspaced', title: 'Spaced', tags: ['Bar Chart'], render: el => {} });
DB.card({title:'Title first',id:'pfirst',tags:['Bar Chart'],render:el=>{}});`));
  const r = node(dir, 'tools/build-index.js');
  if (r.status === 0) {
    const got = catalogOf(dir).CATALOG.filter(c => c.page === 'zz-probe.html').map(c => c.id).sort();
    assert.deepEqual(got, ['pdouble', 'pfirst', 'pspaced'], 'cards silently dropped');
  }
});
it('T03 an unknown tag fails the build with a warning', () => {
  const dir = copy();
  fs.writeFileSync(path.join(dir, 'dashboards/zz-probe.html'), probe(`DB.card({id:'punknown',title:'Unknown tag',tags:['Bar Chart','No Such Technique'],render:el=>{}});`));
  const r = node(dir, 'tools/build-index.js');
  assert.notEqual(r.status, 0, 'exit 0: ' + r.stdout);
  assert.match(r.stdout + r.stderr, /No Such Technique/);
});

it('T04 AGENTS.md copy steps cover PAGES, catalog.js and tools/', () => {
  const md = read('AGENTS.md'), steps = md.slice(md.indexOf('## Build a dashboard'), md.indexOf('## Interaction'));
  assert.match(steps, /tools\//, 'tools/ not copied');
  assert.match(steps, /catalog/i, 'no word on catalog.js');
  assert.match(steps, /(trim|remove|delete|replace|keep only)[^.\n]*PAGES|PAGES[^.\n]*(trim|remove|delete|replace|keep only)/i, 'no step to trim PAGES');
});
it('T04 a copied one-page dashboard, with PAGES trimmed and index rebuilt, has no dead links', async () => {
  const dir = copy(['assets', 'vendor', 'tools']);
  fs.mkdirSync(path.join(dir, 'dashboards'));
  fs.copyFileSync(path.join(ROOT, 'dashboards/01-executive.html'), path.join(dir, 'dashboards/01-executive.html'));
  const core = path.join(dir, 'assets/core.js');
  fs.writeFileSync(core, fs.readFileSync(core, 'utf8').replace(/const PAGES=\[[\s\S]*?\]\];/, m => `const PAGES=[${m.match(/\['01-executive'[^\]]*\]/)[0]}];`));
  node(dir, 'tools/build-index.js'); // exit code 1 is expected here: one page cannot cover the vocabulary
  const p = await newPage();
  try {
    await p.goto(pathToFileURL(path.join(dir, 'dashboards/01-executive.html')).href);
    await p.key('Ctrl+K'); await p.settle(600);
    const links = await p.eval(() => [...document.querySelectorAll('.side a,dialog a')].map(a => a.href));
    assert.ok(links.length > 1);
    assert.deepEqual([...new Set(links.map(l => l.split('#')[0]).filter(l => !fs.existsSync(require('node:url').fileURLToPath(l))))], []);
  } finally { await p.close(); }
});

it('T06 make-previews leaves no temporary profile behind', () => {
  const dir = copy(['assets', 'vendor', 'tools']), temp = tmpDir('dbtests-temp-');
  fs.mkdirSync(path.join(dir, 'dashboards'));
  fs.copyFileSync(path.join(ROOT, 'dashboards/11-design.html'), path.join(dir, 'dashboards/11-design.html'));
  const r = node(dir, 'tools/make-previews.js', { TEMP: temp, TMP: temp, TMPDIR: temp, CHROME });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(fs.statSync(path.join(dir, 'assets/previews/11-design.png')).size > 1000);
  assert.deepEqual(fs.readdirSync(temp).filter(f => f.startsWith('previews-')), []);
});

it('T07 bundled font licence keeps the Reserved Font Name notice (or the subset is renamed)', () => {
  const renamed = !/Plex/.test(read('assets/fonts.css') + read('assets/style.css'));
  assert.ok(renamed || /Reserved Font Name/i.test(read('vendor/licenses/ibm-plex-sans-LICENSE.txt').split('\n').slice(0, 8).join(' ')), 'no Reserved Font Name line in the copyright header');
});

it('T09 world.js is rounded (under 250 KB)', () => {
  const size = fs.statSync(path.join(ROOT, 'assets/world.js')).size;
  assert.ok(size < 250 * 1024, `${Math.round(size / 1024)} KB`);
});
