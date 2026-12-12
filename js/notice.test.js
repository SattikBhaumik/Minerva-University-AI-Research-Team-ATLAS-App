/**
 * The home notice says when Minerva's pages were read. That range comes from
 * the data files' own readOn dates (tools/build_pathways.py), so a re-read of
 * one source changes the notice at the next build, in one date format (US: "Dec 11, 2026").
 * Run: node js/notice.test.js
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'data/catalog');
const notice = JSON.parse(fs.readFileSync(path.join(root, 'data/pathways.json'), 'utf-8')).notice;

let failed = 0;
let checks = 0;
const check = (name, ok, detail) => { checks++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + detail}`); if (!ok) failed++; };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const human = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { day: d, mon: MONTHS[m - 1], year: y, text: `${MONTHS[m - 1]} ${d}, ${y}` }; };
const dates = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')).readOn)
  .filter((d) => typeof d === 'string').sort();
const first = human(dates[0]);
const last = human(dates[dates.length - 1]);
const range = first.year === last.year ? `${first.mon} ${first.day} to ${last.text}` : `${first.text} to ${last.text}`;
const readClause = (text) => (/as read from ([^;]+);/.exec(text) || [])[1];

check('the data files carry readOn dates', dates.length > 3, String(dates.length));
check('the notice range is the earliest to the latest readOn', readClause(notice) === range, `${readClause(notice)} vs ${range}`);
check('every date in the notice is "Mon D, YYYY"', !/\d{4}-\d{2}-\d{2}/.test(notice) && /published [A-Z][a-z]{2} \d{1,2}, \d{4}/.test(notice) && !/\b\d{1,2} [A-Z][a-z]{2} \d{4}\b/.test(notice), notice);
check('control: the old range is caught', readClause(notice.replace(range, 'Nov 21 to 30, 2026')) !== range, 'not caught');

console.log(`${checks - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
