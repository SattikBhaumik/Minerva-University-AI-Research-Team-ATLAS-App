/**
 * The Guide me tour must stay short and in step with the app: at most four
 * steps (user feedback, 2026-12-10: 14 was too long), every step points at
 * something real, every screen has a "?" line, and the words stay short.
 * Run: node js/tour.test.js
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
const tour = JSON.parse(fs.readFileSync(path.join(root, 'data', 'pathways.json'), 'utf-8')).tour;
const editorial = JSON.parse(fs.readFileSync(path.join(root, 'data', 'catalog', 'editorial.json'), 'utf-8')).tour;

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };

const sidebarViews = [...html.matchAll(/<button class="sidebar-nav-item tool-nav"[^>]*data-view="(\w+)"/g)].map((m) => m[1]);

test('pathways.json carries the tour from editorial.json', () => {
  assert(tour && JSON.stringify(tour) === JSON.stringify(editorial), 'run tools/build_pathways.py');
});

test('the tour has at most four steps', () => {
  assert(tour.steps.length >= 1 && tour.steps.length <= 4, `${tour.steps.length} steps`);
});

test('every screen has exactly one "?" line, and nothing else does', () => {
  const views = ['home', ...sidebarViews];
  assert(sidebarViews.length >= 10, `found ${sidebarViews.length} sidebar screens`);
  assert(JSON.stringify(Object.keys(tour.help).sort()) === JSON.stringify(views.slice().sort()), `help ${Object.keys(tour.help)} vs ${views}`);
  Object.entries(tour.help).forEach(([v, t]) => {
    assert(html.includes(`id="view-${v}"`), `no view ${v}`);
    assert(t && t.length <= 200 && !/—|–/.test(t), `help ${v}`);
  });
});

test('every step has an id, title and one short sentence or two; no em-dashes', () => {
  const ids = new Set();
  [tour.welcome, tour.done, ...tour.steps].forEach((s) => {
    assert(s.title && s.text, `missing words: ${JSON.stringify(s).slice(0, 60)}`);
    assert(s.text.length <= 260, `too long (${s.text.length}): ${s.title}`);
    assert(!/—|–/.test(s.title + s.text), `dash in ${s.title}`);
  });
  tour.steps.forEach((s) => { assert(s.id && !ids.has(s.id), `duplicate or missing id ${s.id}`); ids.add(s.id); });
});

test('every target selector names something in index.html', () => {
  const exists = (sel) => {
    const attr = /\[data-view="(\w+)"\]/.exec(sel);
    if (attr) return html.includes(`data-view="${attr[1]}"`);
    const id = /#([\w-]+)/.exec(sel);
    if (id && !sel.includes(' .pw-layer')) return html.includes(`id="${id[1]}"`);
    if (sel.startsWith('.sidebar-nav .nav-group')) return html.includes('class="nav-group"');
    if (sel === '.sidebar-nav') return /class="sidebar-nav[" ]/.test(html);
    if (sel === '.sidebar-footer') return html.includes('class="sidebar-footer"');
    if (sel === '#pathways-root .pw-layer') return html.includes('id="pathways-root"');
    return false;
  };
  tour.steps.forEach((s) => {
    assert(exists(s.target), `step ${s.id}: target ${s.target}`);
    if (s.phoneTarget) assert(exists(s.phoneTarget.replace(' .view-heading', '')) || html.includes(`id="view-${s.view}"`), `step ${s.id}: phoneTarget ${s.phoneTarget}`);
    assert(s.view === 'home' || html.includes(`id="view-${s.view}"`), `step ${s.id}: view ${s.view}`);
  });
});

test('index.html loads tour.js and has the Take the tour link', () => {
  assert(/<script src="js\/tour\.js\?v=[\w.-]+"><\/script>/.test(html), 'tour.js script');
  assert(html.includes('id="tour-btn"'), 'tour-btn');
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); console.log(`✓ ${name}`); passed++; } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
  }
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
