/**
 * SavedPaths checks. Run: node js/saved.test.js
 * Uses an in-memory stand-in for localStorage, plus one that throws, the
 * way a private window or blocked site data does.
 */
let store = {};
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  key: (i) => Object.keys(store)[i] ?? null,
  get length() { return Object.keys(store).length; },
};
const SavedPaths = require('./saved.js');

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }

test('saves a path under its role', () => {
  store = {};
  assert(SavedPaths.save(['minervan', 'know', 'ss'], 'Social Sciences'), 'save should succeed');
  const [e] = SavedPaths.list();
  assert(e.role === 'minervan' && e.name === 'Social Sciences' && e.path.join('.') === 'minervan.know.ss');
});

test('saving the same path again does not duplicate it', () => {
  store = {};
  SavedPaths.save(['applicant', 'world', 'ns'], 'A');
  SavedPaths.save(['applicant', 'world', 'ns'], 'B');
  const all = SavedPaths.list();
  assert(all.length === 1 && all[0].name === 'B', `expected one entry named B, got ${JSON.stringify(all)}`);
});

test('remove deletes only that entry', () => {
  store = {};
  SavedPaths.save(['applicant', 'a'], 'one');
  SavedPaths.save(['applicant', 'b'], 'two');
  const id = SavedPaths.list().find((e) => e.name === 'one').id;
  SavedPaths.remove(id);
  const names = SavedPaths.list().map((e) => e.name);
  assert(names.length === 1 && names[0] === 'two', names.join(','));
});

test('restore undoes a delete exactly, in place by date', () => {
  store = {};
  const at = (d) => `2026-12-${d}T10:00:00.000Z`;
  store[SavedPaths.KEY] = JSON.stringify([
    { id: 'c', role: 'applicant', path: ['applicant', 'c'], name: 'three', savedAt: at(14) },
    { id: 'b', role: 'applicant', path: ['applicant', 'b'], name: 'two', savedAt: at(12), rank: 'main', ifThen: { obstacle: 'x' } },
    { id: 'a', role: 'applicant', path: ['applicant', 'a'], name: 'one', savedAt: at(10) },
  ]);
  const before = SavedPaths.list();
  const gone = before[1];
  SavedPaths.remove('b');
  assert(SavedPaths.restore(gone, 1), 'restore should succeed');
  assert(JSON.stringify(SavedPaths.list()) === JSON.stringify(before), JSON.stringify(SavedPaths.list()));
  // Plans saved at the same moment keep their order too.
  store[SavedPaths.KEY] = JSON.stringify(before.map((e) => ({ ...e, savedAt: at(16) })));
  const same = SavedPaths.list();
  SavedPaths.remove(same[0].id);
  SavedPaths.restore(same[0], 0);
  assert(SavedPaths.list().map((e) => e.id).join() === same.map((e) => e.id).join(), SavedPaths.list().map((e) => e.id).join());
});

test('restore refuses a path saved again, and drops a rank taken since', () => {
  store = {};
  SavedPaths.save(['applicant', 'a'], 'one');
  const one = SavedPaths.list()[0];
  SavedPaths.remove(one.id);
  SavedPaths.save(['applicant', 'a'], 'again');
  assert(!SavedPaths.restore(one), 'a re-saved path must not come back twice');
  assert(SavedPaths.list().length === 1, 'still one plan');
  store = {};
  SavedPaths.save(['applicant', 'b'], 'b');
  SavedPaths.save(['applicant', 'c'], 'c');
  const [c, b] = SavedPaths.list();
  SavedPaths.setRank(b.id, 'main');
  const ranked = SavedPaths.list().find((e) => e.id === b.id);
  SavedPaths.remove(b.id);
  SavedPaths.setRank(c.id, 'main');
  assert(SavedPaths.restore(ranked), 'restore should succeed');
  assert(SavedPaths.list().filter((e) => e.rank === 'main').length === 1, 'never two main plans');
});

test('corrupt or blocked storage: empty list, save reports failure', () => {
  store = { atlas_saved_paths: '{not json' };
  assert(SavedPaths.list().length === 0, 'corrupt data should read as empty');
  const real = global.localStorage;
  global.localStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  assert(SavedPaths.list().length === 0, 'blocked storage should read as empty');
  assert(SavedPaths.save(['applicant'], 'x') === false, 'blocked storage should report failure');
  global.localStorage = real;
});

