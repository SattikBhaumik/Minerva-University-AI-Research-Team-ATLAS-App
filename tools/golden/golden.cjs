// Golden master for ATLAS: records what every screen renders and what a scripted
// run of real interactions does, so a refactor can be proven behavior-identical.
// Usage: NODE_PATH=$(npm root -g) node tools/golden/golden.cjs OUT_DIR BASE_URL
// (COVER=1 adds coverage dumps, NO_SHOTS=1 skips screenshots, FLOW_ONLY=1 skips the screen pass.)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(process.argv[2] || 'out');
const BASE = process.argv[3] || 'http://localhost:8781/';
const SHOTS = !process.env.NO_SHOTS;
const COVER = Boolean(process.env.COVER);
fs.mkdirSync(path.join(OUT, 'dom'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const FULL = 'applicant.world.ns.ok.ok.ns110u.b.one.earth-and-environmental-systems.ok.grad';
const now = '2026-12-16T10:00:00.000Z';
const plans = [
  ['applicant', 'world', 'ns', 'ok', 'ok', 'ns110u', 'b', 'one', 'earth-and-environmental-systems', 'ok', 'grad'],
  ['applicant', 'people', 'ah', 'ok', 'ok', 'ok', 'cs', 'one', 'arts-and-literature'],
  ['minervan', 'cs'],
].map((p, i) => ({ id: `p${i + 1}`, role: p[0], path: p, name: `Plan ${i + 1}`, savedAt: now }));
const RICH = {
  atlas_saved_paths: JSON.stringify(plans),
  atlas_tracker: JSON.stringify({ majors: ['CS', 'NS'], minors: [], taken: ['FA50', 'FA51', 'EA50', 'EA51', 'CX50', 'CX51', 'MC50', 'MC51', 'CS110'] }),
  atlas_reflect: JSON.stringify({ notes: {}, criteria: [{ name: 'Cost', weight: 2 }, { name: 'Fit', weight: 3 }], ratings: {} }),
  atlas_schools: JSON.stringify({ schools: [{ id: 's1', name: 'Minerva' }, { id: 's2', name: 'State U' }], criteria: [{ id: 'c1', name: 'Cost' }], cells: {} }),
  atlas_cost: JSON.stringify({ aid: 10000, increase: 3, travel: 500, other: 200 }),
  atlas_week: JSON.stringify({ courses: 4, el: 1, own: [{ name: 'Job', hours: 10 }] }),
};

// Fixed clock and seeded randomness, installed before any page script runs.
function shim({ storage, tour }) {
  const FIXED = new Date('2026-12-16T15:00:00').getTime();
  const RealDate = Date;
  class FixedDate extends RealDate {
    constructor(...a) { super(...(a.length ? a : [FIXED])); }
    static now() { return FIXED; }
  }
  globalThis.Date = FixedDate;
  let s = 42;
  Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try {
    if (!sessionStorage.getItem('__seeded')) {
      localStorage.clear();
      if (!tour) localStorage.setItem('atlas_tour', JSON.stringify({ state: 'done', at: '2026-12-16' }));
      Object.entries(storage || {}).forEach(([k, v]) => localStorage.setItem(k, v));
      sessionStorage.setItem('__seeded', '1');
    }
  } catch (e) { /* storage blocked */ }
}

// Canonical DOM: tag, sorted attributes, live form state, collapsed text.
function canon(root) {
  const out = [];
  (function walk(n, d) {
    if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push(`${' '.repeat(d)}"${t}`); return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT') return;
    const attrs = [...n.attributes].map((a) => `${a.name}=${a.value.replace(/blob:[^"' ]+/g, 'blob:')}`).sort();
    if ('value' in n && /INPUT|TEXTAREA|SELECT/.test(n.tagName)) attrs.push(`.value=${n.value}`);
    if (n.tagName === 'INPUT' && /checkbox|radio/.test(n.type)) attrs.push(`.checked=${n.checked}`);
    if (n.tagName === 'DETAILS') attrs.push(`.open=${n.open}`);
    out.push(`${' '.repeat(d)}${n.tagName.toLowerCase()}${attrs.length ? ` [${attrs.join(' | ')}]` : ''}`);
    n.childNodes.forEach((c) => walk(c, d + 1));
  })(root, 0);
  return out.join('\n');
}

async function state(page) {
  return page.evaluate((canonSrc) => {
    const canon = new Function(`return (${canonSrc})`)();
    const store = {};
    try { Object.keys(localStorage).sort().forEach((k) => { store[k] = localStorage.getItem(k); }); } catch (e) { /* blocked */ }
    const footer = document.querySelector('.site-footer');
    return {
      url: location.href.replace(location.origin, ''),
      title: document.title,
      footerShown: footer ? getComputedStyle(footer).display !== 'none' : null,
      htmlClass: document.documentElement.className,
      htmlTheme: document.documentElement.getAttribute('data-theme'),
      active: document.activeElement ? `${document.activeElement.tagName}#${document.activeElement.id}.${document.activeElement.className}` : null,
      storage: store,
      dom: canon(document.getElementById('app-screen')).split(location.origin).join('ORIGIN'),
    };
  }, canon.toString());
}

async function settle(page, ms = 700) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(ms);
}

async function newPage(browser, { width, height = 860, scheme = 'light', storage = {}, tour = false }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion: 'reduce', serviceWorkers: 'block', acceptDownloads: true, locale: 'en-US', timezoneId: 'America/Los_Angeles' });
  await context.addInitScript(shim, { storage, tour });
  context.setDefaultTimeout(3000);
  const page = await context.newPage();
  // V8 keeps counts only for the loaded document, so collect before every navigation.
  const startCov = async () => { await page.coverage.startJSCoverage({ resetOnNavigation: false }); await page.coverage.startCSSCoverage({ resetOnNavigation: false }); };
  const collect = async () => {
    const js = (await page.coverage.stopJSCoverage()).filter((e) => /\/js\/|sw\.js/.test(e.url));
    const css = (await page.coverage.stopCSSCoverage()).filter((e) => /styles\.css/.test(e.url));
    fs.mkdirSync(path.join(OUT, 'cov'), { recursive: true });
    fs.writeFileSync(path.join(OUT, 'cov', `${Date.now()}-${Math.round(Math.random() * 1e9)}.json`), JSON.stringify({ js: js.map((e) => ({ url: e.url.split('?')[0], source: e.source, functions: e.functions })), css: css.map((e) => ({ url: e.url.split('?')[0], text: e.text, ranges: e.ranges })) }));
  };
  if (COVER) {
    await startCov();
    for (const m of ['goto', 'reload', 'goBack']) {
      const real = page[m].bind(page);
      page[m] = async (...a) => { await collect(); await startCov(); return real(...a); };
    }
  }
  const realClose = context.close.bind(context);
  context.close = async () => { if (COVER) await collect(); return realClose(); };
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().replace(/:\d+:\d+/g, '')); });
  page.on('dialog', (d) => d.accept());
  return { context, page, errors };
}

