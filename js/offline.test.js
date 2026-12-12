/**
 * The offline copy (sw.js) must hold every data file the app fetches, or
 * that view breaks offline the day a new file is added.
 * Run: node js/offline.test.js
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const api = fs.readFileSync(path.join(root, 'js/api.js'), 'utf-8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf-8');

let failed = 0;
let checks = 0;
const check = (name, ok, detail) => { checks++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + detail}`); if (!ok) failed++; };
const files = (src) => [...src.matchAll(/'(data\/[\w./-]+\.json)'/g)].map((m) => m[1]);

const fetched = files(api);
const cached = new Set(files(sw));
const missing = fetched.filter((f) => !cached.has(f));
check('sw.js precaches every data file api.js fetches', fetched.length > 0 && missing.length === 0, missing.join(', '));
check('every precached data file exists', [...cached].every((f) => fs.existsSync(path.join(root, f))), [...cached].filter((f) => !fs.existsSync(path.join(root, f))).join(', '));
// Negative control: a file api.js fetched but sw.js lacked would be caught.
const planted = files("get('data/catalog/new-thing.json')").filter((f) => !cached.has(f));
check('control: an uncached data file is caught', planted.length === 1, JSON.stringify(planted));
check('version.json is never cached (the update check must be live)', /endsWith\('\/version\.json'\)\) return;/.test(sw), 'no early return for version.json');

// Run the worker's install step against a fake page, as a deploy-time skew would:
// the page names version NEW while the worker was registered as sw.js?v=OLD.
const vm = require('node:vm');
async function installed(src, workerVersion, html, saveData = false) {
  const added = [];
  const listeners = {};
  const self = { location: { href: `https://x.test/sw.js?v=${workerVersion}` }, navigator: { connection: { saveData } }, addEventListener: (t, f) => { listeners[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const cache = { put: async () => {}, addAll: async (list) => { added.push(...list); } };
  const page = { clone() { return this; }, text: async () => html };
  vm.runInNewContext(src, { self, URL, Set, caches: { open: async () => cache, keys: async () => [], delete: async () => {} }, fetch: async () => page });
  await new Promise((done, fail) => listeners.install({ waitUntil: (p) => p.then(done, fail) }));
  return added;
}
// Offline, a visit to a screen's own folder (/cost/) must reach the app, not the
// cached root page under a folder URL whose css/ and js/ paths miss the cache.
async function navigated(src, href, networkUp = false) {
  const listeners = {};
  const self = { location: { href: 'https://x.test/atlas/sw.js?v=V', origin: 'https://x.test' }, addEventListener: (t, f) => { listeners[t] = f; } };
  const root = new Response('ROOT');
  const fetchFn = async () => { if (!networkUp) throw new TypeError('offline'); return new Response('LIVE', { status: 200 }); };
  vm.runInNewContext(src, { self, URL, Set, Response, caches: { match: async () => root, open: async () => ({ put: async () => {} }) }, fetch: fetchFn });
  let answer;
  listeners.fetch({ request: { method: 'GET', url: href, mode: 'navigate' }, respondWith: (p) => { answer = p; } });
  const res = await answer;
  return { status: res.status, to: res.headers.get('location'), body: res.status === 200 ? await res.text() : '' };
}
const skewPage = '<link href="css/styles.css?v=NEW"><script src="js/app.js?v=NEW"></script>';
const dataUrls = (list) => list.filter((u) => u.startsWith('data/'));
(async () => {
  const added = await installed(sw, 'OLD', skewPage);
  check('worker precaches manifest.json', added.includes('manifest.json'), added.join(', '));
  check('worker fetches data under the page version it caches', dataUrls(added).length > 0 && dataUrls(added).every((u) => u.endsWith('?v=NEW')), dataUrls(added).join(', '));
  const same = await installed(sw, 'NEW', skewPage);
  check('without skew the data keeps the shared version', dataUrls(same).every((u) => u.endsWith('?v=NEW')), dataUrls(same).join(', '));
  // Negative control: the worker as it was (data under the worker's own version) is caught.
  const old = await installed(sw.replace('${pageVersion}', '${VERSION}'), 'OLD', skewPage);
  check('control: data under the worker version is caught', !dataUrls(old).every((u) => u.endsWith('?v=NEW')), dataUrls(old).join(', '));
  const bare = await installed(sw.replace(", 'manifest.json'", ''), 'OLD', skewPage);
  check('control: a worker without the manifest is caught', !bare.includes('manifest.json'), bare.join(', '));
  // The TV layer is written into the page by script on a TV only; its files must
  // still be precached, or a TV is offline-ready only through the HTTP cache.
  const real = await installed(sw, 'X', fs.readFileSync(path.join(root, 'index.html'), 'utf-8'));
  const tv = ['tv.css', 'tv.js', 'js/cast-sender.js'].filter((f) => !real.some((u) => u.split('?')[0] === f));
  check('worker precaches the TV layer named in index.html', tv.length === 0, `missing ${tv.join(', ')}`);
  // Save-Data: the worker skips the data list; data is cached when a view uses it.
  const lean = await installed(sw, 'NEW', skewPage, true);
  check('Save-Data: no data file is precached at install', dataUrls(lean).length === 0, dataUrls(lean).join(', '));
  check('Save-Data: the page assets are still precached', lean.includes('js/app.js?v=NEW'), lean.join(', '));
  const eager = await installed(sw.replace('saveData ? [] : ', ''), 'NEW', skewPage, true);
  check('control: a worker that ignores Save-Data is caught', dataUrls(eager).length > 0, 'not caught');
  const folders = ['calendar', 'cities', 'compare', 'cost', 'faq', 'map', 'minors', 'reflect', 'schools', 'tracker', 'week'];
  const onDisk = fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'index.html')) && /location\.replace\('\.\.\/\?view=/.test(fs.readFileSync(path.join(root, d, 'index.html'), 'utf-8')));
  check('the folder list in this test is every screen preview page', [...onDisk].sort().join() === [...folders].sort().join(), onDisk.join());
  for (const f of folders) {
    const r = await navigated(sw, `https://x.test/atlas/${f}/`);
    check(`offline /${f}/ redirects to the app at ?view=${f}`, r.status === 302 && r.to === `https://x.test/atlas/?view=${f}`, JSON.stringify(r));
  }
  const q = await navigated(sw, 'https://x.test/atlas/calendar/?tab=applying');
  check('offline redirect keeps the query', q.to === 'https://x.test/atlas/?view=calendar&tab=applying', q.to);
  const idx = await navigated(sw, 'https://x.test/atlas/cost/index.html');
  check('offline /cost/index.html redirects too', idx.to === 'https://x.test/atlas/?view=cost', idx.to);
  const home = await navigated(sw, 'https://x.test/atlas/?view=cost');
  check('offline app page still answers with the cached copy', home.status === 200 && home.body === 'ROOT', JSON.stringify(home));
  const live = await navigated(sw, 'https://x.test/atlas/cost/', true);
  check('online, a screen page is served as is', live.status === 200 && live.body === 'LIVE', JSON.stringify(live));
  // Negative control: the worker as it was (cached root for every failed navigation) is caught.
  const before = await navigated(sw.replace(/        const base = new URL[\s\S]*?, 302\);\n/, ''), 'https://x.test/atlas/cost/');
  check('control: a worker without the redirect is caught', before.status === 200 && before.body === 'ROOT', JSON.stringify(before));
  console.log(`${checks - failed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
