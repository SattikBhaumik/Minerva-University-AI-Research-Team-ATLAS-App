/**
 * Shape of the Minerva-sourced data files: admissions.json, stay-on-track.json,
 * glossary.json and masters.json. Every quote names a Minerva source, every
 * link-only glossary term carries no definition, and the RD I conflict lists
 * January 12 before January 5 (owner decision D1).
 * Run: node js/data.test.js
 */
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog', f), 'utf-8'));
const clone = (o) => JSON.parse(JSON.stringify(o));

const MINERVA = ['www.minerva.edu', 'cdn.prod.website-files.com'];
const OFFICIAL = ['cssprofile.collegeboard.org', 'studyinthestates.dhs.gov', 'studentaid.gov'];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const host = (u) => { try { return new URL(u).host; } catch { return ''; } };
const isIso = (s) => ISO.test(s) && !Number.isNaN(Date.parse(s));

function walk(v, fn, key = '') {
  if (typeof v === 'string') fn(v, key);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, fn, key));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, fn, k));
}

function objects(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => objects(x, out));
  else if (v && typeof v === 'object') { out.push(v); Object.values(v).forEach((x) => objects(x, out)); }
  return out;
}

// Problems shared by every file: readOn, sources, dashes, dates, quotes.
function common(doc) {
  const p = [];
  if (!isIso(doc.readOn || '')) p.push(`readOn ${doc.readOn} is not ISO`);
  const src = doc.sources || {};
  for (const [k, s] of Object.entries(src)) {
    if (!s.label || !s.url) p.push(`source ${k} lacks label or url`);
    if (![...MINERVA, ...OFFICIAL].includes(host(s.url))) p.push(`source ${k} host ${host(s.url)}`);
  }
  walk(doc, (s, k) => { if (/[\u2013\u2014]/.test(s)) p.push(`dash in ${k}: ${s.slice(0, 40)}`); });
  for (const o of objects(doc)) {
    if ('start' in o && o.start !== null && !isIso(o.start)) p.push(`start ${o.start} is not ISO`);
    if ('quote' in o) {
      if (typeof o.quote !== 'string' || !o.quote.trim()) p.push('empty quote');
      const keys = o.sources || [];
      if (!keys.length) p.push(`quote without sources: ${String(o.quote).slice(0, 40)}`);
      for (const key of keys) {
        if (!src[key]) p.push(`unknown source ${key}`);
        else if (!MINERVA.includes(host(src[key].url))) p.push(`quote from non-Minerva source ${key}`);
      }
    }
  }
  return p;
}

function admissionsProblems(a) {
  const p = common(a);
  const names = (a.rounds || []).map((r) => r.round);
  if (names.join('|') !== 'Early Action (Binding Optional)|Regular Decision I|Regular Decision II') p.push(`rounds ${names}`);
  for (const r of a.rounds || []) {
    if (!(r.sources || []).length || !r.sources.every((k) => a.sources[k] && MINERVA.includes(host(a.sources[k].url)))) p.push(`${r.round} sources`);
    for (const f of ['admissionsDeadline', 'aidDeadline', 'decisionBy']) {
      const d = r[f] || {};
      if (!d.text || !isIso(d.start || '')) p.push(`${r.round} ${f} lacks text or start`);
      else if (d.start < '2026-11-01' || d.start > '2027-04-30') p.push(`${r.round} ${f} ${d.start} outside the 2026-27 cycle`);
      if (d.yearInferred !== true) p.push(`${r.round} ${f} must be yearInferred`);
    }
  }
  const rd1 = (a.conflicts || []).find((c) => c.id === 'rd1-deadline');
  const starts = rd1 ? rd1.sides.map((s) => s.start) : [];
  if (starts.join(',') !== '2027-01-12,2027-01-05') p.push(`RD I conflict order ${starts}`);
  if (!(a.afterDecision || []).length) p.push('no afterDecision');
  const aid = [...(a.aidDocuments || []), ...(a.aidFacts || [])];
  if (!(a.aidDocuments || []).length || !(a.aidFacts || []).length) p.push('aid needs both documents and facts');
  if (!aid.every((f) => f.id && f.quote)) p.push('aid documents and facts need id and quote');
  if (new Set(aid.map((f) => f.id)).size !== aid.length) p.push('aid ids repeat');
  if ((a.aidDocuments || []).map((f) => f.id).join() !== 'income-statements,bank-statements') p.push('aidDocuments are the income and bank statements');
  if (!(a.applicationTips || []).length) p.push('no applicationTips');
  for (const c of a.costConflicts || []) if ((c.sides || []).length !== 2) p.push(`costConflict ${c.id} needs two sides`);
  for (const c of a.contacts || []) {
    if (!/^[a-z]+@minerva\.edu$/.test(c.email || '')) p.push(`contact ${c.email}`);
    if (!c.quote) p.push(`contact ${c.email} lacks what it is for`);
  }
  return p;
}

