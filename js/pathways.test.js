/**
 * Pathway data checks. Run: node js/pathways.test.js
 *
 * Holds the owner's rule "never give too many options": every choice in
 * data/pathways.json has 2 to 3 options, every option cites a source, and
 * every path ends. The negative controls prove the checks can fail.
 */
const fs = require('node:fs');
const path = require('node:path');
const Pathways = require('./pathways.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'pathways.json'), 'utf-8'));

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
const clone = (o) => JSON.parse(JSON.stringify(o));

test('shipped pathway data passes every check', () => {
  const errors = Pathways.validate(data);
  assert(errors.length === 0, errors.join('\n  '));
});

test('negative control: a fourth option is rejected', () => {
  const bad = clone(data);
  const opts = bad.nodes['after-NS'].options;
  opts.push({ ...opts[0], id: 'extra' });
  assert(Pathways.validate(bad).some((e) => e.includes('must be 2 to 3')), 'four options slipped through');
});

test('only an owner-approved choice may exceed three, and never more than six', () => {
  const wide = Object.entries(data.nodes).filter(([, n]) => n.kind === 'choice' && n.options.length > 3);
  assert(wide.every(([, n]) => n.ownerException), `unapproved: ${wide.map(([k]) => k).join(', ')}`);
  const bad = clone(data);
  delete bad.nodes['m-college-1'].ownerException;
  assert(Pathways.validate(bad).some((e) => e.includes('m-college-1') && e.includes('must be 2 to 3')), 'removing the exception should fail');
  const seven = clone(data);
  const opts = seven.nodes['y3-CS-1'].options;
  while (opts.length < 7) opts.push({ ...opts[0], id: `extra${opts.length}` });
  assert(Pathways.validate(seven).some((e) => e.includes('must be 2 to 6')), 'seven options should fail even with the exception');
});

test('negative control: an option without a source is rejected', () => {
  const bad = clone(data);
  delete bad.nodes.start.options[0].source;
  assert(Pathways.validate(bad).some((e) => e.includes('needs a source')), 'missing source slipped through');
});

test('negative control: a cycle is rejected', () => {
  const bad = clone(data);
  bad.nodes['y4-NS'].next = 'y1-NS';
  assert(Pathways.validate(bad).some((e) => e.startsWith('cycle')), 'cycle slipped through');
});

test('negative control: a dangling next is rejected', () => {
  const bad = clone(data);
  bad.nodes['y2-CS'].next = 'nowhere';
  assert(Pathways.validate(bad).some((e) => e.includes('does not exist')), 'dangling next slipped through');
});

test('every course code shown exists in the catalog', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'catalog-2026.v411.json'), 'utf-8'));
  const known = new Set(catalog.courses.map((c) => c.code));
  const shown = JSON.stringify(data.nodes).match(/\b[A-Z]{1,3}\d{2,5}[A-Z]?\b/g) || [];
  // "M27", "M28" are Minerva class-year tags in story titles, not courses.
  const unknown = [...new Set(shown)].filter((c) => !known.has(c) && !/^M\d{2}$/.test(c));
  assert(unknown.length === 0, `not in catalog: ${unknown.join(', ')}`);
  const planted = JSON.stringify({ x: 'NS999 Imaginary Physics' }).match(/\b[A-Z]{1,3}\d{2,5}[A-Z]?\b/g);
  assert(planted.some((c) => !known.has(c)), 'negative control: an invented code should be caught');
});

test('the JSON-LD names ATLAS as an unofficial student project, never as a Minerva team', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf-8');
  const creatorOf = (page) => JSON.parse((page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/) || [])[1] || '{}').creator || {};
  const ok = (c) => /student project/i.test(c.name || '') && /unofficial/i.test(c.name || '') && !/Minerva/i.test(c.name || '');
  assert(ok(creatorOf(html)), `creator is ${JSON.stringify(creatorOf(html))}`);
  const old = html.replace(/"creator": \{[^}]*\}/, '"creator": {"@type": "Organization", "name": "Minerva University AI Research Team"}');
  assert(!ok(creatorOf(old)), 'negative control: the old team name should be caught');
});

