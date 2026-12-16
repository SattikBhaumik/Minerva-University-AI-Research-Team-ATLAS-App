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
global.Tools = require('./tools.js');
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
  [berlin, ahead, tba].forEach((x) => { assert(x, 'quote present'); assert(/read [A-Z][a-z]{2} \d{1,2}, \d{4}\)/.test(x.what), 'dated'); assert(x.source.url.startsWith('https://www.minerva.edu/'), 'linked'); });
  eq(berlin.source.url, 'https://www.minerva.edu/admit-welcome/');
  eq(tba.source.url, 'https://www.minerva.edu/parents-of-admits');
});

test('readOn dates show as "Mon D, YYYY", the format of the home notice', () => {
  eq(Guides.readDate('2026-12-10'), 'Dec 10, 2026');
  eq(Guides.readDate('2026-09-01'), 'Sep 1, 2026');
});

test('no ISO date in the rotation and calendar text shown on screen', () => {
  const shown = [];
  const walk = (v, k) => { if (typeof v === 'string') { if (!['readOn', 'start', 'end', 'url'].includes(k)) shown.push(v); } else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, vv]) => walk(vv, Array.isArray(v) ? k : kk)); };
  walk(read('rotation.json'), '');
  walk(read('calendar.json').sources, '');
  const iso = shown.filter((t) => /\b\d{4}-\d{2}-\d{2}\b/.test(t));
  eq(iso, []);
});

test('currency: only a typed rate and a three-letter code convert', () => {
  eq(Guides.currency({ rate: '0.92', code: 'eur' }), { rate: 0.92, code: 'EUR' });
  eq(Guides.currency({ rate: 0.92 }), null, 'no code');
  eq(Guides.currency({ code: 'EUR' }), null, 'no rate');
  eq(Guides.currency({ rate: 0, code: 'EUR' }), null, 'zero rate');
  eq(Guides.currency({ rate: -2, code: 'EUR' }), null, 'negative rate');
  eq(Guides.currency({ rate: 2, code: 'EU' }), null, 'two letters');
  eq(Guides.currency({ rate: 2, code: 'E1R' }), null, 'a digit');
  eq(Guides.currency({ rate: 'abc', code: 'EUR' }), null, 'not a number');
  eq(Guides.convert(59600, { rate: 0.92, code: 'EUR' }), 54832);
  eq(Guides.convert(0, { rate: 0.92, code: 'EUR' }), 0);
});

test('four-year cost: a visa and flight line for one year adds to Yours in that year only', () => {
  const k = read('costs.json');
  const base = Guides.costYears(k, { aid: 0, increase: 0, travel: 100, other: 50 });
  const ys = Guides.costYears(k, { aid: 0, increase: 0, travel: 100, other: 50, trips: { 2: { visa: 300, flight: 900 }, 3: { visa: 'x', flight: -5 } } });
  eq(ys.map((y) => y.own), [150, 1350, 150, 150]);
  eq(ys[1].netLow - base[1].netLow, 1200);
  eq(ys[0].netLow, base[0].netLow, 'Year 1 unchanged');
  eq(ys[2].netLow, base[2].netLow, 'a bad or negative entry counts as 0');
  eq(Guides.costYears(k, { aid: 0, increase: 0, travel: 0, other: 0, trips: 'junk' }).map((y) => y.own), [0, 0, 0, 0]);
});

test('aid documents: a tick is stored under its own key, can be cleared, and joins the backup', () => {
  for (const key of Object.keys(mem)) delete mem[key];
  eq(Guides.KEYS.aidDocs, 'atlas_aid_docs');
  Guides.setAidTick('css-code', true);
  Guides.setAidTick('no-fee-waiver', true);
  eq(JSON.parse(localStorage.getItem('atlas_aid_docs')), { 'css-code': true, 'no-fee-waiver': true });
  eq(Guides.backupData().aidDocs, { 'css-code': true, 'no-fee-waiver': true });
  Guides.setAidTick('css-code', false);
  eq(Guides.aidTicks(), { 'no-fee-waiver': true });
});

test('aid documents: restore keeps local ticks, adds the file\'s, drops junk', () => {
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.setAidTick('css-code', true);
  Guides.restoreData({ aidDocs: { 'bank-statements': true, 'income-statements': false, ['x'.repeat(200)]: true, 'ok-id': 'yes' } });
  eq(Guides.aidTicks(), { 'css-code': true, 'bank-statements': true });
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.restoreData({ aidDocs: ['css-code'] });
  eq(localStorage.getItem('atlas_aid_docs'), null, 'a file that is not a tick list writes nothing');
});

test('aid documents: storage that throws keeps the tick for the visit', () => {
  for (const key of Object.keys(mem)) delete mem[key];
  const realSet = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  try {
    Guides.setAidTick('css-code', true);
    eq(Guides.aidTicks(), { 'css-code': true });
    eq(localStorage.getItem('atlas_aid_docs'), null, 'nothing reached storage');
  } finally { localStorage.setItem = realSet; }
  Guides.setAidTick('css-code', false);
});

test('restore: an old cost backup still loads; a new one keeps the rate, code and city lines', () => {
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.restoreData({ cost: { aid: 100, increase: 2, travel: 50, other: 10 } });
  eq(Guides.costYears(read('costs.json'), JSON.parse(localStorage.getItem('atlas_cost')))[0].own, 60);
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.restoreData({ cost: { aid: 0, rate: 0.9, code: 'eur', trips: { 1: { visa: 200, flight: 800 }, 9: { visa: 1 }, 2: 'x' } } });
  const c = JSON.parse(localStorage.getItem('atlas_cost'));
  eq([c.rate, c.code, c.trips[1], c.trips[9], c.trips[2]], [0.9, 'EUR', { visa: 200, flight: 800 }, undefined, undefined]);
});

