'use strict';
// Drives an installed Chrome/Edge over the DevTools protocol. Node built-ins only.
// ROOT=<dir> points the suite at another copy of the library; CHROME=<path> picks the browser.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const { after } = require('node:test');

const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '..', '..'));
const CHROME = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
const PAGE_IDS = fs.readdirSync(path.join(ROOT, 'dashboards')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)).sort();
const sleep = ms => new Promise(r => setTimeout(r, ms));

const tmpDirs = [];
function tmpDir(prefix) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(d);
  return d;
}
const remove = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }); } catch (e) { console.warn('could not remove ' + d + ': ' + e.code); } };

let browser; // promise of {send, listeners, child}
async function launch() {
  if (!CHROME) throw new Error('Chrome or Edge not found. Set the CHROME environment variable.');
  const profile = tmpDir('dbtests-profile-');
  const child = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--mute-audio',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--host-resolver-rules=MAP * ~NOTFOUND', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise(r => child.once('exit', r));
  process.once('exit', () => { if (child.exitCode === null) child.kill(); });
  const portFile = path.join(profile, 'DevToolsActivePort');
  let lines;
  for (let i = 0; i < 300; i++) { // the browser writes the free port it picked here
    try { lines = fs.readFileSync(portFile, 'utf8').trim().split('\n'); if (lines.length > 1) break; } catch {}
    await sleep(50);
  }
  if (!lines || lines.length < 2) { child.kill(); throw new Error('browser did not open a DevTools port'); }
  const ws = new WebSocket(`ws://127.0.0.1:${lines[0]}${lines[1]}`);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('DevTools socket failed')); });
  let id = 0;
  const pending = new Map(), listeners = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (p) m.error ? p.rej(new Error(p.method + ': ' + m.error.message)) : p.res(m.result);
    } else listeners.get(m.sessionId)?.(m.method, m.params);
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    pending.set(++id, { res, rej, method });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const close = async () => {
    send('Browser.close').catch(() => {});
    await Promise.race([exited, sleep(5000)]);
    if (child.exitCode === null) { child.kill(); await Promise.race([exited, sleep(3000)]); }
    ws.close();
  };
  return { send, listeners, close };
}
after(async () => {
  if (browser) await (await browser).close();
  browser = null;
  tmpDirs.splice(0).forEach(remove);
});

// runs in every document before page scripts
const INIT = `
window.__iv=new Set();window.__maps=[];window.__blobs=[];window.__unhandled=[];
{const si=window.setInterval.bind(window),ci=window.clearInterval.bind(window);
 window.setInterval=(...a)=>{const i=si(...a);__iv.add(i);return i;};window.clearInterval=i=>{__iv.delete(i);ci(i);};}
addEventListener('unhandledrejection',e=>__unhandled.push(String(e.reason)));
{let L;Object.defineProperty(window,'L',{configurable:true,get:()=>L,set:v=>{L=v;v&&v.Map&&v.Map.addInitHook(function(){const rec={dead:false};__maps.push(rec);this.on('unload',()=>rec.dead=true);});}});}
URL.createObjectURL=b=>{__blobs.push(b);return 'blob:captured';};
{const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download)click.call(this);};}
window.__card=id=>document.getElementById(id);
window.__chart=id=>{const h=__card(id)&&__card(id).querySelector('[_echarts_instance_]');return h?echarts.getInstanceByDom(h):null;};
window.__charts=()=>[...document.querySelectorAll('.card [_echarts_instance_]')].map(h=>({id:h.closest('.card').id,host:h,c:echarts.getInstanceByDom(h)})).filter(x=>x.c);
window.__raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
`;

const KEYS = {
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
  'Ctrl+K': { key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 },
};