test('sitemap.xml lists every screen once, and index.html names a canonical address', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf-8');
  const xml = fs.readFileSync(path.join(__dirname, '..', 'sitemap.xml'), 'utf-8');
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
  assert(canonical && canonical.endsWith('/'), 'canonical link');
  const views = [...html.matchAll(/<section id="view-(\w+)" class="view"/g)].map((m) => m[1]);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const want = views.map((v) => (v === 'home' ? canonical : `${canonical}?view=${v}`)).sort();
  assert(JSON.stringify(locs.slice().sort()) === JSON.stringify(want), `sitemap ${locs.length} vs screens ${want.length}`);
});

test('version.json matches every ?v= tag in index.html', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf-8');
  const tags = [...new Set([...html.matchAll(/\?v=([\w.-]+)"/g)].map((m) => m[1]))];
  const v = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'version.json'), 'utf-8')).v;
  assert(tags.length === 1, `index.html mixes versions: ${tags.join(', ')}`);
  assert(tags[0] === v, `index.html says ${tags[0]}, version.json says ${v}`);
});

test('every link shown is one of the verified links', () => {
  const links = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'links.json'), 'utf-8'));
  const verified = new Set([links.catalogPdf, ...Object.values(links.concentrationPages).filter(Boolean)]);
  Object.values(links.collegeTabs).forEach((t) => verified.add(`${links.majorsPage}?tab=${t}`));
  const shown = [];
  Object.values(data.nodes).forEach((n) => [n, ...(n.options || [])].forEach((h) => (h.links || []).concat((h.masters || {}).links || []).forEach((l) => shown.push(l.url))));
  Object.values(data.courseInfo).forEach((c) => shown.push(c.url.replace(/#page=\d+$/, '')));
  const stories = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'stories.json'), 'utf-8'));
  Object.values(stories.colleges).flat().forEach((st) => verified.add(st.url));
  const masters = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'masters.json'), 'utf-8'));
  [masters.sources.graduate.url, ...masters.programs.map((p) => p.url)].forEach((u) => verified.add(u));
  Object.values(data.nodes).forEach((n) => ((n.aside || {}).groups || []).forEach((g) => g.items.forEach((it) => { if (it && it.url) shown.push(it.url); })));
  const unknown = [...new Set(shown)].filter((u) => !verified.has(u));
  assert(shown.length > 50, `expected many links, got ${shown.length}`);
  assert(unknown.length === 0, `unverified: ${unknown.join(', ')}`);
});

test('double major: every college pairs with every other, and its facts quote the catalog', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'catalog-2026.v411.json'), 'utf-8'));
  const text = JSON.stringify(catalog);
  const cols = ['AH', 'B', 'CS', 'NS', 'SS'];
  cols.forEach((a) => cols.filter((b) => b !== a).forEach((b) => {
    const n = data.nodes[`y2d-${a}-${b}`];
    assert(n && n.addedLater === 'one', `y2d-${a}-${b}`);
    const dbl = n.options.find((o) => o.id === 'double');
    assert(dbl.secondMajor === b && dbl.next === `y3d-${a}-${b}`, `double ${a}-${b}`);
    dbl.facts.slice(1).forEach((f) => assert(text.includes(JSON.stringify(f).slice(1, -1)), `not in the catalog: ${f}`));
    assert(data.nodes[`y3d-${a}-${b}`].options.every((o) => o.next === `y3-${a}-1`), `y3d-${a}-${b} leads on to the first major`);
  }));
  const pair = data.nodes['y2d-CS-NS'].options.find((o) => o.id === 'double').facts.join(' ');
  assert(/NS\/CS double majors/.test(pair), 'the CS/NS tutorial note is shown');
});