function glossaryProblems(g) {
  const p = common(g);
  for (const t of g.terms || []) {
    if (t.linkOnly) {
      if ('quote' in t || 'definition' in t) p.push(`${t.term} is link-only but carries text`);
      if (!(t.sources || []).every((k) => g.sources[k] && OFFICIAL.includes(host(g.sources[k].url)))) p.push(`${t.term} link is not an official source`);
      if (!(t.seenOn || []).length || !t.seenOn.every((k) => g.sources[k] && MINERVA.includes(host(g.sources[k].url)))) p.push(`${t.term} not seen on a Minerva page`);
    } else if (!t.quote) p.push(`${t.term} has neither a quote nor linkOnly`);
  }
  return p;
}

function stayProblems(s, handbookUrl) {
  const p = common(s);
  const lines = s.lines || [];
  if (!lines.length || lines.length > 6) p.push(`${lines.length} lines (1 to 6)`);
  for (const l of lines) {
    if (!Number.isInteger(l.page) || l.page < 1) p.push(`no page number: ${String(l.quote).slice(0, 40)}`);
    if ((l.sources || []).join() !== 'handbook') p.push('line not from the handbook');
  }
  if (!s.sources || !s.sources.handbook || s.sources.handbook.url !== handbookUrl) p.push('handbook url differs from calendar.json');
  return p;
}

function mastersProblems(m) {
  const p = common(m);
  if (!(m.programs || []).length) p.push('no programs');
  for (const x of m.programs || []) if (!x.name || !x.quote || !MINERVA.includes(host(x.url))) p.push(`program ${x.name}`);
  return p;
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const none = (p) => { if (p.length) throw new Error(p.join('; ')); };
const caught = (p, what) => { if (!p.length) throw new Error(`control not caught: ${what}`); };

const handbookUrl = read('calendar.json').sources.handbook.url;

test('admissions.json: rounds, conflicts, after-decision, aid facts, contacts', () => none(admissionsProblems(read('admissions.json'))));
test('glossary.json: quotes or official link only', () => none(glossaryProblems(read('glossary.json'))));
test('stay-on-track.json: handbook lines with page numbers', () => none(stayProblems(read('stay-on-track.json'), handbookUrl)));
test('masters.json: Minerva sentences with links', () => none(mastersProblems(read('masters.json'))));

test('controls: each defect is caught', () => {
  let a = read('admissions.json');
  const rd1 = a.conflicts.find((c) => c.id === 'rd1-deadline');
  rd1.sides.reverse();
  caught(admissionsProblems(a), 'January 5 listed first');
  a = read('admissions.json'); a.readOn = '11 Dec 2026';
  caught(admissionsProblems(a), 'readOn not ISO');
  a = read('admissions.json'); a.aidFacts[0].quote += ' \u2014 x';
  caught(admissionsProblems(a), 'em dash');
  a = read('admissions.json'); a.aidFacts.push(a.aidDocuments[0]);
  caught(admissionsProblems(a), 'a document id also listed as a fact');
  a = read('admissions.json'); a.aidFacts = a.aidFacts.concat(a.aidDocuments); a.aidDocuments = [];
  caught(admissionsProblems(a), 'every aid line ticked or none');
  a = read('admissions.json'); a.sources[a.aidFacts[0].sources[0]].url = 'https://example.com/aid';
  caught(admissionsProblems(a), 'quote from a non-Minerva host');
  a = read('admissions.json'); a.rounds[0].aidDeadline.start = '2025-11-08';
  caught(admissionsProblems(a), 'deadline outside the cycle');
  a = read('admissions.json'); a.rounds[1].sources = ['nowhere'];
  caught(admissionsProblems(a), 'round without a known source');
  a = read('admissions.json'); a.contacts.push({ email: 'someone@gmail.com', quote: 'x', sources: ['admissions'] });
  caught(admissionsProblems(a), 'non-Minerva address');

  let g = read('glossary.json');
  const lo = g.terms.find((t) => t.linkOnly);
  lo.definition = 'An ATLAS-written definition.';
  caught(glossaryProblems(g), 'link-only term with a definition');
  g = read('glossary.json');
  const q = g.terms.find((t) => !t.linkOnly);
  q.sources = [g.terms.find((t) => t.linkOnly).sources[0]];
  caught(glossaryProblems(g), 'quote credited to a non-Minerva source');

  let s = read('stay-on-track.json');
  delete s.lines[0].page;
  caught(stayProblems(s, handbookUrl), 'line without a page');
  s = read('stay-on-track.json');
  s.lines = [...s.lines, ...clone(s.lines)];
  caught(stayProblems(s, handbookUrl), 'more than six lines');

  const m = read('masters.json'); m.programs[0].url = 'https://example.com/';
  caught(mastersProblems(m), 'program link off Minerva');
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); console.log(`✓ ${name}`); passed++; } catch (e) { console.error(`✗ ${name}: ${e.message}`); failed++; }
  }
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
