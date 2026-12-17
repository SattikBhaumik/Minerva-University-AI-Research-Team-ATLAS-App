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
  eq(r.map((x) => x.mark), ['today', 'in 4 days', 'in 6 days', 'in 46 days', 'next: Sep 2027', 'next: Dec 2027']);
});

test('scholarships: a one-day wait reads "in 1 day"; undated stays last, unmarked, in source order', () => {
  const r = Tools.scholarshipTimeline([sch('N2', null), sch('N', null), sch('T', 'Deadline: December 12')], today);
  eq(names(r), ['T', 'N2', 'N']);
  eq(r.map((x) => x.mark), ['in 1 day', '', '']);
});

test('scholarships: a month-only deadline sorts by its month (as its last day), not last', () => {
  const r = Tools.scholarshipTimeline([sch('N', null), sch('Jan', 'Deadline: January'), sch('Dec', 'Deadline: December (via Nomination)'),
    sch('Oct', 'Deadline: October (via Nomination)'), sch('Jan26', 'Deadline: January 26'), sch('Jan30', 'Deadline: January 30')], today);
  eq(names(r), ['Dec', 'Jan26', 'Jan30', 'Jan', 'Oct', 'N']);
  eq(r.map((x) => x.mark), ['', 'in 46 days', 'in 50 days', '', 'next: Oct 2027', '']);
  if (names(Tools.scholarshipTimeline([sch('N', null), sch('Jan', 'Deadline: January')], today))[0] !== 'Jan') throw new Error('control: a month-only deadline must come before an undated one');
});

test('scholarships: the cycle turns over in August; a deadline behind today names its next month and year', () => {
  const r = Tools.scholarshipTimeline([sch('Aug', 'Deadline: August 20'), sch('Sep', 'Deadline: September 05')], new Date(2026, 7, 25));
  eq(names(r), ['Sep', 'Aug']);
  eq(r.map((x) => x.mark), ['in 11 days', 'next: Aug 2027']);
  const july = Tools.scholarshipTimeline([sch('Sep', 'Deadline: September 05'), sch('Jun', 'Deadline: June 01')], new Date(2027, 6, 20));
  eq(july.map((x) => x.mark), ['next: Sep 2027', 'next: Jun 2028']);
  if (july.some((x) => /passed/.test(x.mark))) throw new Error('control: no deadline reads as missed');
});

const ED_WORDING = JSON.parse(require('node:fs').readFileSync(`${__dirname}/../data/catalog/editorial.json`, 'utf-8')).wording;
test('wording: the Deadlines words are the owner\'s approved entries in editorial.json, and reach pathways.json', () => {
  eq(ED_WORDING.status, 'approved');
  eq(ED_WORDING.approvedOn, '2026-12-12');
  Object.entries(Tools.WORDING).forEach(([k, v]) => eq(v, ED_WORDING[k], `${k} differs from editorial.json`));
  eq(Object.keys(Tools.WORDING).sort(), ['classPicker', 'cycleEnded', 'scholarshipNext']);
  const built = JSON.parse(require('node:fs').readFileSync(`${__dirname}/../data/pathways.json`, 'utf-8')).wording;
  Object.entries(ED_WORDING).filter(([k]) => !['status', 'approvedOn'].includes(k)).forEach(([k, v]) => eq(built[k], v, `run tools/build_pathways.py (${k})`));
  if (Object.entries(Tools.WORDING).every(([k, v]) => v === Object.assign({}, ED_WORDING, { classPicker: 'I started at Minerva in fall' })[k])) throw new Error('control: a changed entry must be caught');
  if (!Tools.WORDING.cycleEnded.includes("Minerva's admissions page")) throw new Error('the link text is inside the note');
});

