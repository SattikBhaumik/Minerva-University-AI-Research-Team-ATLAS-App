/**
 * The Guide me tour must stay in step with the app: every sidebar screen has
 * a step, every step points at something real, and the words stay short.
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

test('every sidebar screen has exactly one tour step, in sidebar order', () => {
  const stepViews = tour.steps.map((s) => s.view).filter((v) => v !== 'home');
  assert(sidebarViews.length >= 10, `found ${sidebarViews.length} sidebar screens`);
  assert(JSON.stringify(stepViews) === JSON.stringify(sidebarViews), `steps ${stepViews} vs sidebar ${sidebarViews}`);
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