async function newPage({ width = 1400, height = 900, media = '', features = [], init = '' } = {}) {
  browser ||= launch();
  const b = await browser;
  const { browserContextId } = await b.send('Target.createBrowserContext');
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (m, p) => b.send(m, p, sessionId);
  const errors = [], waiters = [];
  b.listeners.set(sessionId, (method, p) => {
    if (method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    else if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) errors.push('console.error: ' + p.args.map(a => a.value ?? a.description).join(' '));
    // map tiles and other remote requests are blocked on purpose
    else if (method === 'Log.entryAdded' && p.entry.level === 'error' && !/^https?:/.test(p.entry.url || '')) errors.push(p.entry.text + ' ' + (p.entry.url || ''));
    waiters.filter(w => w.method === method).forEach(w => { waiters.splice(waiters.indexOf(w), 1); w.res(p); });
  });
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable'), send('Performance.enable')]);
  await send('Network.setBlockedURLs', { urls: ['http://*', 'https://*'] });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  if (media || features.length) await send('Emulation.setEmulatedMedia', { media, features });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: INIT + init });

  const page = {
    errors, send,
    // fn may be a function (called with args) or an expression string
    async eval(fn, ...args) {
      const expression = typeof fn === 'function' ? `(${fn})(...${JSON.stringify(args)})` : fn;
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
      if (r.exceptionDetails) throw new Error('in page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async goto(url) {
      const loaded = new Promise(res => waiters.push({ method: 'Page.loadEventFired', res }));
      const r = await send('Page.navigate', { url });
      if (r.errorText) throw new Error(r.errorText + ' ' + url);
      await loaded;
      await page.eval('document.fonts.ready.then(__raf)');
      await sleep(150);
    },
    settle: async (ms = 120) => { await page.eval('__raf()'); await sleep(ms); },
    async key(name) {
      const k = KEYS[name];
      await send('Input.dispatchKeyEvent', { type: k.text ? 'keyDown' : 'rawKeyDown', ...k });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...k, text: undefined });
      await page.settle();
    },
    async mouse(type, x, y, extra = {}) { await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra }); },
    async clickAt(x, y) {
      await page.mouse('mouseMoved', x, y, { button: 'none' });
      await page.mouse('mousePressed', x, y);
      await page.mouse('mouseReleased', x, y);
      await page.settle(250);
    },
    async theme() { await page.eval(() => document.querySelector('[aria-label="Light or dark"]').click()); await page.settle(300); },
    // visit every card so that lazily built ones exist
    async showAll() {
      await page.eval(async () => {
        for (const c of document.querySelectorAll('.card')) { c.scrollIntoView({ block: 'center', behavior: 'instant' }); await __raf(); await new Promise(r => setTimeout(r, 40)); }
        scrollTo({ top: 0, behavior: 'instant' });
      });
      await page.settle(200);
    },
    async show(id) {
      await page.eval(id => __card(id).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
      await page.settle(200);
    },
    // accessible twin of a chart card, opened through its own button
    async dataTable(id) {
      await page.show(id);
      const t = await page.eval(async id => {
        const btn = __card(id).querySelector('[aria-label="Show data table"]');
        if (!btn) return null;
        if (!__card(id).querySelector('.overlay')) btn.click();
        await __raf();
        const tb = __card(id).querySelector('table');
        const cells = r => [...r.cells].map(c => c.textContent.trim());
        return { head: tb.tHead ? [...tb.tHead.rows].flatMap(cells) : [], rows: [...tb.tBodies].flatMap(b => [...b.rows].map(cells)) };
      }, id);
      if (!t) throw new Error('no data table button on card ' + id);
      return t;
    },
    // bytes of the CSV behind the open data table
    async csv(id) {
      return page.eval(async id => {
        __blobs.length = 0;
        [...__card(id).querySelectorAll('button')].find(b => /csv/i.test(b.textContent)).click();
        const bytes = new Uint8Array(await __blobs[0].arrayBuffer());
        return { bom: [...bytes.slice(0, 3)], text: new TextDecoder().decode(bytes) };
      }, id);
    },
    async close() { b.listeners.delete(sessionId); await b.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); },
  };
  return page;
}

const pageURL = id => pathToFileURL(path.join(ROOT, 'dashboards', id + '.html')).href;
async function onPage(id, fn, opts) {
  const p = await newPage(opts);
  try { await p.goto(pageURL(id)); return await fn(p); } finally { await p.close(); }
}

// a small page that loads the shared engine of ROOT, for engine behaviour no shipped page exercises
let fixtureDir, fixtureN = 0;
async function onFixture(fn, { before = '', init = "{id:'11-design',title:'Fixture',sub:'fixture'}", ...opts } = {}) {
  if (!fixtureDir || !fs.existsSync(fixtureDir)) fixtureDir = tmpDir('dbtests-fixture-');
  const url = f => pathToFileURL(path.join(ROOT, f)).href;
  const file = path.join(fixtureDir, `f${++fixtureN}.html`);
  fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${url('assets/style.css')}"></head><body><script src="${url('vendor/echarts.min.js')}"></script><script src="${url('assets/core.js')}"></script><script>${before};DB.init(${init});</script></body></html>`);
  const p = await newPage(opts);
  try { await p.goto(pathToFileURL(file).href); return await fn(p); } finally { await p.close(); }
}

function parseCSV(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1).push(cell);
  return rows.filter(r => r.length > 1 || r[0] !== '');
}

module.exports = { ROOT, CHROME, PAGE_IDS, sleep, tmpDir, remove, newPage, onPage, onFixture, pageURL, parseCSV };