test('deadlines: the class picker keeps the senior class until its May term ends', () => {
  const ev = [{ start: '2027-05-03', end: '2027-05-24', category: 'manifest' }, { start: '2027-05-27', end: null, category: 'manifest' }, { start: '2027-08-20', end: null, category: 'term' }];
  eq(Tools.classYears(new Date(2026, 11, 12), ev), [2023, 2024, 2025, 2026, 2027]);
  eq(Tools.classYears(new Date(2027, 0, 20), ev), [2023, 2024, 2025, 2026, 2027, 2028]);
  eq(Tools.classYears(new Date(2027, 4, 27), ev), [2023, 2024, 2025, 2026, 2027, 2028]);
  eq(Tools.classYears(new Date(2027, 4, 28), ev), [2024, 2025, 2026, 2027, 2028]);
  eq(Tools.classYears(new Date(2028, 1, 1), []), [2024, 2025, 2026, 2027, 2028, 2029], 'without that year\'s calendar, the end of May');
  eq(Tools.classYears(new Date(2028, 5, 1), []), [2025, 2026, 2027, 2028, 2029]);
  if (Tools.classYears(new Date(2027, 0, 20), ev)[0] === 2024) throw new Error('control: year 4 must not drop out in January');
});

const CAL = JSON.parse(require('node:fs').readFileSync(`${__dirname}/../data/catalog/calendar.json`, 'utf-8'));
test('deadlines: a class sees the 2026-27 calendar only in a year it is enrolled', () => {
  const fixed = (y) => Tools.classEvents(CAL, y).filter((e) => !/\(Year \d\)$/.test(e.title)).length;
  eq([2022, 2023, 2026, 2027].map(fixed), [0, CAL.events.length, CAL.events.length, 0]);
  const y27 = Tools.classEvents(CAL, 2027);
  if (y27.some((e) => e.start < '2027-08-01')) throw new Error('an applicant for fall 2027 gets a 2026-27 date');
  eq(y27.length, CAL.rules.reduce((n, r) => n + r.years.length, 0), 'every rule date of the class stays');
  eq(y27.map((e) => e.start), [...y27.map((e) => e.start)].sort(), 'sorted');
  if (Tools.classEvents(CAL, 2026).every((e) => e.start >= '2027-08-01')) throw new Error('control: the class of 2026 keeps its first year');
});

test('ics: an event with its own uid keeps one UID when its words or day change', () => {
  const uid = (e) => ics([e]).find((l) => l.startsWith('UID:'));
  const a = { uid: 'if-then-abc123', start: '2027-01-20', title: 'If I fall behind, then I will email', source: 'mine' };
  eq(uid(a), 'UID:atlas-if-then-abc123@atlas');
  eq(uid(Object.assign({}, a, { title: 'Then I will call', start: '2027-02-01' })), uid(a));
  const { uid: _, ...noUid } = a;
  if (uid(noUid) === uid(Object.assign({}, noUid, { title: 'Then I will call' }))) throw new Error('control: without a uid the words still name the event');
});

test('if-then: the UID follows the plan\'s path, which a backup file keeps, not its id, which a load regenerates', () => {
  const v = { obstacle: 'I fall behind', action: 'email my advisor', date: '2027-01-20' };
  const before = Tools.ifThenEvent({ id: 'k1a2b3', path: ['applicant', 'ns', 'cs'], name: 'A' }, v, '2026-12-12');
  const after = Tools.ifThenEvent({ id: 'zz9y8x', path: ['applicant', 'ns', 'cs'], name: 'A' }, Object.assign({}, v, { action: 'call' }), '2026-12-12');
  eq(after.uid, before.uid);
  if (Tools.ifThenEvent({ id: 'k1a2b3', path: ['applicant', 'ss'], name: 'B' }, v, '2026-12-12').uid === before.uid) throw new Error('control: another plan gets another UID');
  eq(Tools.ifThenEvent({ id: 'k', path: ['applicant'], name: 'A' }, Object.assign({}, v, { date: '2026-12-11' }), '2026-12-12'), null, 'a past day goes in no calendar');
});

test('deadlines: an applicant starts a year later than the default', () => {
  eq(Tools.defaultStartYear(new Date(2026, 11, 11), false), 2026);
  eq(Tools.defaultStartYear(new Date(2026, 11, 11), true), 2027);
  eq(Tools.defaultStartYear(new Date(2027, 2, 1), false), 2026);
  eq(Tools.defaultStartYear(new Date(2027, 2, 1), true), 2027);
});

const fs = require('node:fs');
const ADM = JSON.parse(fs.readFileSync(`${__dirname}/../data/catalog/admissions.json`, 'utf-8'));

