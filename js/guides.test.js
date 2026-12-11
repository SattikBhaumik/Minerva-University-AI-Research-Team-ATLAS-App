/**
 * Guides tests: the workload arithmetic, backup restore merging, and the
 * shape of the three Minerva data files the views read.
 * Run: node js/guides.test.js
 */
const fs = require('node:fs');
const path = require('node:path');

const mem = {};
global.localStorage = {
  getItem: (k) => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: (k) => { delete mem[k]; },
};
const Guides = require('./guides.js');
const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', f), 'utf-8'));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m || `expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };

test('four courses: (3 + 8..10) h each, handbook 6.13', () => {
  const h = Guides.weekHours({ courses: 4, el: 0, own: [] });
  eq([h.low, h.high, h.seminars], [44, 52, 12]);
});

test('EL199 is capped at 10 h a week and own hours add', () => {
  const h = Guides.weekHours({ courses: 3, el: 25, own: [{ name: 'job', hours: 6 }, { name: 'x', hours: 'bad' }] });
  eq([h.el199, h.own, h.low, h.high], [10, 6, 49, 55]);
});

test('restore keeps local notes and adds missing ones', () => {
  for (const k of Object.keys(mem)) delete mem[k];
  localStorage.setItem(Guides.KEYS.journal, JSON.stringify({ Tokyo: 'mine' }));
  Guides.restoreData({ journal: { Tokyo: 'theirs', 'San Francisco': 'from file', bad: 3 } });
  eq(JSON.parse(localStorage.getItem(Guides.KEYS.journal)), { Tokyo: 'mine', 'San Francisco': 'from file' });
});

test('restore fills an empty schools grid but never overwrites one', () => {
  for (const k of Object.keys(mem)) delete mem[k];
  const file = { schools: { schools: [{ id: 'a', name: 'Minerva' }], criteria: [{ id: 'c', name: 'Cost' }], cells: { 'a|c': 'x' } } };
  Guides.restoreData(file);
  eq(JSON.parse(localStorage.getItem(Guides.KEYS.schools)).schools[0].name, 'Minerva');
  Guides.restoreData({ schools: { schools: [{ id: 'b', name: 'Other' }], criteria: [] } });
  eq(JSON.parse(localStorage.getItem(Guides.KEYS.schools)).schools.length, 1);
});

test('backup carries every Guides key', () => {
  eq(Object.keys(Guides.backupData()).sort(), Object.keys(Guides.KEYS).sort());
});

test('rotation.json: Years 1 to 4 in order, each sourced', () => {
  const r = read('rotation.json');
  eq(r.current.map((c) => c.year), [1, 2, 3, 4]);
  r.current.forEach((c) => {
    assert(c.city && c.stage && c.summary, `year ${c.year} incomplete`);
    assert(Array.isArray(c.partners) && Array.isArray(c.examples), `year ${c.year} lists`);
    assert(/^https:\/\/www\.minerva\.edu\//.test(c.source.url), `year ${c.year} source`);
  });
  assert(/^\d{4}-\d{2}-\d{2}$/.test(r.readOn), 'readOn');
});

test('faq.json: every category has answered questions from minerva.edu', () => {
  const f = read('faq.json');
  assert(f.source.url.startsWith('https://www.minerva.edu/'), 'source');
  assert(f.categories.length > 0, 'categories');
  f.categories.forEach((c) => {
    assert(c.name && c.items.length, `empty category ${c.name}`);
    c.items.forEach((it) => assert(it.q && it.a && Array.isArray(it.links), `bad item in ${c.name}`));
  });
});

test('scholarship-sites.json: grouped https links, no repeats, at most a few groups', () => {
  const s = read('scholarship-sites.json');
  assert(/^\d{4}-\d{2}-\d{2}$/.test(s.readOn), 'readOn');
  assert(s.groups.length >= 1 && s.groups.length <= 6, `groups ${s.groups.length}`);
  const seen = new Set();
  s.groups.forEach((g) => {
    assert(g.label && g.items.length, `empty group ${g.label}`);
    g.items.forEach((it) => {
      assert(it.name && /^https:\/\//.test(it.url), `bad link ${it.name}`);
      const host = new URL(it.url).hostname.replace(/^www\./, '');
      assert(!seen.has(host), `repeat ${host}`); seen.add(host);
      assert(!it.says || !/minerva\.edu/i.test(it.url), 'Minerva pages belong in scholarships.json');
    });
  });
});

test('scholarships.json: names, and dates only when complete', () => {
  const s = read('scholarships.json');
  assert(s.items.length > 0, 'items');
  s.items.forEach((it) => {
    assert(it.name, 'name');
    assert(it.deadline === null || /^\d{4}-\d{2}-\d{2}$/.test(it.deadline), `${it.name} deadline`);
    assert(it.url === null || /^https?:\/\//.test(it.url), `${it.name} url`);
  });
});

test('interview starter questions stay off the site until approved', () => {
  const ed = read('editorial.json');
  const p = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'pathways.json'), 'utf-8'));
  const asides = Object.values(p.nodes).filter((n) => n.aside && n.aside.interview);
  assert(asides.length === 5, `expected 5 college asides, got ${asides.length}`);
  const shown = asides.every((n) => n.aside.interviewQuestions.length > 0);
  eq(shown, ed.interviewKit.status === 'approved');
});