test('rename changes the name, trims it, and survives a re-save', () => {
  store = {};
  SavedPaths.save(['applicant', 'world', 'ns'], 'Natural Sciences');
  const id = SavedPaths.list()[0].id;
  assert(SavedPaths.rename(id, '   My   physics plan  '), 'rename should succeed');
  assert(SavedPaths.list()[0].name === 'My physics plan', `got "${SavedPaths.list()[0].name}"`);
  SavedPaths.save(['applicant', 'world', 'ns'], 'Natural Sciences');
  assert(SavedPaths.list()[0].name === 'My physics plan', 'a re-save must not undo a rename');
});

test('rename refuses a blank name and caps the length', () => {
  store = {};
  SavedPaths.save(['minervan', 'know', 'ss'], 'Social Sciences');
  const id = SavedPaths.list()[0].id;
  assert(SavedPaths.rename(id, '   ') === false && SavedPaths.list()[0].name === 'Social Sciences', 'blank should keep the old name');
  SavedPaths.rename(id, 'x'.repeat(200));
  assert(SavedPaths.list()[0].name.length === SavedPaths.MAX_NAME, 'name should be capped');
  assert(SavedPaths.rename('no-such-id', 'y') === false, 'unknown id should fail');
});

test('usage: counts every key on the site and estimates plans left', () => {
  store = {};
  const empty = SavedPaths.usage();
  assert(empty.available && empty.count === 0 && empty.plansLeft > 20000, JSON.stringify(empty));
  SavedPaths.save(['applicant', 'world', 'ns'], 'Natural Sciences');
  const one = SavedPaths.usage();
  assert(one.count === 1 && one.plansLeft < empty.plansLeft, 'saving should reduce room');
  store['another-project'] = 'x'.repeat(4990000);
  const crowded = SavedPaths.usage();
  assert(crowded.plansLeft < 50, `another project's data should count: ${crowded.plansLeft}`);
  store['another-project'] = 'x'.repeat(SavedPaths.LIMIT_CHARS);
  assert(SavedPaths.usage().plansLeft === 0, 'full storage should leave no room');
});

test('usage: blocked storage reports unavailable', () => {
  const real = global.localStorage;
  global.localStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, key: () => { throw new Error('blocked'); }, get length() { throw new Error('blocked'); } };
  assert(SavedPaths.usage().available === false, 'should be unavailable');
  global.localStorage = real;
});

test('importAll merges a backup, skips bad entries and duplicates', () => {
  store = {};
  SavedPaths.save(['applicant', 'world', 'ns'], 'Mine');
  const backup = [
    { path: ['applicant', 'world', 'ns'], name: 'Duplicate' },
    { path: ['minervan', 'know', 'ss'], name: 'From file', savedAt: '2026-01-01T00:00:00.000Z' },
    { path: ['hacker', '<script>'], name: 'bad' },
    { name: 'no path' },
  ];
  const r = SavedPaths.importAll(backup);
  assert(r.ok && r.added === 1, JSON.stringify(r));
  assert(SavedPaths.list().map((e) => e.name).sort().join() === 'From file,Mine', SavedPaths.list().map((e) => e.name).join());
  assert(SavedPaths.importAll(backup).added === 0, 'restoring twice adds nothing');
  assert(SavedPaths.importAll('nope').ok === false, 'non-array rejected');
});

test('main and alternatives: one main, at most two alternatives, stored on the plan', () => {
  store = {};
  ['a', 'b', 'c', 'd'].forEach((x) => SavedPaths.save(['applicant', x], x));
  const id = (n) => SavedPaths.list().find((e) => e.name === n).id;
  const rank = (n) => SavedPaths.list().find((e) => e.name === n).rank;
  assert(SavedPaths.setRank(id('a'), 'main') && rank('a') === 'main', 'a is main');
  assert(SavedPaths.setRank(id('b'), 'main') && rank('b') === 'main' && rank('a') === undefined, 'a second main replaces the first');
  assert(SavedPaths.setRank(id('a'), 'alt') && SavedPaths.setRank(id('c'), 'alt'), 'two alternatives');
  assert(SavedPaths.setRank(id('d'), 'alt') === false && rank('d') === undefined, 'a third alternative is refused');
  assert(SavedPaths.setRank(id('b'), 'alt') === false && rank('b') === 'main', 'the main cannot become a third alternative');
  assert(SavedPaths.setRank(id('c'), '') && rank('c') === undefined, 'an empty rank clears it');
  assert(SavedPaths.setRank(id('d'), 'alt') && rank('d') === 'alt', 'room again after clearing');
  assert(SavedPaths.setRank(id('d'), 'favorite') === false && rank('d') === 'alt', 'control: an unknown rank is refused and changes nothing');
  SavedPaths.save(['applicant', 'b'], 'b');
  assert(rank('b') === 'main', 'a re-save keeps the rank');
});

