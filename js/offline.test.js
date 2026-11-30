/**
 * The offline copy (sw.js) must hold every data file the app fetches, or
 * that view breaks offline the day a new file is added.
 * Run: node js/offline.test.js
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const api = fs.readFileSync(path.join(root, 'js/api.js'), 'utf-8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf-8');

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + detail}`); if (!ok) failed++; };
const files = (src) => [...src.matchAll(/'(data\/[\w./-]+\.json)'/g)].map((m) => m[1]);

const fetched = files(api);
const cached = new Set(files(sw));
const missing = fetched.filter((f) => !cached.has(f));
check('sw.js precaches every data file api.js fetches', fetched.length > 0 && missing.length === 0, missing.join(', '));
check('every precached data file exists', [...cached].every((f) => fs.existsSync(path.join(root, f))), [...cached].filter((f) => !fs.existsSync(path.join(root, f))).join(', '));
// Negative control: a file api.js fetched but sw.js lacked would be caught.
const planted = files("get('data/catalog/new-thing.json')").filter((f) => !cached.has(f));
check('control: an uncached data file is caught', planted.length === 1, JSON.stringify(planted));
check('version.json is never cached (the update check must be live)', /endsWith\('\/version\.json'\)\) return;/.test(sw), 'no early return for version.json');

console.log(`${4 - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
