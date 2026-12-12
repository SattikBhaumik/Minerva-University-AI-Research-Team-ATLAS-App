// Type-checks js/*.js with TypeScript (no build: the browser runs the files
// unchanged), then proves the check can fail by planting two known mistakes
// in a scratch copy. Run: node tools/test_types.mjs (needs `tsc` on PATH,
// or TSC=/path/to/tsc).
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tsc = process.env.TSC || 'tsc';
let failed = 0;

function errors(dir) {
  try {
    execFileSync(tsc, ['-p', join(dir, 'jsconfig.json')], { encoding: 'utf-8' });
    return [];
  } catch (e) {
    if (e.code === 'ENOENT') { console.log('cannot check: tsc is not installed (npm i -g typescript)'); process.exit(1); }
    return (e.stdout || '').split('\n').filter((l) => l.includes('error TS'));
  }
}
function check(name, ok, detail) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     ${detail}`}`);
  if (!ok) failed++;
}

const found = errors(root);
check('js/*.js type-checks with 0 errors', found.length === 0, found.slice(0, 10).join('\n     '));

// Negative controls: a misspelled saved-plan field and a misspelled backup key.
const scratch = mkdtempSync(join(tmpdir(), 'atlas-types-'));
cpSync(join(root, 'js'), join(scratch, 'js'), { recursive: true });
cpSync(join(root, 'jsconfig.json'), join(scratch, 'jsconfig.json'));
const plant = (file, from, to) => {
  const p = join(scratch, 'js', file);
  const s = readFileSync(p, 'utf-8');
  if (!s.includes(from)) throw new Error(`control text not found in ${file}: ${from}`);
  writeFileSync(p, s.replace(from, to));
};
plant('app.js', 'Tools.TRACKER_KEY,', 'Tools.TRACKER_KYE,');
plant('saved.js', 'existing.savedAt = now;', 'existing.savedAtt = now;');
const planted = errors(scratch);
check('control: a misspelled backup key is caught', planted.some((l) => l.includes('TRACKER_KYE')), planted.join('\n     '));
check('control: a misspelled saved-plan field is caught', planted.some((l) => l.includes('savedAtt')), planted.join('\n     '));
rmSync(scratch, { recursive: true, force: true });

console.log(`${failed ? 'FAILED' : 'PASS'}: ${failed} failure(s)`);
process.exit(failed ? 1 : 0);