test('four-year cost: per-city visa and flights plus Other travel sum once into Yours; Minerva\'s own visa line stays in the listed extras', () => {
  const k = read('costs.json');
  // $3,200 meant for Year 1: $1,200 other travel, $800 visa and $1,200 flights from the city lines.
  const one = Guides.costYears(k, { aid: 0, increase: 0, travel: 1200, other: 0, trips: { 1: { visa: 800, flight: 1200 } } })[0];
  eq(one.own, 3200);
  const visa = k.counted.find((i) => /visa/i.test(i.label));
  eq([visa.years, visa.low, visa.high], [[1], 740, 740]);
  eq(one.extrasLow - Guides.costYears(k, { aid: 0, increase: 0 })[0].extrasLow, 0, 'the 740 is counted once, in extras, never in Yours');
  const double = Guides.costYears(k, { aid: 0, increase: 0, travel: 1200 + 800 + 1200, other: 0, trips: { 1: { visa: 800, flight: 1200 } } })[0];
  if (double.own === one.own) throw new Error('control: entering the same cost in both places must differ');
});

// One copy of each helper: Guides borrows Tools' date, source names, link and storage.
const ownHelpers = (src) => ['function readDate', 'const SHORT =', 'const unsaved', 'function link(', 'function stored(', 'function el(', 'function button(', 'const isObj', 'function field(', 'function card(', 'function remover(', 'function textarea('].filter((h) => src.includes(h));
test('helpers: guides.js defines none of the helpers tools.js already has', () => {
  eq(ownHelpers(fs.readFileSync(path.join(__dirname, 'guides.js'), 'utf-8')), []);
  if (!ownHelpers(fs.readFileSync(path.join(__dirname, 'tools.js'), 'utf-8')).length) throw new Error('control: the check finds them in tools.js');
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.restoreData({ journal: { Tokyo: 'x' } });
  eq(Tools.stored(Guides.KEYS.journal), { Tokyo: 'x' }, 'one storage path');
  eq(Guides.readDate('2026-11-22'), Tools.readDate('2026-11-22'));
});

const ED_WORDING = read('editorial.json').wording;
test('wording: the cost field label is the owner\'s approved entry in editorial.json', () => {
  eq(ED_WORDING.status, 'approved');
  eq(Guides.WORDING.otherTravel, ED_WORDING.otherTravel);
  eq(Guides.WORDING.otherTravel, 'Other travel each year');
  if (Guides.WORDING.otherTravel === 'Your flights and visas each year') throw new Error('control');
});

test('aid: documents (tickable) and facts (plain) are separate lists with stable ids; old ticks still count', () => {
  const a = read('admissions.json');
  eq(a.aidDocuments.map((f) => f.id), ['income-statements', 'bank-statements']);
  eq(a.aidFacts.map((f) => f.id), ['css-code', 'no-fee-waiver', 'admissions-cycle-only']);
  for (const key of Object.keys(mem)) delete mem[key];
  localStorage.setItem('atlas_aid_docs', JSON.stringify({ 'income-statements': true, 'css-code': true }));
  eq(Guides.aidTicks()['income-statements'], true, 'an old tick on a document id still counts');
  if (a.aidDocuments.some((f) => a.aidFacts.some((g) => g.id === f.id))) throw new Error('control: an id in both lists');
});

test('where to ask: admissions@ is not paired only with transferring', () => {
  const adm = read('admissions.json').contacts.filter((c) => c.email === 'admissions@minerva.edu');
  assert(adm.length >= 2 && adm.some((c) => /transcript/i.test(c.quote)), 'the transcripts line is there');
  assert(!/transferring/i.test(adm[0].quote), 'the first entry is not the transfer line');
});

test('restore: week figures are clamped and the own list is name and hours, at most 8', () => {
  for (const key of Object.keys(mem)) delete mem[key];
  const own = Array.from({ length: 12 }, (_, i) => ({ name: `job ${i}`, hours: 5 }));
  own.splice(1, 0, 'junk', null, { name: 3, hours: 'x' }, { name: 'z'.repeat(200), hours: 500 }, { name: 'neg', hours: -4.6 });
  Guides.restoreData({ week: { courses: 99, el: 400, own } });
  const w = JSON.parse(localStorage.getItem('atlas_week'));
  eq([w.courses, w.el], [6, 10]);
  assert(w.own.length <= 8, 'at most 8');
  assert(w.own.every((o) => typeof o.name === 'string' && o.name.length <= 60 && Number.isInteger(o.hours) && o.hours >= 0 && o.hours <= 100), JSON.stringify(w.own));
  eq(w.own[0], { name: 'job 0', hours: 5 });
  for (const key of Object.keys(mem)) delete mem[key];
  Guides.restoreData({ week: { courses: -3, el: 'x', own: 'no' } });
  eq(JSON.parse(localStorage.getItem('atlas_week')), { courses: 0, el: 0, own: [] });
  Guides.weekHours(JSON.parse(localStorage.getItem('atlas_week')));
});

test('admissions.json: cost conflicts, contacts and aid facts the Minerva answers screens read', () => {
  const a = read('admissions.json');
  assert(a.aidDocuments.length && a.aidFacts.length && a.applicationTips.length && a.costConflicts.length && a.contacts.length, 'lists');
  a.costConflicts.forEach((c) => eq(c.sides.length, 2));
  a.contacts.forEach((c) => assert(/^[a-z]+@minerva\.edu$/.test(c.email) && c.quote, c.email));
  const g = read('glossary.json');
  g.terms.forEach((t) => assert(t.term && (t.linkOnly ? !t.quote : t.quote), t.term));
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); console.log(`✓ ${name}`); passed++; } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
  }
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
