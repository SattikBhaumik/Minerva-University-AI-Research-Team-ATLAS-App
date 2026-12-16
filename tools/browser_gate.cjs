// The browser gate for pull requests (.github/workflows/browser-checks.yml).
// Every screen, light and dark, at 375 and 1280 px, plus the states only a
// click reaches (the phone's slim bar, the jump menu, the two Undo rows),
// must have zero axe violations (WCAG 2.2 A and AA) and zero page or console
// errors. Two planted mistakes must be caught first, so a green run proves the
// checks can fail.
// Usage: node tools/browser_gate.cjs [BASE_URL]   (playwright and axe-core on NODE_PATH)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://127.0.0.1:8781/';
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const FULL = 'applicant.world.ns.ok.ok.ns110u.b.one.earth-and-environmental-systems.ok.grad';
const now = '2026-12-16T10:00:00.000Z';
const STORAGE = {
  atlas_tour: JSON.stringify({ state: 'done', at: '2026-12-16' }),
  atlas_saved_paths: JSON.stringify([['applicant', 'world', 'ns'], ['applicant', 'people'], ['minervan', 'cs']]
    .map((p, i) => ({ id: `p${i}`, role: p[0], path: p, name: `Plan ${i + 1}`, savedAt: now }))),
  atlas_tracker: JSON.stringify({ majors: ['CS'], minors: [], taken: ['FA50', 'CS110'] }),
};
// Every screen index.html declares, so a new one is checked without editing this file.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const VIEWS = [...html.matchAll(/<section id="view-([a-z]+)" class="view"/g)].map((m) => m[1]).filter((v) => v !== 'home');
const URLS = ['', `#path=${FULL}`, ...VIEWS.map((v) => `?view=${v}`), '?view=map&course=CS110', '?view=calendar&tab=minerva'];

const failures = [];
const notes = [];

async function context(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: 860 }, colorScheme: scheme, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await ctx.addInitScript((s) => {
    try {
      if (!sessionStorage.getItem('gate')) { Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('gate', '1'); }
    } catch (e) { /* storage blocked */ }
  }, STORAGE);
  ctx.setDefaultTimeout(5000);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console error: ${m.text()}`); });
  return { ctx, page, errors };
}

async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async (tags) => (await window.axe.run(document, { runOnly: tags })).violations
    .map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(' ')}`), RULES);
}

async function judge(label, page, errors) {
  const found = [...await axe(page), ...errors.splice(0)];
  found.forEach((f) => failures.push(`${label}: ${f}`));
  return found;
}

const settle = async (page, ms = 500) => { await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(ms); };

// States reached by a click. A state whose control is gone (a feature was
// removed on purpose) is noted, not failed.
async function states(page, errors, label, small) {
  let reached = 0;
  const reach = async (name, sel, act) => {
    if (!(await page.locator(sel).count())) { notes.push(`${label} ${name}: ${sel} not found, state skipped`); return false; }
    await act();
    await settle(page, 300);
    await judge(`${label} ${name}`, page, errors);
    reached++;
    return true;
  };
  await page.goto(`${BASE}#path=${FULL}`); await settle(page);
  if (small) await reach('slim bar', '#top-bar', () => page.evaluate(() => { const m = document.getElementById('main-content'); m.scrollTop = m.scrollHeight / 2; }));
  if (await reach('jump menu', '#jump-btn', async () => { await page.keyboard.press('Control+k'); await page.keyboard.type('plan'); await page.waitForTimeout(800); })) await page.keyboard.press('Escape');
  if (small) { await page.locator('.menu-btn:visible').first().click(); await page.waitForTimeout(300); }
  await reach('saved-plan undo', '[data-saved-toggle="applicant"]', async () => {
    await page.click('[data-saved-toggle="applicant"]');
    await page.locator('[data-saved-list="applicant"] .saved-delete[aria-label^="Delete"]').first().click();
  });
  await page.goto(`${BASE}?view=tracker`); await settle(page);
  await reach('tracker undo', '.tracker-clear', () => page.click('.tracker-clear'));
  return reached;
}

// The checks must be able to fail: a missing alt text and a thrown error.
async function controls(browser) {
  const { ctx, page, errors } = await context(browser, 375, 'light');
  await page.goto(BASE); await settle(page);
  await page.evaluate(() => {
    const img = document.createElement('img'); img.src = 'icons/favicon-32.png';
    document.querySelector('main').append(img);
    setTimeout(() => { throw new Error('planted by browser_gate'); });
  });
  await page.waitForTimeout(200);
  const caught = [...await axe(page), ...errors.splice(0)];
  await ctx.close();
  const blind = [];
  if (!caught.some((c) => c.startsWith('image-alt'))) blind.push('a missing alt text');
  if (!caught.some((c) => c.includes('planted by browser_gate'))) blind.push('a thrown error');
  return blind;
}

(async () => {
  const browser = await chromium.launch();
  const blind = await controls(browser);
  if (blind.length) {
    console.log(`FAIL: the gate is blind; it missed ${blind.join(' and ')}.`);
    await browser.close();
    process.exit(1);
  }
  let checks = 0;
  for (const scheme of ['light', 'dark']) {
    for (const width of [375, 1280]) {
      const { ctx, page, errors } = await context(browser, width, scheme);
      for (const url of URLS) {
        await page.goto(BASE + url); await settle(page);
        await judge(`${scheme} ${width} ${url || 'home'}`, page, errors);
        checks++;
      }
      checks += await states(page, errors, `${scheme} ${width}`, width < 768);
      await ctx.close();
    }
  }
  await browser.close();
  notes.forEach((n) => console.log(`note: ${n}`));
  const summary = failures.length
    ? `FAIL: ${failures.length} problem(s) on ${checks} page checks\n${failures.map((f) => `  ${f}`).join('\n')}`
    : `PASS: 0 axe violations and 0 page errors on ${checks} page checks (${URLS.length} screens and the click-only states, light and dark, 375 and 1280 px); both planted mistakes caught.`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Browser gate\n\n\`\`\`\n${summary}\n\`\`\`\n`);
  process.exit(failures.length ? 1 : 0);
})().catch((e) => { console.log(`FAIL: the gate could not run: ${e.message}`); process.exit(1); });
