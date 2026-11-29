/**
 * Every read or write of localStorage / sessionStorage sits inside a try.
 * Browsers that block cookies throw on the first touch, and one unguarded
 * line at the top of app.js once left the whole site blank.
 * Run: node js/storage-guard.test.js
 */
const fs = require('node:fs');
const path = require('node:path');

// Returns the accesses not inside a try block, as "file:line".
function unguarded(file, src) {
  const out = [];
  const code = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');
  const re = /\b(localStorage|sessionStorage)\s*[.[]/g;
  let m;
  while ((m = re.exec(code))) {
    // Walk back to find an unclosed `try {` before this point.
    let depth = 0, guarded = false;
    for (let i = m.index; i >= 0; i--) {
      const ch = code[i];
      if (ch === '}') depth++;
      if (ch === '{') {
        if (depth === 0) { if (/try\s*$/.test(code.slice(Math.max(0, i - 10), i))) { guarded = true; break; } }
        else depth--;
      }
    }
    if (!guarded) out.push(`${file}:${code.slice(0, m.index).split('\n').length}`);
  }
  return out;
}

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + detail}`); if (!ok) failed++; };

const dir = __dirname;
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js'));
const found = files.flatMap((f) => unguarded(f, fs.readFileSync(path.join(dir, f), 'utf-8')));
check('every storage access in js/ is inside try', found.length === 0, found.join(', '));
// Negative control: the checker must catch the line that blanked the site.
const planted = unguarded('planted.js', "(function() {\n  const saved = localStorage.getItem('app_theme');\n})();");
check('control: an unguarded access is caught', planted.length === 1, JSON.stringify(planted));
const fine = unguarded('fine.js', "function f() { try { return localStorage.getItem('x'); } catch (e) { return null; } }");
check('control: a guarded access passes', fine.length === 0, JSON.stringify(fine));

console.log(`${3 - failed} passed, ${failed} failed`);
if (failed) process.exit(1);