test('deadlines tab: an applicant lands on Applying, everyone else on At Minerva, and ?tab= wins', () => {
  eq(Tools.calendarTab(null, 'applicant'), 'applying');
  eq(Tools.calendarTab(null, 'minervan'), 'minerva');
  eq(Tools.calendarTab(null, ''), 'minerva');
  eq(Tools.calendarTab('minerva', 'applicant'), 'minerva');
  eq(Tools.calendarTab('applying', 'minervan'), 'applying');
  eq(Tools.calendarTab('junk', 'applicant'), 'applying');
  if (Tools.calendarTab(null, 'applicant') === Tools.calendarTab(null, 'minervan')) throw new Error('control: role must change the default');
});

test('applying: every dated round, CSS Profile and after-decision step becomes an event, each on the exact day Minerva states', () => {
  const ev = Tools.admissionEvents(ADM);
  const by = (t) => ev.find((e) => e.title === t);
  eq(ev.length, 9 + 1 + 3 + 1, 'nine round dates, CSS Profile, three dated steps (Minerva\'s Dec 16, 2026 admit page put deposit, agreement and aid on May 1), the blog\'s January 5');
  if (ev.some((e) => e.start === '2027-05-08')) throw new Error('no current Minerva page states May 8');
  eq(by('Early Action (Binding Optional): admission deadline').start, '2026-11-01');
  eq(by('Regular Decision II: decision by').start, '2027-04-12');
  if (ev.some((e) => e.approximate)) throw new Error('Minerva states each day ("January 12"), so none is "about"');
  if (!/SUMMARY:About: /.test(ics([{ start: '2027-01-12', title: 'T', approximate: true }]).join('\n'))) throw new Error('control: an approximate event would say "About:"');
  if (ev.some((e) => e.read !== ADM.readOn)) throw new Error('each event carries the day its page was read');
  if (ev.some((e) => !e.start || !e.title || !e.keys.length)) throw new Error('an event lacks a date, title or source');
  if (ev.some((e) => e.title === 'Aid appeal' || e.title === 'Binding enrollment')) throw new Error('control: a relative date has no calendar day');
  eq(ev.map((e) => e.start), [...ev.map((e) => e.start)].sort(), 'sorted by date');
});

test('applying: January 12 comes first and carries the blog\'s January 5; that day stays in the .ics but off the screen list', () => {
  const ev = Tools.admissionEvents(ADM);
  const jan12 = ev.find((e) => e.title === 'Regular Decision I: admission deadline');
  eq(jan12.flag, 'sources differ');
  eq(jan12.others.map((s) => s.start), ['2027-01-05']);
  if (!/Jan\. 5, 2027/.test(jan12.detail)) throw new Error('the .ics text of January 12 names the blog\'s date');
  const jan5 = ev.find((e) => e.start === '2027-01-05');
  eq(jan5.title, 'Regular Decision I deadline (Blog)');
  eq(jan5.disputes, true, 'the blog\'s day is marked so the screen list folds it into January 12');
  eq(ev.filter((e) => !e.disputes).some((e) => e.start === '2027-01-05'), false);
  if (!/Source: Minerva blog\./.test(Tools.icsFor([jan5]))) throw new Error('the blog\'s day names the blog as its source in the .ics');
  if (/Source: Minerva blog\./.test(Tools.icsFor([jan12]))) throw new Error('control: January 12 keeps the admissions pages as its source');
  const rd2 = ev.find((e) => e.title === 'Regular Decision II: admission deadline');
  eq([rd2.flag, rd2.others], [undefined, undefined], 'control: an agreed date is not flagged');
});

test('ics: an admissions event names the admissions pages as its source, the other kinds keep theirs', () => {
  const lines = (src) => ics([{ start: '2027-01-12', title: 'T', source: src }]).join('\r\n').replace(/\r\n /g, '');
  if (!lines('admissions').includes('Source: Minerva admissions pages.')) throw new Error('admissions source missing');
  if (!lines('handbook').includes('Undergraduate Student Handbook')) throw new Error('handbook source changed');
  if (lines('calendar').includes('admissions pages')) throw new Error('control: calendar events must not claim the admissions pages');
});