const VIEWS = ['', `#path=${FULL}`, '?view=map', '?view=map&course=CS110', '?view=tracker', '?view=compare', '?view=minors', '?view=reflect',
  '?view=calendar&tab=applying', '?view=calendar&tab=minerva', '?view=cities', '?view=faq', '?view=week', '?view=schools', '?view=cost'];
const slug = (s) => (s || 'home').replace(/[^a-z0-9]+/gi, '_').slice(0, 60);

async function screens(browser) {
  for (const width of [375, 1280]) {
    for (const [label, storage] of [['empty', {}], ['rich', RICH]]) {
      const { context, page, errors } = await newPage(browser, { width, storage });
      for (const v of VIEWS) {
        await page.goto(BASE + v);
        await settle(page);
        const s = await state(page);
        s.errors = errors.splice(0);
        fs.writeFileSync(path.join(OUT, 'dom', `${width}-${label}-${slug(v)}.json`), JSON.stringify(s, null, 1));
      }
      await context.close();
    }
  }
}

// Screenshots finish every CSS transition and animation first, so a fade still
// running on a slow CI runner is never captured (DECISIONS.md 071).
const SHOT = { fullPage: true, animations: 'disabled' };

async function shots(browser) {
  const runs = [[375, 'light'], [1280, 'light'], [375, 'dark'], [1280, 'dark']];
  for (const [width, scheme] of runs) {
    const { context, page } = await newPage(browser, { width, height: 2600, scheme, storage: RICH });
    // Warm-up, not recorded: on GitHub's runners the first page a fresh
    // browser paints drew two sidebar icon pixels differently run to run.
    await page.goto(BASE); await settle(page);
    for (const v of VIEWS) {
      await page.goto(BASE + v);
      await settle(page);
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      // main is the scroller; let the page take its full height so the whole screen is captured.
      await page.addStyleTag({ content: 'html, body { height: auto !important; overflow: visible !important; } #main-content { overflow: visible !important; }' });
      await page.waitForTimeout(300);
      await page.screenshot({ ...SHOT, path: path.join(OUT, 'shots', `${width}-${scheme}-${slug(v)}.png`) });
    }
    if (width === 1280 && scheme === 'light') {
      for (const v of [`#path=${FULL}`, '?view=reflect']) {
        await page.goto(BASE + v); await settle(page);
        await page.emulateMedia({ media: 'print' });
        // Borders keep a 120 ms color transition even under reduced motion; let it finish.
        await page.waitForTimeout(600);
        await page.screenshot({ ...SHOT, path: path.join(OUT, 'shots', `print-${slug(v)}.png`) });
        await page.emulateMedia({ media: 'screen' });
      }
    }
    await context.close();
  }
}

