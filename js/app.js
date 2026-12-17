// Theme and motion, applied before the page renders, so nothing flashes.
// Storage can throw (cookies blocked); a throw here would stop all of app.js.
(function() {
  let saved = null;
  let motion = null;
  try { saved = localStorage.getItem('app_theme'); motion = localStorage.getItem('atlas_motion'); } catch (e) { saved = null; }
  // Appearance: 'light' or 'dark' if chosen in the sidebar; nothing means follow the device.
  if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
  // The in-app "Reduce motion" switch, applied before anything animates.
  if (motion === 'reduce') document.documentElement.classList.add('reduce-motion');
})();

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  // Every screen by name: each <section id="view-NAME" class="view"> in index.html.
  const views = Object.fromEntries([.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('section.view'))].map((s) => [s.id.replace('view-', ''), s]));
  const roleBtns = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-role]'));
  let pathways = null;
  let currentView = 'home';
  const hapticSelection = () => { if (typeof Haptics !== 'undefined') Haptics.selection(); };
  const { el, shortDate } = Tools;
  const iconButton = (cls, label, svg) => { const b = el('button', cls); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = svg; return b; };

  // Swap views, inside a view transition where the browser has one. With a
  // source element (the sidebar label that was tapped), that label morphs
  // into the new view's heading (research report M6).
  function showView(name, fromHistory = false, focusHeading = false, source = null) {
    if (document.startViewTransition) {
      const NAME = 'atlas-heading';
      if (source) source.style.viewTransitionName = NAME;
      /** @type {HTMLElement | null} */
      let heading = null;
      const t = document.startViewTransition(() => {
        if (source) source.style.viewTransitionName = '';
        applyViewSwap(name, fromHistory, focusHeading);
        heading = source ? document.querySelector(`#view-${currentView} .view-heading`) : null;
        if (heading) heading.style.viewTransitionName = NAME;
      });
      return t.finished.finally(() => { if (heading) heading.style.viewTransitionName = ''; if (source) source.style.viewTransitionName = ''; }).catch(() => {});
    }
    applyViewSwap(name, fromHistory, focusHeading);
    return Promise.resolve();
  }

  // Each tool's own selections (?course=, ?a=&b= ...) for this visit, so the
  // sidebar returns to a tool as it was left. Recorded only while the address
  // names that view (the tour moves between views without changing it).
  const toolQuery = {};
  function rememberToolQuery(view) {
    const q = new URLSearchParams(window.location.search);
    if (view === 'home' || q.get('view') !== view) return;
    q.delete('view');
    toolQuery[view] = q.toString();
  }

  function applyViewSwap(name, fromHistory, focusHeading = false) {
    if (!fromHistory) rememberToolQuery(currentView);
    if (!views[name]) {
      name = 'home';
      if (fromHistory) history.replaceState(history.state, '', `${location.pathname}${location.hash}`);
    }
    currentView = name;

    Object.entries(views).forEach(([n, view]) => { view.hidden = n !== name; });
    document.querySelectorAll('.tool-nav').forEach((/** @type {HTMLElement} */ b) => {
      b.classList.toggle('active', b.dataset.view === name);
      b.setAttribute('aria-current', b.dataset.view === name ? 'page' : 'false');
    });
    setMenu(false);

    if (!fromHistory) {
      const rest = toolQuery[name];
      const url = name === 'home' ? `${location.pathname}${location.hash}` : `?view=${name}${rest ? `&${rest}` : ''}${location.hash}`;
      history.pushState({ view: name }, '', url);
    }
    const h = /** @type {HTMLElement | null} */ (views[name]?.querySelector('.view-heading'));
    const heading = h?.textContent;
    document.title = name === 'home' || !heading ? 'ATLAS: plan your Minerva years (unofficial)' : `${heading} · ATLAS (unofficial)`;
    setPageMeta(name, heading);
    aimTopBar(h);
    setReportLink(name === 'home' || !heading ? 'Pathway explorer' : heading);
    // Screen readers do not announce a swapped view: move focus to its
    // heading (sidebar tools, back and forward; never on first load).
    if (focusHeading) {
      hapticSelection();
      if (h) { h.tabIndex = -1; h.focus(); }
    }
    renderTool(name);
  }

  // The tool views render on show, once the catalog has loaded.
  let pathwaysData = null;
  let catalogData = null;
  let toolsReady = false;
  let handbookUrl = '';
  // Data only some views read is fetched the first time one of them opens (in
  // this order), so a visit that never opens one never downloads it.
  const LAZY = {
    costs: { get: API.getCosts, set: (d) => Guides.setData('costs', d), view: ['cost'] },
    rotation: { get: API.getRotation, set: (d) => Guides.setData('rotation', d), view: ['cities', 'cost'] },
    faq: { get: API.getFaq, set: (d) => Guides.setData('faq', d), view: ['faq'] },
    scholarships: { get: API.getScholarships, set: (d) => Tools.setScholarships(d), view: ['calendar'] },
    scholarshipSites: { get: API.getScholarshipSites, set: (d) => Tools.setScholarshipSites(d), view: ['calendar'] },
    admissions: { get: API.getAdmissions, set: (d) => { Guides.setData('admissions', d); Tools.setAdmissions(d); }, view: ['cost', 'faq', 'calendar'] },
    glossary: { get: API.getGlossary, set: (d) => Guides.setData('glossary', d), view: ['faq'] },
    stayOnTrack: { get: API.getStayOnTrack, set: (d) => Tools.setStayOnTrack(d), view: ['calendar'] },
  };
  const lazyStarted = new Set();
  // Files still on their way. The open screen is drawn once, when its last
  // file lands, and its footer stays hidden until then, so nothing below the
  // content jumps as each file arrives.
  const inFlight = new Set();
  const loadingFor = (view) => [...inFlight].some((k) => LAZY[k].view.includes(view));
  const syncLoading = () => $('main-content')?.classList.toggle('data-loading', loadingFor(currentView));
  function loadOnce(key) {
    if (lazyStarted.has(key)) return;
    lazyStarted.add(key);
    inFlight.add(key);
    syncLoading();
    const l = LAZY[key];
    l.get().then((d) => { l.set(d); })
      .catch((err) => { lazyStarted.delete(key); console.log(`${key} load failed`, err); })
      .finally(() => {
        inFlight.delete(key);
        syncLoading();
        if (l.view.includes(currentView) && !loadingFor(currentView)) renderTool(currentView);
      });
  }
  // The calendar is fetched once, when Deadlines or Weekly workload opens or a
  // tool loads. The catalog follows when a tool opens or the browser is idle
  // (never on Save-Data), not for every first visit.
  let calendarStarted = false;
  function loadCalendar() {
    if (calendarStarted) return;
    calendarStarted = true;
    API.getCalendar().then((cal) => {
      Tools.setCalendar(cal);
      handbookUrl = cal.sources?.handbook?.url || '';
      if (currentView === 'calendar' || currentView === 'week') renderTool(currentView);
    }).catch((err) => { calendarStarted = false; console.log('calendar load failed', err); });
  }
  // Only these screens read the course catalog; every other screen draws from its own data.
  const CATALOG_VIEWS = ['map', 'tracker', 'compare', 'minors', 'reflect'];
  let toolDataStarted = false;
  function loadToolData() {
    if (toolDataStarted || !pathwaysData) return;
    toolDataStarted = true;
    API.getCatalog().then((cat) => {
      catalogData = cat;
      const pdf = (Object.values(pathwaysData.courseInfo)[0] || { url: '' }).url.split('#')[0];
      Tools.init(cat, pathwaysData, pdf);
      toolsReady = true;
      if (CATALOG_VIEWS.includes(currentView)) renderTool(currentView);
    }).catch((err) => { toolDataStarted = false; console.log('catalog load failed', err); });
    loadCalendar();
  }
  function loadToolDataWhenIdle() {
    if (navigator.connection?.saveData) return;
    if (window.requestIdleCallback) window.requestIdleCallback(loadToolData, { timeout: 5000 });
    else setTimeout(loadToolData, 2000);
  }
  function renderTool(name) {
    syncLoading();
    if (!toolsReady && CATALOG_VIEWS.includes(name)) { loadToolData(); return; }
    if (name === 'calendar' || name === 'week') loadCalendar();
    const root = $(`${name}-root`);
    if (!root) return;
    if (name === 'map') Tools.renderMap(root, new URLSearchParams(window.location.search).get('course'));
    if (name === 'tracker') Tools.renderTracker(root);
    if (name === 'compare') Tools.renderCompare(root, SavedPaths);
    if (name === 'minors') Tools.renderMinors(root, SavedPaths);
    if (name === 'reflect') Tools.renderReflect(root, SavedPaths);
    if (name === 'calendar') Tools.renderCalendar(root, SavedPaths);
    if (name === 'cities') Guides.renderCities(root);
    if (name === 'faq') Guides.renderFaq(root);
    if (name === 'schools') Guides.renderSchools(root);
    if (name === 'week') Guides.renderWeek(root, handbookUrl);
    if (name === 'cost') Guides.renderCost(root);
    Object.keys(LAZY).forEach((k) => { if (LAZY[k].view.includes(name)) loadOnce(k); });
  }

  async function loadPathways() {
    const root = $('pathways-root');
    try {
      const data = await API.getPathways();
      const errors = Pathways.validate(data);
      if (errors.length) throw new Error(errors[0]);
      pathways = Pathways.mount(root, data);
      pathwaysData = data;
      // The first-visit tour (js/tour.js): steps come with the pathway data.
      if (data.tour && typeof Tour !== 'undefined') {
        Tour.init({
          data: data.tour,
          // Jumps between screens without adding browser-history entries.
          go: (view) => (currentView === view ? Promise.resolve() : showView(view, true, false)),
          menu: setMenu,
        });
        Tour.maybeStart();
      }
      renderLanguageHelp(data.language);
      if (CATALOG_VIEWS.includes(currentView)) loadToolData(); else loadToolDataWhenIdle();
    } catch (err) {
      console.log('pathways load failed', err);
      const banner = el('div', 'error-banner', 'Could not load the pathways. Reload the page to try again.');
      banner.setAttribute('role', 'alert');
      root.replaceChildren(banner);
    }
  }

  // Reload once if a newer version is deployed than the one this page runs.
  async function checkForNewVersion() {
    try {
      const latest = await API.getLatestVersion();
      const key = `atlas_reloaded_for_${latest}`;
      if (latest && API.version && latest !== API.version && !sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    } catch (err) {
      console.log('version check skipped', err);
    }
  }

  const sidebar = $('channels-sidebar');
  const menuBtns = document.querySelectorAll('.menu-btn');

  // Small screens: the menu is a panel over the page. While it is open the
  // page behind is dimmed (body.menu-open), cannot be tabbed into or read
  // (inert), and Esc, the close button or a tap on the dim area closes it.
  const smallScreen = window.matchMedia('(max-width: 767px)');
  function setMenu(open) {
    const wasOpen = sidebar?.classList.contains('open');
    const modal = open && smallScreen.matches;
    sidebar?.classList.toggle('open', open);
    if (modal) { sidebar?.setAttribute('role', 'dialog'); sidebar?.setAttribute('aria-modal', 'true'); }
    else { sidebar?.setAttribute('role', 'region'); sidebar?.removeAttribute('aria-modal'); }
    document.body.classList.toggle('menu-open', open);
    menuBtns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    [$('main-content'), /** @type {HTMLElement | null} */ (document.querySelector('.skip-link'))].forEach((n) => { if (n) n.inert = modal; });
    // The button that was pressed is now behind the panel: focus moves in.
    if (modal && !wasOpen) $('sidebar-close')?.focus({ preventScroll: true });
  }
  // Focus goes back to the Menu button that opened the menu: the slim bar's
  // while it shows, otherwise the open screen's own.
  let menuOpener = null;
  function closeMenuToButton() {
    setMenu(false);
    const back = menuOpener && $('top-bar')?.contains(menuOpener) && $('top-bar').classList.contains('is-on') ? menuOpener : document.querySelector('.view:not([hidden]) .view-head .menu-btn');
    /** @type {HTMLElement | null} */ (back)?.focus({ preventScroll: true });
  }

  // Phones: the slim bar shows once the open screen's heading has scrolled
  // out of view. One observer, re-aimed at each screen's heading.
  const topBar = $('top-bar');
  const barObserver = topBar && window.IntersectionObserver ? new IntersectionObserver(([e]) => {
    topBar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0));
  }, { root: $('main-content') }) : null;
  function aimTopBar(heading) {
    if (!barObserver) return;
    barObserver.disconnect();
    topBar.classList.remove('is-on');
    $('top-bar-title').textContent = heading?.textContent || '';
    if (heading) barObserver.observe(heading);
  }

  function setSavedOpen(role, open) {
    const toggle = document.querySelector(`[data-saved-toggle="${role}"]`);
    const list = /** @type {HTMLElement} */ (document.querySelector(`[data-saved-list="${role}"]`));
    toggle.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }

  // Rounded to two significant figures: the limit itself is an estimate.
  function roughly(n) {
    if (n < 100) return String(n);
    const p = 10 ** (String(Math.floor(n)).length - 2);
    return (Math.floor(n / p) * p).toLocaleString();
  }

  /* ---- Load from file: each section of a backup is restored on its own;
     a file with none of them is not an ATLAS file. Returns the summary line,
     or null. The wording is the owner's (editorial.json "wording"). */
  function restoreSummary(added, kept) {
    return `Loaded from the file: ${added} ${added === 1 ? 'plan' : 'plans'}, notes and ticks.${kept ? ' Your own cost and week figures were kept.' : ''}`;
  }
  function restoreFromFile(parsed) {
    const { isObj } = Tools;
    const file = isObj(parsed) ? parsed : {};
    const plans = Array.isArray(parsed) ? parsed : file.plans;
    if (!Array.isArray(plans) && !['reflect', 'tracker', 'shortlist', 'extras'].some((k) => isObj(file[k]))) return null;
    let added = 0;
    if (Array.isArray(plans)) {
      const r = SavedPaths.importAll(plans);
      if (!r.ok) return null;
      added = r.added;
    }
    // Reflection notes: keep what is here, add what the file has that is not.
    if (isObj(file.reflect)) {
      const mine = Tools.stored(Tools.REFLECT_KEY) || {};
      Tools.writeStored(Tools.REFLECT_KEY, {
        notes: Object.assign({}, file.reflect.notes || {}, mine.notes || {}),
        criteria: (mine.criteria && mine.criteria.length) ? mine.criteria : (file.reflect.criteria || []).slice(0, 6),
        ratings: Object.assign({}, file.reflect.ratings || {}, mine.ratings || {}),
      });
    }
    const kept = Guides.restoreData(file.extras);
    Tools.restoreTracker(file.tracker);
    Tools.restoreShortlist(file.shortlist);
    return restoreSummary(added, kept);
  }

  /* ---- Backup reminder ----
     A fingerprint of everything ATLAS keeps in this browser, stored with
     the date of each backup. When the two differ, the sidebar says so.
     Safari can clear site data after 7 days without a visit. */
  const BACKUP_KEY = 'atlas_backup';
  // The one list: what the backup file writes and restores, and what the reminder watches.
  const backupKeys = () => [SavedPaths.KEY, Tools.REFLECT_KEY, Tools.TRACKER_KEY, Tools.SHORTLIST_KEY, ...Object.values(Guides.KEYS)];
  function atlasSignature() {
    try {
      const keys = backupKeys().filter((k) => localStorage.getItem(k) !== null).sort();
      let h = 5381;
      const text = keys.map((k) => `${k}=${localStorage.getItem(k)}`).join('\n');
      for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
      const empty = keys.every((k) => ['', '[]', '{}', 'null'].includes(localStorage.getItem(k)));
      return { empty, sig: `${text.length}-${h}` };
    } catch (e) { return null; }
  }
  function markBackedUp() {
    const s = atlasSignature();
    if (!s) return;
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: new Date().toISOString(), sig: s.sig })); } catch (e) { /* storage blocked */ }
  }
  const isSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent) && !window.navigator.standalone
    && !window.matchMedia('(display-mode: standalone)').matches;
  // The two sidebar lines are live regions: write only when the words
  // change, or a screen reader repeats them after every click (DECISIONS.md 075).
  const setLine = (n, text) => { if (n.textContent !== text) n.textContent = text; };
  function renderBackupNote() {
    const note = $('backup-note');
    if (!note) return;
    const s = atlasSignature();
    note.classList.remove('is-stale');
    if (!s || s.empty) { setLine(note, ''); return; }
    let mark = null;
    try { mark = JSON.parse(localStorage.getItem(BACKUP_KEY) || 'null'); } catch (e) { /* unreadable: no mark */ }
    const when = mark && shortDate(mark.at);
    if (mark && mark.sig === s.sig) { setLine(note, `Saved to a file ${when}.`); return; }
    note.classList.add('is-stale');
    setLine(note, mark ? `Changes since you last saved to a file (${when}).` : 'Not saved to a file yet.');
    if (isSafari) note.append(' Safari can clear this after 7 days without a visit: save to a file, or add ATLAS to your Home Screen.');
  }

  /* ---- Search and link previews: one address per screen. The page's
     description becomes the view's own intro line (text already on screen). */
  const DEFAULT_DESCRIPTION = /** @type {HTMLMetaElement | null} */ (document.querySelector('meta[name="description"]'))?.content || '';
  function setPageMeta(name, heading) {
    const base = `${location.origin}${location.pathname}`;
    const url = name === 'home' ? base : `${base}?view=${name}`;
    const intro = name === 'home' ? '' : document.querySelector(`#view-${name} .tool-intro`)?.textContent.trim();
    const set = (sel, attr, value) => { const m = document.querySelector(sel); if (m && value) m.setAttribute(attr, value); };
    set('link[rel="canonical"]', 'href', url);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:title"]', 'content', document.title);
    set('meta[name="description"]', 'content', intro || DEFAULT_DESCRIPTION);
    set('meta[property="og:description"]', 'content', intro || DEFAULT_DESCRIPTION);
  }

  /* ---- Report an error: a prefilled public GitHub issue (the visitor's
     own account; ATLAS sends nothing). Only the screen name is filled in. */
  const REPORT_URL = 'https://github.com/SattikBhaumik/Minerva-University-AI-Research-Team-ATLAS-App/issues/new';
  function setReportLink(where) {
    const a = /** @type {HTMLAnchorElement | null} */ ($('report-link'));
    if (a) a.href = `${REPORT_URL}?template=report-an-error.yml&where=${encodeURIComponent(where)}`;
  }

  /* ---- Read in your language (DECISIONS.md 074): the visitor's own browser
     translates; ATLAS writes no translated text. The words are the owner's
     (editorial.json "language") and show only once approved. Language names
     keep their own language and are never translated. */
  function renderLanguageHelp(L) {
    const footer = document.querySelector('.site-footer');
    if (!L || !L.summary || !footer || footer.querySelector('.lang-help')) return;
    const sum = el('summary');
    sum.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/></svg>';
    sum.append(L.summary);
    const quote = el('blockquote', 'lang-quote');
    quote.append(`\u201c${L.minerva.quote}\u201d `, Tools.extLink(L.minerva.label, L.minerva.url));
    const langs = el('p', null, `${L.languagesLead} `);
    L.languages.forEach((x, i) => {
      const name = el('span', null, x.name);
      name.lang = x.lang; name.dir = 'auto'; name.translate = false;
      langs.append(...(i ? [' \u00b7 ', name] : [name]));
    });
    const how = el('p', null, `${L.howLead} `);
    L.browsers.forEach((b, i) => how.append(...(i ? [' \u00b7 ', Tools.extLink(b.label, b.url)] : [Tools.extLink(b.label, b.url)])));
    const d = el('details', 'lang-help caption');
    d.append(sum, el('p', null, L.text), quote, langs, how, el('p', null, L.privacy));
    footer.append(d);
  }

  /* ---- Offline copy: a service worker keeps this version on the device. */
  function registerOffline() {
    const notes = [$('offline-note'), $('offline-note-main')];
    const show = () => notes.forEach((n) => { if (n) n.hidden = navigator.onLine; });
    window.addEventListener('online', show);
    window.addEventListener('offline', show);
    show();
    if (!('serviceWorker' in navigator) || !API.version) return;
    navigator.serviceWorker.register(`sw.js?v=${API.version}`).catch((err) => console.log('offline copy unavailable', err));
  }

  // A passing message, then the usual line again.
  const sayInStorageNote = (text) => { $('storage-note').textContent = text; setTimeout(renderStorage, 4000); };
  let lastSaveFailed = false;
  // The plan just deleted, kept until the next change to saved plans, so
  // Undo can bring it back. No timer: an Undo that runs out would fail slow
  // and screen-reader users (WCAG 2.2.1); a confirm box only asked twice.
  /** @type {{ entry: any, index: number, at: number } | null} */
  let undoDelete = null;
  function renderStorage() {
    renderBackupNote();
    const note = $('storage-note');
    if (!note) return;
    const u = SavedPaths.usage();
    if (!u.available) {
      setLine(note, 'Saving is unavailable in this browser.');
      return;
    }
    const saved = `${u.count} ${u.count === 1 ? 'plan' : 'plans'} saved`;
    if (lastSaveFailed) setLine(note, `${saved} · Could not save in this browser`);
    else setLine(note, u.plansLeft > 0
      ? `${saved} · room for about ${roughly(u.plansLeft)} more · this browser only`
      : `${saved} · storage full: delete a plan to save another`);
  }

  // The explorer opened at a path: a saved plan, or a role from the sidebar.
  function startPath(path) {
    if (currentView !== 'home') showView('home');
    pathways?.startWith(path, true);
    setMenu(false);
  }

  // Jump menu (Ctrl+K or the search button): screens, saved plans and catalog
  // courses that match what was typed. Nothing shows until something is
  // typed, and each group stops at three rows, so it never lists the catalog.
  let jump = null;
  const JUMP_GROUPS = ['Screens', 'Saved plans', 'Courses'];
  function jumpMatches(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const roleName = (role) => document.querySelector(`[data-role="${role}"] span`)?.textContent || role;
    const courses = catalogData?.courses || Object.entries(pathwaysData?.courseInfo || {}).map(([code, c]) => ({ code, title: c.title }));
    const items = [
      ...[...document.querySelectorAll('.tool-nav')].map((/** @type {HTMLElement} */ b) => ({ group: 'Screens', label: b.textContent.trim(), meta: '', go: () => showView(b.dataset.view, false, true) })),
      ...SavedPaths.list().map((p) => ({ group: 'Saved plans', label: p.name, meta: roleName(p.role), go: () => startPath(p.path) })),
      ...courses.map((c) => ({ group: 'Courses', label: `${c.code} ${c.title}`, meta: '', go: () => { toolQuery.map = `course=${encodeURIComponent(c.code)}`; showView('map', false, true); } })),
    ];
    const score = (label) => { const l = label.toLowerCase(); return l.startsWith(q) ? 3 : l.includes(` ${q}`) ? 2 : l.includes(q) ? 1 : 0; };
    const kept = new Map(JUMP_GROUPS.map((g) => [g, []]));
    items.map((it) => ({ it, s: score(it.label) })).filter((x) => x.s).sort((a, b) => b.s - a.s)
      .forEach(({ it }) => { const g = kept.get(it.group); if (g.length < 3) g.push(it); });
    return JUMP_GROUPS.flatMap((g) => kept.get(g));
  }
  function buildJump() {
    const dialog = el('dialog', 'jump');
    dialog.setAttribute('aria-label', 'Search ATLAS');
    const input = /** @type {HTMLInputElement} */ (el('input', 'jump-input'));
    Object.assign(input, { type: 'text', autocomplete: 'off', spellcheck: false, placeholder: 'Screens, saved plans, courses' });
    input.setAttribute('aria-label', 'Search ATLAS');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', 'jump-list');
    input.setAttribute('aria-expanded', 'false');
    const field = el('div', 'jump-field');
    field.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    field.append(input);
    const list = el('div', 'jump-list');
    list.id = 'jump-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Matches');
    const status = el('p', 'caption jump-status');
    status.setAttribute('role', 'status');
    dialog.append(field, list, status);
    document.body.append(dialog);
    let results = [];
    let active = 0;
    let said = 0;
    const pick = (i) => {
      active = i;
      list.querySelectorAll('[role="option"]').forEach((o, n) => o.setAttribute('aria-selected', String(n === i)));
      const o = $(`jump-opt-${i}`);
      if (o) { input.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
    };
    const go = (i) => { const r = results[i]; if (!r) return; dialog.close(); r.go(); };
    const render = () => {
      results = jumpMatches(input.value);
      list.textContent = '';
      JUMP_GROUPS.forEach((g) => {
        const rows = results.filter((r) => r.group === g);
        if (!rows.length) return;
        const group = el('div', 'jump-group');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', g);
        group.append(el('p', 'caption jump-group-label', g));
        group.lastElementChild.setAttribute('aria-hidden', 'true');
        rows.forEach((r) => {
          const i = results.indexOf(r);
          const o = el('div', 'jump-opt');
          o.id = `jump-opt-${i}`;
          o.setAttribute('role', 'option');
          o.append(el('span', 'jump-label', r.label));
          if (r.meta) o.append(el('span', 'caption jump-meta', r.meta));
          o.addEventListener('click', () => go(i));
          o.addEventListener('pointermove', () => { if (active !== i) pick(i); });
          group.append(o);
        });
        list.append(group);
      });
      input.setAttribute('aria-expanded', String(results.length > 0));
      // The count is spoken once typing pauses, not on every key (WCAG 4.1.3).
      clearTimeout(said);
      said = setTimeout(() => {
        status.textContent = !input.value.trim() ? '' : results.length ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}` : 'No screen, saved plan or course matches.';
        status.classList.toggle('sr-only', results.length > 0);
      }, 300);
      pick(0);
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (!results.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick((active + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length); }
      if (e.key === 'Enter') { e.preventDefault(); go(active); }
    });
    // A click on the dimmed page outside the box closes it.
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    // Opened from the phone menu, the dialog hands focus back to a button in
    // the now-hidden sidebar: send it to the visible Menu button instead.
    dialog.addEventListener('close', () => {
      const at = document.activeElement;
      if (!smallScreen.matches || sidebar?.classList.contains('open') || (at && at !== document.body && !sidebar?.contains(at))) return;
      const menu = document.querySelector('#top-bar.is-on .menu-btn') || document.querySelector('.view:not([hidden]) .view-head .menu-btn');
      /** @type {HTMLElement | null} */ (menu)?.focus({ preventScroll: true });
    });
    return { dialog, input, render };
  }
  function openJump() {
    if (!jump) jump = buildJump();
    if (jump.dialog.open) return;
    loadToolData();
    setMenu(false);
    jump.input.value = '';
    jump.render();
    jump.dialog.showModal();
    jump.input.focus();
  }

  function renderSaved() {
    renderStorage();
    const entries = SavedPaths.list();
    ['applicant', 'minervan'].forEach((role) => {
      const mine = entries.filter((e) => e.role === role);
      document.querySelector(`[data-saved-count="${role}"]`).textContent = String(mine.length);
      const list = document.querySelector(`[data-saved-list="${role}"]`);
      list.textContent = '';
      const undo = undoDelete && undoDelete.entry.role === role ? undoDelete : null;
      if (!mine.length && !undo) list.append(el('li', 'caption saved-empty', 'None saved yet'));
      mine.forEach((entry) => {
        const li = el('li', 'saved-item');
        const open = el('button', 'saved-open');
        open.type = 'button';
        open.dataset.id = entry.id;
        open.append(el('span', 'saved-name', entry.name), el('span', 'caption', `${{ main: 'Main · ', alt: 'Alternative · ' }[entry.rank] || ''}${shortDate(entry.savedAt)}`));
        open.addEventListener('click', () => startPath(entry.path));
        // Swap the row for a text box: a new name, or the link to copy by hand.
        // The caller sets it up, then focuses and selects it.
        const textBox = (value, label) => {
          const input = el('input', 'field-input saved-input');
          input.type = 'text';
          input.value = value;
          input.setAttribute('aria-label', label);
          li.replaceChildren(input);
          return input;
        };
        const ren = iconButton('saved-delete saved-rename', `Rename saved plan ${entry.name}`, '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>');
        // Enter or leaving the box saves the name, Esc cancels.
        ren.addEventListener('click', () => {
          const input = textBox(entry.name, 'New name for this plan');
          input.maxLength = SavedPaths.MAX_NAME;
          let done = false;
          const finish = (keep) => {
            if (done) return;
            done = true;
            if (keep) SavedPaths.rename(entry.id, input.value);
            renderSaved();
            setSavedOpen(entry.role, true);
            /** @type {HTMLElement | null} */ (document.querySelector(`[data-saved-list="${entry.role}"] [data-id="${entry.id}"]`))?.focus();
          };
          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); finish(true); }
            if (e.key === 'Escape') { e.preventDefault(); finish(false); }
          });
          input.addEventListener('blur', () => finish(true));
          input.focus();
          input.select();
        });
        const del = iconButton('saved-delete', `Delete saved plan ${entry.name}`, '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>');
        del.addEventListener('click', () => {
          undoDelete = { entry, index: mine.indexOf(entry), at: entries.indexOf(entry) };
          SavedPaths.remove(entry.id);
          lastSaveFailed = false;
          renderSaved();
          /** @type {HTMLElement | null} */ (document.querySelector('.saved-undo button'))?.focus();
          sayInStorageNote(`Deleted "${entry.name}"`);
        });
        // The explorer's own #path= link: choices only, never notes, ranks or if-then words.
        const copy = iconButton('saved-delete', `Copy link to ${entry.name}`, '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>');
        copy.addEventListener('click', () => {
          const link = SavedPaths.shareLink(entry, `${location.origin}${location.pathname}`);
          // No clipboard: show the link selected, for the visitor to copy.
          const fallback = () => {
            const input = textBox(link, `Link to ${entry.name}`);
            input.readOnly = true;
            input.addEventListener('blur', () => renderSaved());
            input.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); input.blur(); } });
            input.focus();
            input.select();
            sayInStorageNote('Copy the selected link.');
          };
          if (!navigator.clipboard) { fallback(); return; }
          navigator.clipboard.writeText(link).then(() => sayInStorageNote('Link copied'), fallback);
        });
        li.append(open, copy, ren, del);
        list.append(li);
      });
      // The deleted plan's row, where it was: its name and an Undo button.
      if (undo) {
        const row = el('li', 'saved-item saved-undo');
        const back = el('button', 'btn btn-ghost btn-small', 'Undo');
        back.type = 'button';
        back.setAttribute('aria-label', `Undo deleting ${undo.entry.name}`);
        back.addEventListener('click', () => {
          const { entry } = undo;
          undoDelete = null;
          if (!SavedPaths.restore(entry, undo.at)) lastSaveFailed = true;
          renderSaved();
          /** @type {HTMLElement | null} */ (document.querySelector(`[data-saved-list="${entry.role}"] [data-id="${entry.id}"]`))?.focus();
        });
        row.append(el('span', 'caption saved-undo-text', `Deleted "${undo.entry.name}"`), back);
        list.insertBefore(row, list.children[undo.index] || null);
      }
    });
  }

  async function init() {
    renderSaved();
    document.querySelectorAll('[data-saved-toggle]').forEach((/** @type {HTMLElement} */ toggle) => toggle.addEventListener('click',
      () => setSavedOpen(toggle.dataset.savedToggle, toggle.getAttribute('aria-expanded') !== 'true')));
    // Backups: a file the visitor keeps, so clearing the browser loses nothing.
    $('tour-btn')?.addEventListener('click', () => { setMenu(false); if (typeof Tour !== 'undefined') Tour.start(); });
    $('backup-btn')?.addEventListener('click', () => {
      const file = { atlas: 'saved-plans', version: 4, plans: SavedPaths.list(), reflect: Tools.stored(Tools.REFLECT_KEY), tracker: Tools.stored(Tools.TRACKER_KEY), shortlist: Tools.stored(Tools.SHORTLIST_KEY), extras: Guides.backupData() };
      const blob = new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `atlas-saved-plans-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      markBackedUp();
      renderBackupNote();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('restore-input')?.addEventListener('change', async (e) => {
      const input = /** @type {HTMLInputElement} */ (e.target);
      const file = input.files[0];
      if (!file) return;
      // Only a load into an empty browser leaves nothing that the file does not hold.
      const wasEmpty = atlasSignature()?.empty;
      undoDelete = null;
      let note = null;
      try { note = restoreFromFile(JSON.parse(await file.text())); } catch (err) { note = null; }
      input.value = '';
      if (note && wasEmpty) markBackedUp();
      renderSaved();
      renderTool(currentView);
      sayInStorageNote(note || 'That file is not an ATLAS file.');
    });

    window.addEventListener('atlas:saved', renderSaved);
    window.addEventListener('pathways:save', (/** @type {CustomEvent<{ path: string[], name: string, ok?: boolean }>} */ e) => {
      undoDelete = null;
      e.detail.ok = SavedPaths.save(e.detail.path, e.detail.name);
      lastSaveFailed = !e.detail.ok;
      // Ask the browser not to clear saved plans under storage pressure.
      // A refusal is normal; nothing leaves the device either way.
      if (e.detail.ok) navigator.storage?.persist?.().catch(() => {});
      renderSaved();
      if (e.detail.ok) setSavedOpen(e.detail.path[0], true);
    });
    menuBtns.forEach((b) => b.addEventListener('click', () => { menuOpener = b; setMenu(!sidebar.classList.contains('open')); }));
    $('sidebar-close')?.addEventListener('click', closeMenuToButton);
    $('jump-btn')?.addEventListener('click', openJump);
    $('sidebar-scrim')?.addEventListener('click', closeMenuToButton);
    document.addEventListener('keydown', (e) => {
      // Ctrl+K (Cmd+K on a Mac) opens the jump menu; a modifier key, so typing never triggers it.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openJump(); return; }
      if (e.key === 'Escape' && sidebar?.classList.contains('open') && smallScreen.matches && !document.querySelector('.tour-card')) closeMenuToButton();
    });
    // Widening the window to the permanent sidebar leaves nothing to dim.
    smallScreen.addEventListener('change', () => { if (!smallScreen.matches) setMenu(false); });
    // Phones: a tap outside the open sidebar closes it.
    document.addEventListener('click', (e) => {
      const target = /** @type {Node} */ (e.target);
      // A control the click just replaced (rename) is detached: not "outside".
      if (!target.isConnected) return;
      if (sidebar?.classList.contains('open') && !sidebar.contains(target) && ![...menuBtns].some((b) => b.contains(target))) setMenu(false);
    });
    checkForNewVersion();
    registerOffline();
    // Reduce motion: the device setting always wins; this switch lets anyone
    // who does not know that setting turn motion down here. This browser only.
    const motionInput = /** @type {HTMLInputElement | null} */ ($('motion-switch-input'));
    if (motionInput) {
      const deviceReduces = window.matchMedia('(prefers-reduced-motion: reduce)');
      const syncMotion = () => {
        motionInput.checked = deviceReduces.matches || document.documentElement.classList.contains('reduce-motion');
        motionInput.disabled = deviceReduces.matches;
        motionInput.title = deviceReduces.matches ? 'Your device already asks for reduced motion.' : '';
      };
      motionInput.addEventListener('change', () => {
        document.documentElement.classList.toggle('reduce-motion', motionInput.checked);
        try {
          if (motionInput.checked) localStorage.setItem('atlas_motion', 'reduce'); else localStorage.removeItem('atlas_motion');
        } catch (err) { /* storage blocked: the switch lasts until reload */ }
        hapticSelection();
      });
      deviceReduces.addEventListener('change', syncMotion);
      syncMotion();
    }
    // Appearance: System follows the device; Light or Dark is remembered in this browser only.
    const themeInputs = /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('input[name="appearance"]'));
    if (themeInputs.length) {
      const metas = [.../** @type {NodeListOf<HTMLMetaElement>} */ (document.querySelectorAll('meta[name="theme-color"]'))];
      metas.forEach((m) => { m.dataset.content = m.content; });
      const applyTheme = (value) => {
        const root = document.documentElement;
        if (value === 'light' || value === 'dark') root.setAttribute('data-theme', value); else root.removeAttribute('data-theme');
        // The browser bar follows the page: a forced choice paints both theme-color tags.
        const forced = metas.find((m) => (m.getAttribute('media') || '').includes(value));
        metas.forEach((m) => { m.content = forced ? forced.dataset.content : m.dataset.content; });
      };
      let current = null;
      try { current = localStorage.getItem('app_theme'); } catch (err) { /* storage blocked */ }
      if (current !== 'light' && current !== 'dark') current = 'system';
      themeInputs.forEach((input) => {
        input.checked = input.value === current;
        input.addEventListener('change', () => {
          if (!input.checked) return;
          // A rare change, so the old colors cross-fade into the new ones as one
          // picture; element transitions are held off so nothing lags behind.
          const root = document.documentElement;
          const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-swap')));
          root.classList.add('theme-swap');
          if (document.startViewTransition) document.startViewTransition(() => applyTheme(input.value)).finished.finally(done);
          else { applyTheme(input.value); done(); }
          try {
            if (input.value === 'system') localStorage.removeItem('app_theme'); else localStorage.setItem('app_theme', input.value);
          } catch (err) { /* storage blocked: the choice lasts until reload */ }
          hapticSelection();
        });
      });
      applyTheme(current);
    }
    // Typing in any tool changes what a backup would hold; recheck shortly after.
    let backupTimer = null;
    const recheck = () => { rememberToolQuery(currentView); clearTimeout(backupTimer); backupTimer = setTimeout(renderBackupNote, 800); };
    ['input', 'change', 'click'].forEach((type) => document.addEventListener(type, recheck));
    document.querySelectorAll('.tool-nav').forEach((/** @type {HTMLElement} */ btn) => btn.addEventListener('click', () => {
      showView(btn.dataset.view, false, true, btn.querySelector('span'));
      setMenu(false);
    }));
    // An empty state's "Start a pathway" goes to the explorer's first
    // question. It keeps a pathway in progress (Start over is the reset),
    // and moves focus to the question so keyboard and screen-reader users
    // land on it.
    const startHere = () => {
      const go = () => {
        const first = document.querySelector('#pathways-root .pw-layer');
        if (!first) return;
        first.scrollIntoView({ behavior: 'auto', block: 'start' });
        const h = /** @type {HTMLElement | null} */ (first.querySelector('.pw-prompt'));
        if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      };
      if (currentView !== 'home') showView('home');
      requestAnimationFrame(() => requestAnimationFrame(go));
      setMenu(false);
    };
    window.addEventListener('atlas:start', startHere);
    // Sidebar roles start a fresh path with that answer picked; the active
    // role follows whatever the first answer in the path is.
    roleBtns.forEach((btn) => btn.addEventListener('click', () => startPath([btn.dataset.role])));
    window.addEventListener('pathways:change', (/** @type {CustomEvent<string[]>} */ e) => {
      roleBtns.forEach((btn) => {
        const on = btn.dataset.role === e.detail[0];
        btn.classList.toggle('active', on);
        if (on) btn.setAttribute('aria-current', 'true'); else btn.removeAttribute('aria-current');
      });
    });
    loadPathways();

    // URL routing (deep links / bookmarks): ?view=<tab> opens a screen, and is
    // a real, shareable URL (APP_START_TAB in tools/app_config.py). First
    // render swaps instantly: a view transition here cross-fades the page
    // against itself while a #path= link scrolls to its last layer.
    applyViewSwap(new URLSearchParams(window.location.search).get('view') || 'home', true);
  }

  // Browser back/forward
  window.addEventListener('popstate', (e) => {
    // The first page has no history state; its URL still names the view.
    const view = e.state?.view || new URLSearchParams(window.location.search).get('view') || 'home';
    showView(view, true, true);
  });

  init();
})();