test('byRank: main first, then alternatives, then the rest in saved order', () => {
  const plans = [{ id: 1 }, { id: 2, rank: 'alt' }, { id: 3 }, { id: 4, rank: 'main' }, { id: 5, rank: 'alt' }];
  assert(SavedPaths.byRank(plans).map((p) => p.id).join() === '4,2,5,1,3', SavedPaths.byRank(plans).map((p) => p.id).join());
  assert(SavedPaths.byRank([{ id: 1 }, { id: 2 }]).map((p) => p.id).join() === '1,2', 'control: no ranks keeps the order');
  assert(plans[0].id === 1, 'the input is not reordered');
});

test('if-then: the visitor\'s own words and date, trimmed and capped, stored on the plan', () => {
  store = {};
  SavedPaths.save(['minervan', 'know', 'ss'], 'SS');
  const id = SavedPaths.list()[0].id;
  assert(SavedPaths.setIfThen(id, { obstacle: '  I fall behind  ', action: 'email my advisor', date: '2027-01-20' }), 'stored');
  const it = SavedPaths.list()[0].ifThen;
  assert(it.obstacle === 'I fall behind' && it.action === 'email my advisor' && it.date === '2027-01-20', JSON.stringify(it));
  SavedPaths.setIfThen(id, { obstacle: 'x'.repeat(500), action: 'y', date: 'next week' });
  const capped = SavedPaths.list()[0].ifThen;
  assert(capped.obstacle.length === SavedPaths.MAX_IF && capped.date === '', `control: a long text is capped and a non-date dropped: ${JSON.stringify(capped)}`);
  SavedPaths.setIfThen(id, { obstacle: ' ', action: '', date: '' });
  assert(!('ifThen' in SavedPaths.list()[0]), 'all empty removes it');
  assert(SavedPaths.setIfThen('nope', { action: 'a' }) === false, 'unknown plan');
});

test('shareLink: the pathway choices only, never notes, ranks or if-then words', () => {
  const entry = { id: 'x', path: ['minervan', 'know', 'ss'], name: 'My secret plan name', rank: 'main', ifThen: { obstacle: 'privateobstacle', action: 'privateaction', date: '2027-02-02' } };
  const link = SavedPaths.shareLink(entry, 'https://example.org/atlas/');
  assert(link === 'https://example.org/atlas/#path=minervan.know.ss', link);
  const leaks = (l) => ['secret', 'private', 'main', '2027'].filter((w) => l.includes(w));
  assert(leaks(link).length === 0, `leaks ${leaks(link)}`);
  assert(leaks(`https://example.org/atlas/#plan=${encodeURIComponent(JSON.stringify(entry))}`).length === 4, 'control: a link that carried the entry would be caught');
});

test('importAll carries if-then and ranks, keeping what is here', () => {
  store = {};
  SavedPaths.save(['applicant', 'world', 'ns'], 'Mine');
  SavedPaths.setRank(SavedPaths.list()[0].id, 'main');
  const r = SavedPaths.importAll([
    { path: ['applicant', 'world', 'ns'], name: 'Mine', rank: 'alt', ifThen: { obstacle: 'o', action: 'a', date: '2027-03-01' } },
    { path: ['minervan', 'know', 'ss'], name: 'Two', rank: 'main', ifThen: { obstacle: 'p', action: 'b', date: 'bad' } },
    { path: ['minervan', 'know', 'cs'], name: 'Three', rank: 'alt', ifThen: 'junk' },
  ]);
  const by = (n) => SavedPaths.list().find((e) => e.name === n);
  assert(r.ok && r.added === 2, JSON.stringify(r));
  assert(by('Mine').rank === 'main' && by('Mine').ifThen.action === 'a', `local rank kept, missing if-then added: ${JSON.stringify(by('Mine'))}`);
  assert(by('Two').rank === undefined && by('Two').ifThen.date === '', `control: a second main from the file is dropped, a bad date cleaned: ${JSON.stringify(by('Two'))}`);
  assert(by('Three').rank === 'alt' && !('ifThen' in by('Three')), JSON.stringify(by('Three')));
  SavedPaths.setIfThen(by('Mine').id, { obstacle: 'local', action: 'keep', date: '' });
  SavedPaths.importAll([{ path: ['applicant', 'world', 'ns'], name: 'Mine', ifThen: { obstacle: 'file', action: 'file', date: '' } }]);
  assert(by('Mine').ifThen.obstacle === 'local', 'a local if-then is kept over the file\'s');
});

let failed = 0;
for (const { name, fn } of tests) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
}
console.log(`${tests.length - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