test('four-year cost: published total, listed extras, own costs, aid', () => {
  const k = read('costs.json');
  eq(k.perYear.reduce((t, i) => t + i.amount, 0), k.total, 'line items add up to the published total');
  assert(k.source.url.startsWith('https://www.minerva.edu/'), 'Minerva source');
  // No increase, $20,000 aid, $1,500 own travel: Year 1 extras are
  // 1400..1600 + 1000 + 50 + 740 + 800..2000 = 3990..5390.
  const ys = Guides.costYears(k, { aid: 20000, increase: 0, travel: 1500, other: 0 });
  eq([ys[0].extrasLow, ys[0].extrasHigh], [3990, 5390]);
  eq([ys[0].netLow, ys[0].netHigh], [59600 + 3990 + 1500 - 20000, 59600 + 5390 + 1500 - 20000]);
  eq([ys[1].extrasLow, ys[1].extrasHigh], [2450, 2650]);
  // Minerva: the $5,600 living figure "includes $600 set up costs", so Years 2 to 4 carry $5,000.
  eq(ys.map((y) => y.minerva), [59600, 59000, 59000, 59000]);
});

test('four-year cost: an increase compounds from Year 2; aid never makes it negative', () => {
  const k = read('costs.json');
  // Fees ($54,000) grow; living costs ($5,600 in Year 1, $5,000 after, not paid to Minerva) do not.
  const ys = Guides.costYears(k, { aid: 0, increase: 5, travel: 0, other: 0 });
  eq(ys.map((y) => y.minerva), [59600, 56700 + 5000, 59535 + 5000, 62512 + 5000]);
  assert(k.increase && /5-6%/.test(k.increase.text) && k.increase.source.url.startsWith('https://www.minerva.edu/'), "Minerva's increase statement, sourced");
  const free = Guides.costYears(k, { aid: 999999, increase: 0 });
  eq(free.every((y) => y.netLow === 0 && y.netHigh === 0), true);
});

test('storage that throws: a restored school and a journal note stay for the visit', () => {
  for (const k of Object.keys(mem)) delete mem[k];
  const realSet = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  try {
    Guides.restoreData({ schools: { schools: [{ id: 'a', name: 'Minerva' }], criteria: [{ id: 'c', name: 'Cost' }], cells: {} }, journal: { Tokyo: 'kept' } });
    const out = Guides.backupData();
    eq(out.schools.schools.map((s) => s.name), ['Minerva']);
    eq(out.schools.criteria.map((c) => c.name), ['Cost']);
    eq(out.journal, { Tokyo: 'kept' });
  } finally { localStorage.setItem = realSet; }
});

test('storage that works again takes over from the visit copy', () => {
  Guides.restoreData({ journal: { Tokyo: 'kept', Paris: 'new' } });
  eq(Object.keys(Guides.backupData().journal).sort(), ['Paris', 'Tokyo']);
  eq(Object.keys(JSON.parse(localStorage.getItem(Guides.KEYS.journal))).sort(), ['Paris', 'Tokyo']);
});

test('rotation conflicts quote Minerva on Berlin and on decisions a year ahead, dated and linked', () => {
  const c = read('rotation.json').conflicts;
  const hit = (s) => c.find((x) => x.detail.includes(s));
  const berlin = hit('Students enrolled for Academic Year 2026-2027 will explore Berlin.');
  const ahead = hit('Rotations get decided at least one year in advance');
  const tba = hit('To be announced');
  [berlin, ahead, tba].forEach((x) => { assert(x, 'quote present'); assert(/read \d{1,2} [A-Z][a-z]{2} \d{4}\)/.test(x.what), 'dated'); assert(x.source.url.startsWith('https://www.minerva.edu/'), 'linked'); });
  eq(berlin.source.url, 'https://www.minerva.edu/admit-welcome/');
  eq(tba.source.url, 'https://www.minerva.edu/parents-of-admits');
});

test('readOn dates show as "D Mon YYYY", the format of the home notice', () => {
  eq(Guides.readDate('2026-12-10'), '10 Dec 2026');
  eq(Guides.readDate('2026-09-01'), '1 Sep 2026');
});

test('no ISO date in the rotation and calendar text shown on screen', () => {
  const shown = [];
  const walk = (v, k) => { if (typeof v === 'string') { if (!['readOn', 'start', 'end', 'url'].includes(k)) shown.push(v); } else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, vv]) => walk(vv, Array.isArray(v) ? k : kk)); };
  walk(read('rotation.json'), '');
  walk(read('calendar.json').sources, '');
  const iso = shown.filter((t) => /\b\d{4}-\d{2}-\d{2}\b/.test(t));
  eq(iso, []);
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); console.log(`✓ ${name}`); passed++; } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
  }
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
