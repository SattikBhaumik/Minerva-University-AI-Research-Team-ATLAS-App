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
// app.js swaps the screens it finds as <section class="view">, so each sidebar button needs one.
check('app.js builds its screens from every section.view in the page', read('js/app.js').includes("document.querySelectorAll('section.view')"), 'a hand-written list can miss a screen');
const screens = (html) => [...html.matchAll(/<section id="view-(\w+)" class="([^"]*)"/g)].filter((m) => m[2].split(' ').includes('view')).map((m) => m[1]);
const sidebar = (html) => [...html.matchAll(/<button class="sidebar-nav-item tool-nav"[^>]*data-view="(\w+)"/g)].map((m) => m[1]);
const noScreen = (html) => sidebar(html).filter((v) => !screens(html).includes(v));
check('every sidebar screen has its section.view in index.html', sidebar(index).length >= 10 && noScreen(index).length === 0, noScreen(index).join());
check('control: a sidebar button without its section is caught', noScreen(index.replace('<section id="view-cost" class="view"', '<section id="view-cost" class="panel"')).join() === 'cost', 'not caught');

const section = (v) => index.match(new RegExp(`<section id="view-${v}".*?</section>`, 's'))[0];
const heading = (v) => text(section(v).match(/class="view-heading">(.*?)<\/h1>/)[1]);
const intro = (v) => text(section(v).match(/tool-intro">(.*?)<\/p>/)[1]).trim();
const meta = (page, attr, key) => { const m = page.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`)); return m && text(m[1]); };

// What is wrong with a page for view v (empty list: nothing).
function problems(page, v) {
  const bad = [];
  if (!/^<!doctype html>\s*<html[^>]*>\s*<head>\s*<meta charset="UTF-8">\s*<meta name="viewport" content="width=device-width, initial-scale=1.0">/i.test(page)) bad.push('doctype, charset, viewport');
  const title = text((page.match(/<title>(.*?)<\/title>/) || [])[1] || '');
  if (title !== `${heading(v)} · ATLAS (unofficial)`) bad.push(`title "${title}"`);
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
fault('a title without "(unofficial)"', good.replace(' (unofficial)</title>', '</title>'));
fault('a missing og:image', good.replace(/<meta property="og:image" [^>]*>\n/, ''));
fault('a redirect to the wrong view', good.replace(/\?view=\w+'/, "?view=nowhere'"));
fault('a missing doctype', good.replace('<!doctype html>', ''));
fault('a changed description', good.replace(/(<meta name="description" content=")/, '$1Extra '));
check('control: a redirect that drops the hash is caught', landed(good.replace(' + location.hash', ''), first, '', '#x') !== `../?view=${first}#x`, 'not caught');

// The title the app sets when a screen opens is the one its preview page has (D5: "(unofficial)" stays).
const titleExpr = read('js/app.js').match(/document\.title = (.*);\n/)[1];
const appTitle = (expr, v) => vm.runInNewContext(expr, { name: v, heading: heading(v) });
const pageTitle = (v) => text(read(`${v}/index.html`).match(/<title>(.*?)<\/title>/)[1]);
const wrongTitles = (expr) => views.filter((v) => appTitle(expr, v) !== pageTitle(v));
check('in-app titles match each screen\'s preview page, "(unofficial)" included', views.length > 0 && wrongTitles(titleExpr).length === 0, wrongTitles(titleExpr).map((v) => appTitle(titleExpr, v)).join('; '));
check('the home title keeps "(unofficial)"', /\(unofficial\)/.test(vm.runInNewContext(titleExpr, { name: 'home', heading: '' })), '');
check('control: an in-app title without "(unofficial)" is caught', wrongTitles(titleExpr.replace(' (unofficial)`', '`')).length === views.length, 'not caught');

// Load from file (app.js restoreFromFile): each section restores on its own; only a file with none is refused.
const mem = {};
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i] ?? null, get length() { return Object.keys(mem).length; } };
global.Catalog = require('./catalog.js');
const SavedPaths = require('./saved.js');
const Tools = global.Tools = require('./tools.js');
const Guides = require('./guides.js');
const appSrc = read('js/app.js');
const fn = (name) => appSrc.match(new RegExp(`  function ${name}\\(.*?\\n  }\\n`, 's'))[0];
const restoreSrc = `${fn('restoreSummary')}\n${fn('restoreFromFile')}\nrestoreFromFile;`;
const loader = (src) => vm.runInNewContext(src, { SavedPaths, Tools, Guides });
const restoreFromFile = loader(restoreSrc);
const reset = () => Object.keys(mem).forEach((k) => delete mem[k]);
const plan = (id, name) => ({ id, role: 'applicant', path: ['applicant', id], name, savedAt: '2026-01-01T00:00:00.000Z' });
reset();
const notesOnly = { atlas: 'saved-plans', version: 4, reflect: { notes: { 'applicant.a': 'my note' } }, tracker: { taken: ['SS110'] } };
check('a file with notes but no plans array is loaded, not refused', restoreFromFile(notesOnly) === 'Loaded from the file: 0 plans, notes and ticks.', String(restoreFromFile(notesOnly)));
check('its notes and ticks were restored', JSON.parse(mem[Tools.REFLECT_KEY]).notes['applicant.a'] === 'my note' && JSON.parse(mem[Tools.TRACKER_KEY]).taken.includes('SS110'), JSON.stringify(mem));
reset();
check('control: a restore that needs a plans array refuses that file', loader(restoreSrc.replace("if (!Array.isArray(plans) && !['reflect', 'tracker', 'shortlist', 'extras'].some((k) => isObj(file[k]))) return null;", 'if (!Array.isArray(plans)) return null;'))(notesOnly) === null, 'not caught');
reset();
check('a file with only extras is loaded', typeof restoreFromFile({ extras: { journal: { Tokyo: 'x' } } }) === 'string', '');
const refused = [null, 5, 'text', {}, { foo: 1 }, { plans: 'no' }, { reflect: [1] }, { extras: 'x' }];
check('a file with none of the known sections is refused', refused.every((f) => { reset(); return restoreFromFile(f) === null; }), refused.map((f) => String(restoreFromFile(f))).join());
reset();
check('an empty plans array is a plans section', restoreFromFile([]) === 'Loaded from the file: 0 plans, notes and ticks.', '');
reset();
check('one plan reads "1 plan"', restoreFromFile({ plans: [plan('ns', 'A')] }) === 'Loaded from the file: 1 plan, notes and ticks.', String(restoreFromFile({ plans: [plan('ns', 'A')] })));
reset();
check('two plans read "2 plans"', restoreFromFile([plan('ns', 'A'), plan('ss', 'B')]) === 'Loaded from the file: 2 plans, notes and ticks.', '');
reset();
const noKept = restoreFromFile({ extras: { cost: { aid: 5 }, week: { courses: 3 } } });
check('no local cost or week figure: the second sentence is dropped', noKept === 'Loaded from the file: 0 plans, notes and ticks.', noKept);
check('the file\'s cost and week figures were stored then', JSON.parse(mem.atlas_cost).aid === 5 && JSON.parse(mem.atlas_week).courses === 3, JSON.stringify(mem));
const keptNote = restoreFromFile({ extras: { cost: { aid: 9 }, week: { courses: 1 } } });
check('local cost and week figures win and the summary says so', keptNote === 'Loaded from the file: 0 plans, notes and ticks. Your own cost and week figures were kept.' && JSON.parse(mem.atlas_cost).aid === 5, keptNote);
check('control: a file without cost or week never says figures were kept', !/kept/.test(restoreFromFile({ extras: { journal: { Tokyo: 'x' } } })), '');
// The summary wording is the owner's; the editorial entry, once recorded, must be the same words.
const summaryOf = (n, kept) => vm.runInNewContext(`${fn('restoreSummary')}\nrestoreSummary(${n}, ${kept});`);
const sameAsEditorial = (wording) => {
  const entry = Object.values(wording).find((v) => typeof v === 'string' && v.startsWith('Loaded from the file:'));
  if (!entry) return false;
  const [first, second] = entry.split(/(?<=\.) (?=Your own)/);
  return summaryOf(3, true) === `${first.replace('N plans', '3 plans')} ${second}` && summaryOf(1, false) === first.replace('N plans', '1 plan');
};
const approved = 'Loaded from the file: N plans, notes and ticks. Your own cost and week figures were kept.';
check('control: the approved wording matches the summary', sameAsEditorial({ restoreSummary: approved }), '');
check('control: a changed word in editorial.json is caught', !sameAsEditorial({ restoreSummary: approved.replace('ticks', 'checks') }), 'not caught');
const wording = JSON.parse(read('data/catalog/editorial.json')).wording;
if (!wording) console.log('note: editorial.json has no "wording" section yet; the restore summary check is skipped');
else check('restore summary equals the approved editorial.json wording', sameAsEditorial(wording), JSON.stringify(wording));
reset();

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
check('index.html keeps "(unofficial)" in the title and the preview title', /<title>[^<]*\(unofficial\)<\/title>/.test(head) && /property="og:title" content="[^"]*\(unofficial\)"/.test(head), '');
check('footer says the logo is used with permission', index.includes('<p class="caption">Minerva University logo used with permission.</p>'), '');
// Template leftovers: nothing ATLAS ships still says "FILL IN" or "App Name", or keeps the template's item and mute doors.
const leftovers = (files) => files.filter((f) => /FILL IN|App Name|currentItem|playerMuted|door_seconds/.test(read(f)));
const shipped = ['js/app.js', 'js/api.js', 'js/cast-sender.js', 'cast/index.html', 'index.html', 'sw.js'];
check('no template placeholder or dead door in shipped files', leftovers(shipped).length === 0, leftovers(shipped).join(', '));
check('control: a placeholder is caught', /FILL IN/.test('  // FILL IN: Your auth flow') && leftovers(['tools/hook_coverage.py']).length === 1, 'not caught');
// The tests read css/, the preview pages, manifest.json and icons/ too, so the unit-test workflow takes no path filter.
const filtered = (yml) => /^\s+paths(-ignore)?:/m.test(yml);
check('unit-tests.yml runs on every change', !filtered(read('.github/workflows/unit-tests.yml')), 'it has a paths filter');
check('control: a paths filter is caught', filtered("  pull_request:\n    paths:\n      - 'js/**'\n"), 'not caught');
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