// A scripted run of real interactions; every step's result is recorded.
async function flow(browser, width) {
  const { context, page, errors } = await newPage(browser, { width, storage: RICH, tour: true });
  const steps = [];
  const files = {};
  const small = width < 768;
  const isOpen = async () => (await page.locator('body.menu-open').count()) > 0;
  const menu = async () => { if (small && !(await isOpen())) { await page.locator('.menu-btn:visible').first().click(); await page.waitForTimeout(250); } };
  const closeMenu = async () => { if (small && (await isOpen())) { await page.keyboard.press('Escape'); await page.waitForTimeout(250); } };
  const step = async (name, fn) => {
    let err = null;
    try { await fn(); } catch (e) { err = String(e.message).split('\n')[0].replace(/\d+ms/g, 'Nms'); }
    await settle(page, 500);
    const s = await state(page);
    s.errors = errors.splice(0);
    steps.push({ name, err, ...s });
  };
  const download = async (trigger) => {
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), trigger()]);
    return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), 'utf-8').replace(/DTSTAMP:\S+/g, 'DTSTAMP:x') };
  };

  await step('load home with tour', async () => { await page.goto(`${BASE}?tour=1`); });
  await step('tour next', async () => { await page.locator('.tour-card .btn-primary').click(); });
  await step('tour next 2', async () => { await page.locator('.tour-card .btn-primary').click(); });
  await step('tour skip', async () => { await page.keyboard.press('Escape'); });
  await step('help open', async () => { await page.locator('#view-home .help-btn').click(); });
  await step('help close', async () => { await page.keyboard.press('Escape'); });
  await step('pick applicant', async () => { await menu(); await page.locator('[data-role="applicant"]:visible').first().click(); });
  for (let i = 0; i < 6; i++) {
    await step(`pick tab layer ${i}`, async () => {
      const last = page.locator('.pw-layer').last();
      if (await last.locator('.pw-continue').count()) await last.locator('.pw-continue').click();
      else await last.locator('.pw-tab').nth(i % 2).click();
    });
  }
  await step('open about dropdown', async () => { await page.locator('.pw-about-option summary').first().click(); });
  await step('save plan', async () => { await page.getByRole('button', { name: /save/i }).first().click(); });
  await step('open saved list', async () => { await menu(); const t = page.locator('.saved-toggle[aria-expanded="false"]:visible').first(); if (await t.count()) await t.click(); });
  await step('open saved plan 2', async () => { await page.locator('.saved-open:visible').nth(1).click(); });
  await step('rename saved plan', async () => {
    await menu();
    await page.locator('[aria-label^="Rename"]:visible').first().click();
    await page.keyboard.type(' renamed');
    await page.keyboard.press('Enter');
  });
  await step('copy link', async () => { await menu(); await page.locator('[aria-label^="Copy"]:visible').first().click(); });
  await step('delete saved plan', async () => { await menu(); await page.locator('[aria-label^="Delete"]:visible').last().click(); });
  await step('backup', async () => { await menu(); files.backup = await download(() => page.locator('#backup-btn').click({ force: true })); files.backup.text = files.backup.text.replace(/"at": "[^"]+"/g, '"at":"x"'); });
  await step('theme dark', async () => { await menu(); await page.locator('input[name="appearance"][value="dark"]').check({ force: true }); });
  await step('motion switch', async () => { await page.locator('#motion-switch-input').check({ force: true }); await closeMenu(); });
  const go = (view) => async () => { await closeMenu(); await menu(); await page.locator(`.tool-nav[data-view="${view}"]`).click(); };
  await step('go tracker', go('tracker'));
  await step('tick course', async () => { await page.locator('#tracker-root input[type="checkbox"]').nth(10).evaluate((e) => e.click()); });
  await step('untick course', async () => { await page.locator('#tracker-root input[type="checkbox"]').first().evaluate((e) => e.click()); });
  await step('tracker major', async () => { await page.locator('#tracker-root select').first().selectOption('AH'); });
  await step('what-if open', async () => { await page.locator('#tracker-root details summary').last().click(); });
  await step('what-if pick', async () => { await page.locator('#tracker-root details[open] select').first().selectOption({ index: 1 }); });
  await step('go map', go('map'));
  await step('map college', async () => { await page.locator('#map-root select').first().selectOption('B'); });
  await step('map course', async () => { await page.locator('#map-root select').nth(1).selectOption({ index: 2 }); });
  await step('go compare', go('compare'));
  await step('compare b', async () => { await page.locator('#compare-root select').nth(1).selectOption({ index: 0 }); });
  await step('go minors', go('minors'));
  await step('minors select', async () => { await page.locator('#minors-root select').last().selectOption({ index: 1 }); });
  await step('go reflect', go('reflect'));
  await step('reflect criterion', async () => { const i = page.locator('#reflect-root input[aria-label="New criterion"]'); await i.fill('Research'); await i.press('Enter'); });
  await step('reflect duplicate', async () => { const i = page.locator('#reflect-root input[aria-label="New criterion"]'); await i.fill('cost'); await i.press('Enter'); });
  await step('reflect rate', async () => { await page.locator('#reflect-root select[aria-label^="Rating"]').first().selectOption('4'); });
  await step('reflect weight', async () => { await page.locator('#reflect-root select[aria-label^="Weight"]').first().selectOption('3'); });
  await step('reflect note', async () => { await page.locator('#reflect-root textarea').first().fill('Because I like systems.'); });
  await step('reflect ifthen', async () => {
    await page.locator('#reflect-root summary', { hasText: 'If-then' }).click();
    const inputs = page.locator('#reflect-root details[open] input');
    await inputs.nth(0).fill('I fall behind'); await inputs.nth(1).fill('ask a tutor'); await inputs.nth(2).fill('2027-01-20');
  });
  await step('reflect ifthen ics', async () => { files.ifthen = await download(() => page.locator('#reflect-root details[open] button', { hasText: /calendar/i }).first().click()); });
  await step('go deadlines', go('calendar'));
  await step('deadlines minerva tab', async () => { await page.locator('#calendar-root .pw-tab', { hasText: 'At Minerva' }).click(); });
  await step('deadlines class', async () => { await page.locator('#calendar-root select').first().selectOption('2025'); });
  await step('deadlines ics minerva', async () => { files.icsMinerva = await download(() => page.locator('#calendar-root button', { hasText: /calendar/i }).first().click()); });
  await step('deadlines applying tab', async () => { await page.locator('#calendar-root .pw-tab', { hasText: 'Applying' }).click(); });
  await step('deadlines ics applying', async () => { files.icsApplying = await download(() => page.locator('#calendar-root button', { hasText: /calendar/i }).first().click()); });
  await step('scholarships open', async () => { await page.locator('#calendar-root summary', { hasText: 'External scholarships' }).click(); });
  await step('scholarship mark', async () => { await page.locator('#calendar-root select.sch-mark').first().selectOption('interested'); });
  await step('scholarship only marked', async () => { await page.locator('#calendar-root details[open] input[type="checkbox"]').first().check(); });
  await step('go cities', go('cities'));
  await step('cities journal', async () => { await page.locator('#cities-root textarea').first().fill('Excited for Tokyo.'); });
  await step('go faq', go('faq'));
  await step('faq search', async () => { await page.locator('#faq-root input').first().fill('visa'); });
  await step('faq clear', async () => { await page.locator('#faq-root input').first().fill(''); });
  await step('go week', go('week'));
  await step('week courses', async () => { await page.locator('#week-root input[type="number"]').first().fill('5'); });
  await step('week commitment', async () => { await page.locator('#week-root button', { hasText: /add/i }).first().click(); });
  await step('go schools', go('schools'));
  await step('schools add', async () => { const i = page.locator('#schools-root input').first(); await i.fill('City College'); await i.press('Enter'); });
  await step('schools criterion', async () => { const i = page.locator('#schools-root input').nth(1); await i.fill('Location'); await i.press('Enter'); });
  await step('schools cell', async () => { await page.locator('#schools-root textarea').first().fill('Good'); });
  await step('go cost', go('cost'));
  await step('cost aid', async () => { await page.locator('#cost-root input[type="number"]').first().fill('20000'); });
  await step('cost currency', async () => {
    await page.locator('#cost-root summary', { hasText: /currency/i }).click();
    const d = page.locator('#cost-root details[open] input');
    await d.nth(0).fill('0.92'); await d.nth(1).fill('eur');
  });
  await step('cost visa', async () => {
    await page.locator('#cost-root summary', { hasText: /visa/i }).first().click();
    await page.locator('#cost-root details[open] input[type="number"]').last().fill('300');
  });
  await step('aid docs tick', async () => {
    await page.locator('#cost-root summary', { hasText: /aid documents/i }).click();
    await page.locator('#cost-root details[open] input[type="checkbox"]').first().check();
  });
  await step('backup 2', async () => { await menu(); files.backup2 = await download(() => page.locator('#backup-btn').click()); files.backup2.text = files.backup2.text.replace(/"at": "[^"]+"/g, '"at":"x"'); });
  await step('clear and restore', async () => {
    const p = path.join(OUT, `restore-${width}.json`);
    fs.writeFileSync(p, files.backup2.text);
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('atlas_tour', JSON.stringify({ state: 'done', at: '2026-12-16' })); });
    await page.reload(); await settle(page);
    await menu();
    await page.locator('#restore-input').setInputFiles(p);
  });
  await step('unknown view', async () => { await page.goto(`${BASE}?view=nope`); });
  await step('history back', async () => { await page.goBack(); });
  fs.writeFileSync(path.join(OUT, `flow-${width}.json`), JSON.stringify({ steps, files }, null, 1));
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  if (!process.env.FLOW_ONLY) await screens(browser);
  for (const w of [375, 1280]) await flow(browser, w);
  if (SHOTS) await shots(browser);
  await browser.close();
  console.log('golden written to', OUT);
})();
