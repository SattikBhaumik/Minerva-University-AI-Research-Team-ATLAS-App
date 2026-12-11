/**
 * Every tool screen has a small static page (<view>/index.html) so a shared
 * link previews with that screen's own title and description, then lands on
 * the app. Also: the icons the manifest names exist at the size it claims,
 * and the worker never caches a screen's stub page as the app.
 * Run: node js/pages.test.js
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf-8');
const BASE = 'https://sattikbhaumik.github.io/Minerva-University-AI-Research-Team-ATLAS-App/';

let failed = 0;
let checks = 0;
const check = (name, ok, detail) => { checks++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + detail}`); if (!ok) failed++; };
const text = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const index = read('index.html');
const views = [...index.matchAll(/<section id="view-(\w+)"/g)].map((m) => m[1]).filter((v) => v !== 'home');
const appViews = [...read('js/app.js').matchAll(/^\s+(\w+): \$\('view-\w+'\),$/gm)].map((m) => m[1]);
check('the tool screens in index.html are the ones app.js swaps', views.length > 0 && [...views].sort().join() === [...appViews].sort().join(), `${views} vs ${appViews}`);

const section = (v) => index.match(new RegExp(`<section id="view-${v}".*?</section>`, 's'))[0];
const heading = (v) => text(section(v).match(/class="view-heading">(.*?)<\/h1>/)[1]);
const intro = (v) => text(section(v).match(/tool-intro">(.*?)<\/p>/)[1]).trim();
const meta = (page, attr, key) => { const m = page.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`)); return m && text(m[1]); };

// What is wrong with a page for view v (empty list: nothing).
function problems(page, v) {
  const bad = [];
  if (!/^<!doctype html>\s*<html[^>]*>\s*<head>\s*<meta charset="UTF-8">\s*<meta name="viewport" content="width=device-width, initial-scale=1.0">/i.test(page)) bad.push('doctype, charset, viewport');
  const title = text((page.match(/<title>(.*?)<\/title>/) || [])[1] || '');
  if (title !== `${heading(v)} · ATLAS`) bad.push(`title "${title}"`);
  if (meta(page, 'name', 'description') !== intro(v)) bad.push('description');
  if (meta(page, 'property', 'og:title') !== title) bad.push('og:title');
  if (meta(page, 'property', 'og:description') !== intro(v)) bad.push('og:description');
  if (meta(page, 'property', 'og:image') !== `${BASE}icons/preview.png`) bad.push('og:image');
  if (!new RegExp(`<link rel="canonical" href="${BASE}\\?view=${v}">`).test(page)) bad.push('canonical');
  if (!page.includes(`location.replace('../?view=${v}' + (location.search ? '&' + location.search.slice(1) : '') + location.hash)`)) bad.push('location.replace');
  if (!page.includes(`<noscript><meta http-equiv="refresh" content="0; url=../?view=${v}"></noscript>`)) bad.push('meta refresh');
  return bad;
}
// Run the page's redirect script for a visit to /<v>/<search><hash>.
function landed(page, v, search, hash) {
  let to = null;
  const loc = { search, hash, replace: (u) => { to = u; } };
  vm.runInNewContext(page.match(/<script>(.*?)<\/script>/s)[1], { location: loc });
  return to;
}

for (const v of views) {
  const file = `${v}/index.html`;
  const page = fs.existsSync(path.join(root, file)) ? read(file) : '';
  const bad = page ? problems(page, v) : ['missing'];
  check(`${file}: title, description, og tags, canonical, redirect`, bad.length === 0, bad.join('; '));
  check(`${file}: redirect keeps query and hash`, landed(page, v, '?a=1&b=2', '#x') === `../?view=${v}&a=1&b=2#x` && landed(page, v, '', '') === `../?view=${v}`, String(landed(page, v, '?a=1&b=2', '#x')));
}

// Negative controls: each fault is caught.
const first = views[0];
const good = read(`${first}/index.html`);
const fault = (label, page) => check(`control: ${label} is caught`, problems(page, first).length > 0, 'not caught');
fault('another screen\'s title', good.replace(/<title>.*?<\/title>/, '<title>Deadlines · ATLAS</title>'));
fault('a missing og:image', good.replace(/<meta property="og:image" [^>]*>\n/, ''));
fault('a redirect to the wrong view', good.replace(/\?view=\w+'/, "?view=nowhere'"));
fault('a missing doctype', good.replace('<!doctype html>', ''));
fault('a changed description', good.replace(/(<meta name="description" content=")/, '$1Extra '));
check('control: a redirect that drops the hash is caught', landed(good.replace(' + location.hash', ''), first, '', '#x') !== `../?view=${first}#x`, 'not caught');

// The sitemap names each static page, and the home address.
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const wanted = [BASE, ...views.map((v) => `${BASE}${v}/`)];
check('sitemap lists home and every screen page', wanted.every((u) => locs.includes(u)) && locs.length === wanted.length, `missing ${wanted.filter((u) => !locs.includes(u))}; extra ${locs.filter((u) => !wanted.includes(u))}`);
check('sitemap has no ?view= addresses', !locs.some((u) => u.includes('?view=')), locs.filter((u) => u.includes('?view=')).join(', '));
check('control: a ?view= address in the sitemap is caught', locs.concat(`${BASE}?view=cost`).some((u) => u.includes('?view=')), 'not caught');

// Icons: each the manifest names exists at the size it claims; the page and worker name them.
const png = (f) => { const b = fs.readFileSync(path.join(root, f)); return b.slice(1, 4).toString() === 'PNG' ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : 'not a png'; };
const manifest = JSON.parse(read('manifest.json'));
const sized = manifest.icons.filter((i) => png(i.src) === i.sizes);
check('manifest names icons at their real sizes, with a maskable one', manifest.icons.length >= 3 && sized.length === manifest.icons.length && manifest.icons.some((i) => i.purpose === 'maskable') && manifest.icons.some((i) => i.sizes === '192x192') && manifest.icons.some((i) => i.sizes === '512x512'), JSON.stringify(manifest.icons.map((i) => [i.src, png(i.src)])));
check('control: a wrong claimed size is caught', png(manifest.icons[0].src) !== '1x1', 'not caught');
check('apple-touch-icon is 180x180 and the preview 1200x630', png('icons/apple-touch-icon.png') === '180x180' && png('icons/preview.png') === '1200x630', `${png('icons/apple-touch-icon.png')} ${png('icons/preview.png')}`);
check('favicon.ico and a 32 px favicon exist', fs.existsSync(path.join(root, 'icons/favicon.ico')) && png('icons/favicon-32.png') === '32x32', '');
const head = index.slice(0, index.indexOf('</head>'));
check('index.html: icon, apple-touch-icon, og:image, large twitter card', /rel="icon" [^>]*icons\/favicon/.test(head) && /rel="apple-touch-icon" href="icons\/apple-touch-icon.png"/.test(head) && head.includes(`property="og:image" content="${BASE}icons/preview.png"`) && head.includes('name="twitter:card" content="summary_large_image"'), 'a tag is missing');
check('index.html keeps "(unofficial)" in the title', /<title>[^<]*\(unofficial\)<\/title>/.test(head), '');
check('footer says the logo is used with permission', index.includes('<p class="caption">Minerva University logo used with permission.</p>'), '');
const sw = read('sw.js');
const swIcons = [...sw.matchAll(/'(icons\/[\w.-]+)'/g)].map((m) => m[1]);
const named = [...manifest.icons.map((i) => i.src), 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/favicon.ico'];
check('sw.js precaches every icon the manifest and page name', named.every((f) => swIcons.includes(f)), named.filter((f) => !swIcons.includes(f)).join(', '));
check('control: an icon missing from sw.js is caught', !named.every((f) => swIcons.filter((s) => s !== 'icons/icon-512.png').includes(f)), 'not caught');

// The worker caches the app page as the offline copy, never a screen's stub.
async function cachedOnNavigate(src, url) {
  const put = [];
  const listeners = {};
  const self = { location: { href: 'https://x.test/atlas/sw.js?v=1', origin: 'https://x.test' }, addEventListener: (t, f) => { listeners[t] = f; } };
  const cache = { put: async (k) => { put.push(k); } };
  const res = { ok: true, clone() { return this; } };
  vm.runInNewContext(src, { self, URL, caches: { open: async () => cache, match: async () => null }, fetch: async () => res, Response: { error: () => null } });
  let pending;
  listeners.fetch({ request: { method: 'GET', url, mode: 'navigate' }, respondWith: (p) => { pending = p; } });
  await pending;
  return put;
}
(async () => {
  check('worker caches the app page on a navigation to it', (await cachedOnNavigate(sw, 'https://x.test/atlas/?view=cost')).length === 1, 'not cached');
  check('worker does not cache a screen page (cost/) as the app', (await cachedOnNavigate(sw, 'https://x.test/atlas/cost/')).length === 0, 'cached');
  const unguarded = sw.replace(/ && url\.pathname === new URL\('\.\/', self\.location\.href\)\.pathname/, '');
  check('control: a worker that caches every navigation is caught', (await cachedOnNavigate(unguarded, 'https://x.test/atlas/cost/')).length === 1, 'not caught');
  console.log(`${checks - failed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
