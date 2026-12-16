// Merge the harness's coverage dumps: functions that never ran, and CSS rules never matched.
// Usage: node tools/golden/covreport.cjs RUN_DIR > report.txt  (RUN_DIR from golden.cjs with COVER=1)
const fs = require('fs');
const path = require('path');
const dir = path.join(process.argv[2], 'cov');
const runs = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));

const js = {};
runs.forEach((r) => r.js.forEach((e) => {
  const file = e.url.replace(/.*\/(js\/[^/]+|sw\.js)$/, '$1');
  const f = js[file] || (js[file] = { source: e.source, fns: {} });
  e.functions.forEach((fn) => {
    const r0 = fn.ranges[0];
    const key = `${r0.startOffset}-${r0.endOffset}`;
    const prev = f.fns[key] || { name: fn.functionName, start: r0.startOffset, end: r0.endOffset, count: 0, blocks: {} };
    prev.count += r0.count;
    fn.ranges.slice(1).forEach((b) => { const k = `${b.startOffset}-${b.endOffset}`; prev.blocks[k] = (prev.blocks[k] || 0) + b.count; });
    f.fns[key] = prev;
  });
}));
const lineOf = (src, off) => src.slice(0, off).split('\n').length;
console.log('# JavaScript functions that never ran (name, line, bytes)');
Object.entries(js).sort().forEach(([file, f]) => {
  const dead = Object.values(f.fns).filter((x) => x.count === 0 && x.start > 0);
  const total = Object.values(f.fns).length;
  const deadBytes = dead.reduce((a, x) => a + (x.end - x.start), 0);
  console.log(`\n## ${file}: ${dead.length} of ${total} functions never ran (${deadBytes} bytes of ${f.source.length})`);
  dead.sort((a, b) => a.start - b.start).forEach((x) => console.log(`- ${x.name || '(anonymous)'} line ${lineOf(f.source, x.start)} (${x.end - x.start} B): ${f.source.slice(x.start, x.start + 70).replace(/\s+/g, ' ')}`));
});

console.log('\n# CSS rules never matched (line, selector)');
const css = {};
runs.forEach((r) => r.css.forEach((e) => {
  const c = css[e.url] || (css[e.url] = { text: e.text, used: [] });
  c.used.push(...e.ranges);
}));
Object.entries(css).forEach(([url, c]) => {
  const t = c.text;
  const used = (s, e) => c.used.some((r) => r.start < e && r.end > s);
  const re = /([^{}@]+)\{[^{}]*\}/g;
  let m; const dead = [];
  while ((m = re.exec(t))) {
    const sel = m[1].trim();
    if (!sel || sel.startsWith('/*') && !sel.includes('*/')) continue;
    if (!used(m.index, m.index + m[0].length)) dead.push(`- line ${lineOf(t, m.index + m[0].indexOf(sel))}: ${sel.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').slice(0, 110)}`);
  }
  console.log(`\n## ${url.split('/').pop()}: ${dead.length} rules never matched`);
  dead.forEach((d) => console.log(d));
});