test('negative control: addedLater must name an option', () => {
  const bad = clone(data);
  bad.nodes['y2d-CS-NS'].addedLater = 'nope';
  assert(Pathways.validate(bad).some((e) => e.includes('addedLater')), 'a bad addedLater slipped through');
});

test('Graduate study on After Minerva quotes Minerva\'s own master\'s and certificate, with the links', () => {
  const masters = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'masters.json'), 'utf-8'));
  const check = (d) => ['AH', 'B', 'CS', 'NS', 'SS'].filter((col) => {
    const grad = d.nodes[`after-${col}`].options.find((o) => o.id === 'grad');
    const urls = ((grad.masters || {}).links || []).map((l) => l.url);
    const own = (grad.masters || {}).facts || [];
    return !masters.programs.every((p) => own.some((f) => f.includes(`“${p.quote}”`)) && urls.includes(p.url)) || !urls.includes(masters.sources.graduate.url)
      || grad.facts.some((f) => masters.programs.some((p) => f.includes(p.quote))) || (grad.links || []).length > 0;
  });
  assert(check(data).length === 0, `missing on ${check(data).join(', ')}: run tools/build_pathways.py`);
  const bad = clone(data);
  bad.nodes['after-NS'].options.find((o) => o.id === 'grad').masters.facts.pop();
  assert(check(bad).join() === 'NS', 'control: a missing quote is caught');
  const mixed = clone(data);
  const g = mixed.nodes['after-SS'].options.find((o) => o.id === 'grad');
  g.facts.push(...g.masters.facts);
  assert(check(mixed).join() === 'SS', 'control: a master\'s line inside the brochure facts is caught');
});

test('the if-then prompt reaches the page only once the owner approves it', () => {
  const ed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', 'editorial.json'), 'utf-8')).ifThen;
  assert(ed && ed.prompt, 'editorial.json has ifThen.prompt');
  const ok = (d) => d.ifThen === (ed.status === 'approved' ? ed.prompt : '');
  assert(ok(data), 'run tools/build_pathways.py');
  assert(!ok({ ifThen: ed.status === 'approved' ? '' : ed.prompt }), 'control: a draft shown early is caught');
});

// "Read in your language" (DECISIONS.md 074): the owner's words, shown only
// once approved; the English quote is Minerva's FAQ word for word; every
// language name is marked with its own language.
const catalogFile = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', f), 'utf-8'));
test('the language help reaches the page only once the owner approves it', () => {
  const L = catalogFile('editorial.json').language;
  assert(L && L.summary, 'editorial.json has language.summary');
  const ok = (d) => (L.status === 'approved' ? d.language.summary === L.summary && d.language.privacy === L.privacy : !Object.keys(d.language || {}).length);
  assert(ok(data), 'run tools/build_pathways.py');
  assert(!ok({ language: L.status === 'approved' ? {} : { summary: L.summary } }), 'control: a draft shown early, or an approved one missing, is caught');
  assert(!('status' in data.language) && !('note' in data.language), 'the editor\'s status and note stay out of the page data');
});

test('the language help quotes Minerva\'s FAQ word for word and marks each language', () => {
  const L = catalogFile('editorial.json').language;
  const answers = catalogFile('faq.json').categories.flatMap((c) => c.items.map((i) => i.a));
  const quoted = (q) => answers.some((a) => a.includes(q));
  assert(quoted(L.minerva.quote), 'the quote is not in faq.json word for word');
  assert(!quoted(L.minerva.quote.replace('fluent', 'good')), 'control: a changed word is caught');
  assert(L.languages.length === 10 && L.languages.every((x) => /^[a-z]{2}(-[A-Z][a-z]{3})?$/.test(x.lang) && x.name), 'ten languages, each with a language code and its own name');
  assert(L.browsers.every((b) => b.label && /^https:\/\//.test(b.url)), 'every browser help link is https');
});

let failed = 0;
for (const { name, fn } of tests) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
}
console.log(`${tests.length - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