test('shortlist: a mark is stored under its own key, changed, and cleared', () => {
  store = {};
  eq(Tools.SHORTLIST_KEY, 'atlas_shortlist');
  Tools.setMark('Gates', 'interested');
  Tools.setMark('Coolidge', 'applied');
  eq(JSON.parse(store.atlas_shortlist), { Gates: 'interested', Coolidge: 'applied' });
  Tools.setMark('Gates', 'applied');
  eq(Tools.marks().Gates, 'applied');
  Tools.setMark('Gates', '');
  eq(Tools.marks(), { Coolidge: 'applied' });
  Tools.setMark('Coolidge', 'maybe');
  eq(Tools.marks(), {}, 'control: a state that is not one of the two clears the mark');
});

test('shortlist: a refused write is still read back for the visit', () => {
  store = {}; blocked = true;
  try {
    eq(Tools.setMark('Gates', 'interested'), false);
    eq(Tools.marks(), { Gates: 'interested' });
  } finally { blocked = false; }
  eq(localStorage.getItem('atlas_shortlist'), null, 'control: nothing reached storage');
});

test('shortlist: restore keeps local marks and adds the file\'s, ignoring bad entries', () => {
  store = {};
  Tools.setMark('Gates', 'applied');
  Tools.restoreShortlist({ Gates: 'interested', Coolidge: 'interested', Bad: 'maybe', [`x${'y'.repeat(120)}`]: 'applied' });
  eq(JSON.parse(store.atlas_shortlist), { Gates: 'applied', Coolidge: 'interested' });
  store = {};
  Tools.setMark('Gates', '');
  store = {};
  Tools.restoreShortlist(null); Tools.restoreShortlist([1]); Tools.restoreShortlist('x');
  eq(store, {}, 'control: a file that is not a shortlist writes nothing');
});

test('shortlist: the count covers only programs on the list', () => {
  store = {};
  Tools.setMark('Gates', 'interested'); Tools.setMark('Removed since', 'applied');
  eq(Tools.markedCount([{ name: 'Gates' }, { name: 'Coolidge' }]), 1);
  eq(Tools.markedCount([{ name: 'Coolidge' }]), 0);
});

test('reflect: a plan slot never repeats a plan already placed in an earlier slot', () => {
  const plans = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  eq(Tools.pickPlans(plans, ['b', 'b', 'x'], 3).map((p) => p.id), ['b', 'a', 'c']);
  eq(Tools.pickPlans(plans, [], 3).map((p) => p.id), ['a', 'b', 'c']);
  eq(Tools.pickPlans(plans.slice(0, 2), [], 3).map((p) => p.id), ['a', 'b']);
});

test('readOn dates show as "Mon D, YYYY", the format of the home notice', () => {
  eq(Tools.readDate('2026-11-22'), 'Nov 22, 2026');
});

test('ics: the visitor\'s own if-then event names no Minerva source', () => {
  const text = (src) => ics([{ start: '2027-01-20', title: 'If I fall behind, then I will email my advisor', detail: 'Plan: SS', source: src }]).join('\r\n').replace(/\r\n /g, '');
  if (/Source: Minerva|Check with Minerva/.test(text('mine'))) throw new Error('an own event must not claim a Minerva source');
  if (!text('mine').includes('DESCRIPTION:Plan: SS')) throw new Error('detail lost');
  if (!/Source: Minerva/.test(text('calendar'))) throw new Error('control: a calendar event keeps its source');
});

test('what-if major: both columns use the tracker\'s own counts, and nothing is saved', () => {
  const raw = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'data', 'catalog', 'catalog-2026.v411.json'), 'utf-8'));
  Tools.init(raw, { nodes: {} }, '');
  const C = Catalog.create(raw);
  const t = { majors: ['NS'], minors: [], taken: ['NS110', 'NS111', 'SS110', 'CS110'] };
  store = { [Tools.TRACKER_KEY]: JSON.stringify(t) };
  const before = JSON.stringify(store);
  const cols = Tools.whatIf(t, 'SS');
  eq(cols.map((c) => c.col), ['NS', 'SS']);
  eq(cols[0].rows, C.majorProgress('NS', new Set(t.taken)));
  eq(cols[1].rows, C.majorProgress('SS', new Set(t.taken)));
  eq(JSON.stringify(store), before, 'nothing written');
  if (JSON.stringify(cols[0].rows) === JSON.stringify(cols[1].rows)) throw new Error('control: the other major must not repeat the first');
  eq(Tools.whatIf(t, 'NS').length, 1, 'the current major is not compared with itself');
});

let failed = 0;
for (const { name, fn } of tests) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
}
console.log(`${tests.length - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
