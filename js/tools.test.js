/**
 * Tools storage checks: the tracker and Reflect keep what the visitor did
 * for the visit when storage refuses a write, and a backup file's tracker
 * merges in without overwriting. Run: node js/tools.test.js
 */
let store = {};
let blocked = false;
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { if (blocked) throw new Error('QuotaExceededError'); store[k] = String(v); },
};
global.Catalog = require('./catalog.js');
const Tools = require('./tools.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m || `expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };

test('control: a refused write leaves nothing in storage', () => {
  store = {}; blocked = true;
  try { Tools.writeStored('atlas_control', { a: 1 }); } finally { blocked = false; }
  eq(localStorage.getItem('atlas_control'), null);
});

test('a refused Reflect rating is still read back for the visit', () => {
  store = {}; blocked = true;
  try {
    Tools.writeStored(Tools.REFLECT_KEY, { notes: {}, criteria: [{ name: 'Cost', weight: 2 }], ratings: { 'a.b': { Cost: 4 } } });
    eq(Tools.stored(Tools.REFLECT_KEY).ratings, { 'a.b': { Cost: 4 } });
  } finally { blocked = false; }
});

test('a working write replaces the visit copy', () => {
  store = {}; blocked = true;
  try { Tools.writeStored(Tools.REFLECT_KEY, { first: 1 }); } finally { blocked = false; }
  Tools.writeStored(Tools.REFLECT_KEY, { second: 2 });
  eq(Tools.stored(Tools.REFLECT_KEY), { second: 2 });
  eq(JSON.parse(store[Tools.REFLECT_KEY]), { second: 2 });
});

test('restore into an empty tracker takes the file whole', () => {
  store = {};
  Tools.restoreTracker({ majors: ['SS', 'B', 'AH'], minors: [], taken: ['SS110', 'FA50'], elHours: 40 });
  eq(JSON.parse(store[Tools.TRACKER_KEY]), { majors: ['SS', 'B'], minors: [], taken: ['SS110', 'FA50'], elHours: 40 });
});

test('restore keeps local majors and hours, and adds the file\'s ticks', () => {
  store = { [Tools.TRACKER_KEY]: JSON.stringify({ majors: ['NS'], minors: [], taken: ['NS110'], elHours: 10 }) };
  Tools.restoreTracker({ majors: ['SS'], taken: ['SS110', 'NS110'], elHours: 99 });
  eq(JSON.parse(store[Tools.TRACKER_KEY]), { majors: ['NS'], minors: [], taken: ['NS110', 'SS110'], elHours: 10 });
});

test('restore ignores a file that is not a tracker', () => {
  store = {};
  Tools.restoreTracker(null); Tools.restoreTracker([1]); Tools.restoreTracker('x');
  eq(store, {});
});

test('a tracker restored with no major keeps none', () => {
  store = {};
  Tools.restoreTracker({ taken: ['SS110'] });
  eq(JSON.parse(store[Tools.TRACKER_KEY]).majors, []);
});

test('a stored tracker with the same major twice reads back once', () => {
  store = { [Tools.TRACKER_KEY]: JSON.stringify({ majors: ['NS', 'NS'], taken: [] }) };
  Tools.restoreTracker({ taken: ['NS110'] });
  eq(JSON.parse(store[Tools.TRACKER_KEY]).majors, ['NS']);
});


test('a refused tracker write is still read back for the visit', () => {
  store = {}; blocked = true;
  try {
    Tools.restoreTracker({ majors: ['CS'], taken: ['CS110', 'bad code'] });
    eq(Tools.stored(Tools.TRACKER_KEY).taken, ['CS110']);
    eq(Tools.stored(Tools.TRACKER_KEY).majors, ['CS']);
  } finally { blocked = false; }
  eq(localStorage.getItem(Tools.TRACKER_KEY), null);
});

const ics = (events) => Tools.icsFor(events).split('\r\n');
const octets = (s) => Buffer.byteLength(s, 'utf8');

test('ics: no line is longer than 75 octets and folds rejoin to the original text', () => {
  const title = 'A very long event title that goes on and on past the limit of seventy-five octets, with café and 日本語 in it';
  const lines = ics([{ start: '2026-09-01', title, detail: 'x'.repeat(200), source: 'calendar' }]);
  lines.forEach((l) => { if (octets(l) > 75) throw new Error(`${octets(l)} octets: ${l}`); });
  const text = lines.join('\r\n').replace(/\r\n /g, '');
  if (!text.includes(`SUMMARY:${title.replace(/,/g, '\\,')}`)) throw new Error('summary lost in folding');
  if (!text.includes('x'.repeat(200))) throw new Error('description lost in folding');
});

test('ics: a fold never splits a multi-byte character', () => {
  const lines = ics([{ start: '2026-09-01', title: '日'.repeat(60), source: 'calendar' }]);
  const text = lines.join('\r\n').replace(/\r\n /g, '');
  if (!text.includes(`SUMMARY:${'日'.repeat(60)}`)) throw new Error('character split');
});

test('ics: the UID comes from the title and date, not the position', () => {
  const a = { start: '2026-09-01', title: 'Fall Move-In', source: 'calendar' };
  const b = { start: '2026-09-02', title: 'Other', source: 'calendar' };
  const uid = (events, n) => ics(events).filter((l) => l.startsWith('UID:'))[n];
  eq(uid([a, b], 0), uid([b, a], 1));
  if (uid([a, b], 0) === uid([a, b], 1)) throw new Error('two events share a UID');
  if (!/^UID:[A-Za-z0-9._@-]+$/.test(uid([a], 0))) throw new Error(uid([a], 0));
});

const sch = (name, deadlineText) => ({ name, deadlineText });
const names = (r) => r.map((x) => x.item.name);
const today = new Date(2026, 11, 11);

test('scholarships: sorted by next occurrence, passed ones last, marked from the month and day', () => {
  const r = Tools.scholarshipTimeline([
    sch('Sep', 'Deadline: September 05'), sch('Dec17', 'Deadline: December 17'), sch('Jan26', 'Deadline: January 26'),
    sch('Dec05', 'Deadline: December 05'), sch('Dec15', 'Deadline: December 15'), sch('Today', 'Deadline: December 11'),
  ], today);
  eq(names(r), ['Today', 'Dec15', 'Dec17', 'Jan26', 'Sep', 'Dec05']);
  eq(r.map((x) => x.mark), ['today', 'in 4 days', 'in 6 days', 'in 46 days', 'passed for this cycle', 'passed for this cycle']);
});

test('scholarships: a one-day wait reads "in 1 day"; month-only and undated stay last, unmarked, in source order', () => {
  const r = Tools.scholarshipTimeline([sch('M', 'Deadline: October (via Nomination)'), sch('N', null), sch('T', 'Deadline: December 12')], today);
  eq(names(r), ['T', 'M', 'N']);
  eq(r.map((x) => x.mark), ['in 1 day', '', '']);
});

test('scholarships: the cycle turns over in August', () => {
  const r = Tools.scholarshipTimeline([sch('Aug', 'Deadline: August 20'), sch('Sep', 'Deadline: September 05')], new Date(2026, 7, 25));
  eq(names(r), ['Sep', 'Aug']);
  eq(r.map((x) => x.mark), ['in 11 days', 'passed for this cycle']);
});

test('deadlines: an applicant starts a year later than the default', () => {
  eq(Tools.defaultStartYear(new Date(2026, 11, 11), false), 2026);
  eq(Tools.defaultStartYear(new Date(2026, 11, 11), true), 2027);
  eq(Tools.defaultStartYear(new Date(2027, 2, 1), false), 2026);
  eq(Tools.defaultStartYear(new Date(2027, 2, 1), true), 2027);
});

test('reflect: a plan slot never repeats a plan already placed in an earlier slot', () => {
  const plans = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  eq(Tools.pickPlans(plans, ['b', 'b', 'x'], 3).map((p) => p.id), ['b', 'a', 'c']);
  eq(Tools.pickPlans(plans, [], 3).map((p) => p.id), ['a', 'b', 'c']);
  eq(Tools.pickPlans(plans.slice(0, 2), [], 3).map((p) => p.id), ['a', 'b']);
});

test('readOn dates show as "D Mon YYYY", the format of the home notice', () => {
  eq(Tools.readDate('2026-11-22'), '22 Nov 2026');
});

let failed = 0;
for (const { name, fn } of tests) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
}
console.log(`${tests.length - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
