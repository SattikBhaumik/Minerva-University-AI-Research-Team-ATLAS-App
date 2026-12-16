/**
 * Tools: the views beside the pathway explorer.
 *
 *   Prerequisite map   what a course needs and what it opens
 *   Course tracker     tick courses taken; progress against catalog rules
 *   Compare plans      two saved plans side by side
 *   Minors & majors    which minors or second major a plan or tracker fits
 *
 * All data is Minerva's catalog (js/catalog.js) and the visitor's own
 * saved plans and ticks, which stay in this browser (js/saved.js).
 */
const Tools = (() => {
  'use strict';

  const TRACKER_KEY = 'atlas_tracker';
  let C = null;          // Catalog.create(...) result
  let P = null;          // pathways data
  let catalogPdf = '';
  let lastMet = null;     // tracker requirements met at the last render
  const openSections = new Set();   // tracker sections the visitor opened or closed
  const closedSections = new Set();

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // readOn dates in the one format the home notice uses: "Dec 10, 2026".
  function readDate(iso) { const [y, m, d] = String(iso).split('-').map(Number); return `${MONTHS[m - 1][0].toUpperCase()}${MONTHS[m - 1].slice(1, 3)} ${d}, ${y}`; }
  function option(value, label, selected) {
    const o = el('option', null, label);
    o.value = value;
    if (selected) o.selected = true;
    return o;
  }
  function select(label, options, onChange) {
    const wrap = el('label', 'tool-field');
    wrap.append(el('span', 'caption-label', label));
    const s = el('select', 'field-input');
    options.forEach((o) => s.append(o));
    s.addEventListener('change', () => onChange(s.value));
    wrap.append(s);
    return { wrap, s };
  }
  // Status marks as inline SVG icons (done: check in a circle; to do: circle).
  function mark(ok, isNew) {
    const span = el('span', `tracker-mark ${ok ? 'is-done' : ''}${isNew ? ' is-new' : ''}`);
    span.setAttribute('role', 'img');
    span.setAttribute('aria-label', ok ? 'done' : 'not yet');
    span.innerHTML = ok
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6" pathLength="1"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>';
    return span;
  }
  // An empty state's one next action: go to the explorer's first question.
  function startButton() {
    const b = el('button', 'btn btn-primary', 'Start a pathway');
    b.type = 'button';
    b.addEventListener('click', () => window.dispatchEvent(new CustomEvent('atlas:start')));
    const row = el('div', 'pw-actions'); row.append(b);
    return row;
  }
  const title = (code) => (C.course[code] ? `${code} ${C.course[code].title}` : code);
  const pageUrl = (code) => `${catalogPdf}#page=${C.course[code].page}`;
  const relevantCourses = (col) => [...C.core(col), ...C.concentrationCourses(col).filter((c) => !C.core(col).includes(c))];

  function setQuery(params) {
    const q = new URLSearchParams(window.location.search);
    Object.entries(params).forEach(([k, v]) => (v ? q.set(k, v) : q.delete(k)));
    history.replaceState(history.state, '', `?${q.toString()}${window.location.hash}`);
  }

  /* ---------------- Prerequisite map ---------------- */

  function renderMap(root, code) {
    root.textContent = '';
    const start = C.course[code] && C.COLLEGES[C.prefixOf(code)] ? code : 'NS142';
    const col = C.prefixOf(start);
    const head = el('div', 'tool-controls');
    const colSel = select('College', Object.entries(C.COLLEGES).map(([k, v]) => option(k, v.name, k === col)), (k) => renderMap(root, relevantCourses(k)[0]));
    const courseSel = select('Course', relevantCourses(col).map((c) => option(c, title(c), c === start)), (c) => renderMap(root, c));
    head.append(colSel.wrap, courseSel.wrap);
    root.append(head);
    setQuery({ course: start });

    const chip = (c) => {
      const b = el('button', 'map-chip', title(c));
      b.type = 'button';
      b.addEventListener('click', () => renderMap(root, c));
      return b;
    };
    // A drawn diagram: needs on the left, the course in the middle, what it
    // opens on the right. Nodes are real buttons; the lines are an SVG
    // overlay measured from where the nodes actually landed.
    const diagram = el('div', 'map-diagram map-animate');
    const lane = (label) => { const l = el('div', 'map-lane'); l.append(el('p', 'caption-label map-lane-label', label)); return l; };
    const needs = lane('Needs');
    const groups = C.prereqs(start);
    const fromNodes = [];
    if (!groups.length) needs.append(el('p', 'caption', 'Only the Year 1 Cornerstones.'));
    groups.forEach((g) => {
      const box = el('div', 'map-node-group');
      g.codes.forEach((c, i) => { if (i) box.append(el('span', 'caption map-or', 'or')); box.append(chip(c)); });
      if (g.coreq) box.append(el('span', 'caption', 'can be taken together'));
      needs.append(box);
      fromNodes.push(box);
    });
    const mid = el('div', 'map-lane map-lane-center');
    const centerCard = el('div', 'card map-center');
    const c = C.course[start];
    centerCard.append(el('p', 'caption', C.COLLEGES[col] ? C.COLLEGES[col].name : ''), el('h2', 'section-header', title(start)),
      el('p', 'body', c.description.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')));
    const a = el('a', 'caption pw-about-link', `Full description in the catalog, p. ${c.page}`);
    a.href = pageUrl(start); a.target = '_blank'; a.rel = 'noopener';
    centerCard.append(a);
    mid.append(centerCard);
    const opens = lane('Opens');
    const un = C.unlocks(start).filter((x) => ['Major Core', 'Concentration'].includes(C.course[x].type));
    const toNodes = [];
    if (!un.length) opens.append(el('p', 'caption', 'No other course lists it as a prerequisite.'));
    un.forEach((x) => { const n = chip(x); n.classList.add('map-node'); opens.append(n); toNodes.push(n); });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'map-lines');
    svg.setAttribute('aria-hidden', 'true');
    needs.setAttribute('role', 'group'); needs.setAttribute('aria-label', `What ${start} needs`);
    opens.setAttribute('role', 'group'); opens.setAttribute('aria-label', `What ${start} opens`);
    diagram.append(svg, needs, mid, opens);
    root.append(diagram);

    // The diagram's relationships in plain sentences, built from the same
    // data, for screen readers, printing and searching the page.
    const words = el('div', 'card map-words map-animate-late');
    words.append(el('h2', 'section-header', 'In words'));
    const parts = groups.map((g) => g.codes.map(title).join(' or ') + (g.coreq ? ' (can be taken together)' : ''));
    const needText = !parts.length ? 'only the Year 1 Cornerstones'
      : parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
    words.append(el('p', 'body', `${title(start)} needs ${needText}.`),
      el('p', 'body', un.length ? `It opens ${un.map(title).join(', ')}.` : 'No other course lists it as a prerequisite.'));
    root.append(words);

    // Lines draw themselves only on the first layout; a later redraw
    // (window resize) just repositions them.
    const shownAt = performance.now();
    const draw = () => {
      const animate = performance.now() - shownAt < 400;
      const box = diagram.getBoundingClientRect();
      svg.setAttribute('width', box.width);
      svg.setAttribute('height', box.height);
      svg.textContent = '';
      const cr = centerCard.getBoundingClientRect();
      const line = (x1, y1, x2, y2) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const mx = (x1 + x2) / 2;
        p.setAttribute('d', `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
        p.setAttribute('pathLength', '1');
        if (animate) p.setAttribute('class', 'map-path-draw');
        svg.append(p);
      };
      const cy = cr.top + cr.height / 2 - box.top;
      // Every line starts at the center card, so they all grow outward from it.
      fromNodes.forEach((n) => { const r = n.getBoundingClientRect(); line(cr.left - box.left, cy, r.right - box.left, r.top + r.height / 2 - box.top); });
      toNodes.forEach((n) => { const r = n.getBoundingClientRect(); line(cr.right - box.left, cy, r.left - box.left, r.top + r.height / 2 - box.top); });
    };
    requestAnimationFrame(draw);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(diagram);

    // The whole chain back to Year 1, as nested lists.
    const chain = el('div', 'card map-chain map-animate-late');
    chain.append(el('h2', 'section-header', 'Full chain'));
    const tree = (code0, seen) => {
      const ul = el('ul', 'map-tree');
      C.prereqs(code0).forEach((g) => {
        const li = el('li', 'body');
        li.append(g.codes.map(title).join(' or '));
        g.codes.forEach((x) => { if (!seen.has(x)) { const s = new Set(seen); s.add(x); const sub = tree(x, s); if (sub.children.length) li.append(sub); } });
        ul.append(li);
      });
      return ul;
    };
    const t = tree(start, new Set([start]));
    chain.append(t.children.length ? t : el('p', 'caption', 'Nothing before it but the Cornerstones.'));
    root.append(chain);
  }

  /* ---------------- Course tracker ---------------- */

  // What a blocked or full storage refused, kept for the visit so a redraw does not lose it.
  const unsaved = {};
  function stored(key) {
    try { return JSON.parse(key in unsaved ? unsaved[key] : (localStorage.getItem(key) || 'null')); } catch (e) { return null; }
  }
  function writeStored(key, value) {
    const text = JSON.stringify(value);
    try { localStorage.setItem(key, text); delete unsaved[key]; return true; } catch (e) { unsaved[key] = text; return false; }
  }
  function loadTracker() {
    const t = Object.assign({ majors: [], minors: [], taken: [] }, stored(TRACKER_KEY) || {});
    t.majors = [...new Set(t.majors)];
    return t;
  }
  function saveTracker(t) { return writeStored(TRACKER_KEY, t); }
  const trackerCourses = () => new Set(loadTracker().taken);
  // The first major beside one other, counted from the same ticks; nothing is saved.
  const whatIf = (t, other) => [...new Set([t.majors[0], other].filter(Boolean))].map((col) => ({ col, rows: C.majorProgress(col, new Set(t.taken)) }));
  let whatIfCol = '';
  let whatIfOpen = false;
  let ifThenOpen = false;
  // A day already behind today goes in no calendar. The UID follows the plan's path, which a backup file
  // keeps (its id is new after a load), so new words or a restore update the same event.
  function ifThenEvent(plan, v, today) {
    if (!v.action || !(v.date >= today)) return null;
    return { uid: `if-then-${plan.path.join('.')}`, start: v.date, title: v.obstacle ? `If ${v.obstacle}, then I will ${v.action}` : v.action, detail: `Plan: ${plan.name}`, source: 'mine' };
  }

  // From a backup file: keep what is here, add the ticks the file has that are not.
  function restoreTracker(file) {
    if (!file || typeof file !== 'object' || Array.isArray(file)) return;
    const strings = (a, ok) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && ok(x)) : []);
    const isCourse = (x) => /^[A-Z]{1,3}\d{2,5}[A-Z]?$/.test(x);
    const isCollege = (x) => Object.keys(Catalog.COLLEGES).includes(x);
    const fresh = stored(TRACKER_KEY) === null;
    const t = loadTracker();
    t.taken = [...new Set([...t.taken, ...strings(file.taken, isCourse)])];
    if (fresh) {
      const majors = strings(file.majors, isCollege).slice(0, 2);
      if (majors.length) t.majors = majors;
      t.minors = strings(file.minors, isCollege).slice(0, 2);
    }
    if (!(Number(t.elHours) > 0) && Number(file.elHours) > 0) t.elHours = Number(file.elHours);
    saveTracker(t);
  }

  function renderTracker(root) {
    const t = loadTracker();
    root.textContent = '';
    const head = el('div', 'tool-controls');
    const colOpts = (cur, none) => [...(none ? [option('', 'None', !cur)] : []), ...Object.entries(C.COLLEGES).map(([k, v]) => option(k, v.name, k === cur))];
    const update = (fn) => { fn(t); saveTracker(t); renderTracker(root); };
    head.append(
      select('Major', colOpts(t.majors[0], true).filter((o) => !o.value || o.value !== t.majors[1]), (v) => update((x) => { x.majors = [v, x.majors[1]].filter(Boolean); })).wrap,
    );
    if (t.majors.length) head.append(select('Second major (optional)', colOpts(t.majors[1], true).filter((o) => o.value !== t.majors[0]), (v) => update((x) => { x.majors = [x.majors[0], v].filter(Boolean); })).wrap);
    root.append(head);

    const have = new Set(t.taken);
    const layout = el('div', 'tracker-grid');
    const list = el('div', 'card');
    list.append(el('h2', 'section-header', 'Courses taken'));
    const box = (codes, label) => {
      const id = `tr-${codes[0]}`;
      const row = el('label', 'tracker-row');
      const cb = el('input');
      cb.type = 'checkbox'; cb.id = id; cb.checked = codes.every((c) => have.has(c));
      cb.addEventListener('change', () => update((x) => {
        const s = new Set(x.taken);
        codes.forEach((c) => (cb.checked ? s.add(c) : s.delete(c)));
        x.taken = [...s];
      }));
      row.append(cb, el('span', 'body', label));
      return row;
    };
    // Remembers what the visitor opened or closed, so ticking a box (which
    // redraws the tracker) does not collapse the section they are in.
    const section = (name, rows, open) => {
      const d = el('details', 'tracker-section');
      d.open = openSections.has(name) || (open && !closedSections.has(name));
      d.addEventListener('toggle', () => {
        if (d.open) { openSections.add(name); closedSections.delete(name); } else { openSections.delete(name); closedSections.add(name); }
      });
      d.append(el('summary', 'body-strong', name));
      rows.forEach((r) => d.append(r));
      return d;
    };
    list.append(section('Year 1 Cornerstones', C.CORNERSTONES.map((pair) => box(pair, `${C.course[pair[1]].title} (${pair.join(', ')})`)), t.taken.length === 0));
    Object.keys(C.COLLEGES).forEach((col) => {
      const mine = t.majors.includes(col);
      list.append(section(`${C.COLLEGES[col].name}${mine ? ' (your major)' : ''}`, relevantCourses(col).map((c) => box([c], title(c))), mine));
    });
    const status = el('div', 'tracker-side');
    const nowMet = new Set();
    t.majors.forEach((col) => {
      const card = el('div', 'card');
      card.append(el('h2', 'section-header', `${C.COLLEGES[col].name} major`));
      const ul = el('ul', 'tracker-status');
      C.majorProgress(col, have).forEach((r) => {
        const li = el('li', `body ${r.ok ? 'is-done' : ''}`);
        // Requirements met by this tick (not on the first render) draw their check.
        const key = `${col}|${r.label}`;
        if (r.ok) nowMet.add(key);
        li.append(mark(r.ok, r.ok && lastMet !== null && !lastMet.has(key)), `${r.label}: ${r.done}/${r.need}`);
        ul.append(li);
      });
      card.append(ul);
      status.append(card);
    });
    lastMet = nowMet;
    // Credits against the tuition cap and degree, with internship hours.
    const cr = C.creditSummary(have, Number(t.elHours) || 0);
    const credits = el('div', 'card');
    credits.append(el('h2', 'section-header', 'Credits'));
    const cl = el('ul', 'tracker-status');
    [[`${cr.attempted} of 120 attempted credits (what tuition covers)`],
      [`${cr.total} of 120 credits toward the degree`, cr.total >= 120],
      [`Internship (EL199): ${cr.el} credits; at most 8 from transfer, prior learning and internships`]]
      .forEach(([text, ok]) => { const li = el('li', `body ${ok ? 'is-done' : ''}`); if (ok !== undefined) li.append(mark(ok)); li.append(text); cl.append(li); });
    credits.append(cl);
    const hours = el('label', 'tool-field');
    hours.append(el('span', 'caption-label', 'Internship hours logged (240 hours = 4 credits, 120 = 2)'));
    const hin = el('input', 'field-input');
    hin.type = 'number'; hin.min = '0'; hin.step = '10'; hin.value = t.elHours || '';
    hin.addEventListener('change', () => update((x) => { x.elHours = Math.max(0, Number(hin.value) || 0); }));
    hours.append(hin);
    credits.append(hours);
    status.append(credits);

    // Years 3 and 4: capstone steps and the major's Senior Tutorials.
    const plan = el('div', 'card');
    plan.append(el('h2', 'section-header', 'Years 3 and 4'));
    plan.append(el('p', 'caption-label', 'Capstone'));
    C.CAPSTONE.forEach((c) => plan.append(box([c], `${title(c)} · ${C.course[c].credits} credits`)));
    t.majors.forEach((col) => {
      const tut = C.majorTutorials(col);
      plan.append(el('p', 'caption-label', col === 'B' ? 'Business Practicum' : `Senior Tutorials listed for ${C.COLLEGES[col].name}`));
      tut.forEach((c) => plan.append(box([c], title(c))));
      if (col !== 'B') plan.append(el('p', 'caption', 'Majors also need 8 more credits from Senior Tutorials, extra concentration courses or approved internships.'));
    });
    status.append(plan);

    const open = el('div', 'card');
    open.append(el('h2', 'section-header', 'Open to you now'));
    const nowOpen = C.openNow(have, t.majors).filter((c) => t.majors.includes(C.prefixOf(c)));
    if (!nowOpen.length) open.append(el('p', 'caption', 'Tick the courses you have taken to see what opens.'));
    nowOpen.slice(0, 12).forEach((c) => open.append(el('p', 'body', title(c))));
    if (nowOpen.length > 12) open.append(el('p', 'caption', `${nowOpen.length - 12} more`));
    const reset = el('button', 'btn btn-ghost', 'Clear all ticks');
    reset.type = 'button';
    reset.addEventListener('click', () => { if (window.confirm('Clear every tick?')) update((x) => { x.taken = []; }); });
    open.append(el('p', 'caption', 'Ticks stay in this browser only. The catalog is the authority; check with your advisor.'), reset);
    status.append(open);
    layout.append(list, status);
    root.append(layout);

    if (t.majors.length) root.append(whatIfCard(t));
  }

  // What-if: these courses counted toward one other major, beside the first.
  // Shared by the tracker and Minors; nothing is saved.
  function whatIfCard(t) {
    const wi = el('details', 'card sch-card');
    wi.open = whatIfOpen;
    wi.addEventListener('toggle', () => { whatIfOpen = wi.open; });
    wi.append(el('summary', 'body-strong', 'Compare with another major'));
    const others = Object.entries(C.COLLEGES).filter(([k]) => !t.majors.includes(k));
    if (!others.some(([k]) => k === whatIfCol)) whatIfCol = '';
    const out = el('div');
    const fill = () => {
      out.textContent = '';
      if (!whatIfCol) return;
      const grid = el('div', 'compare-grid');
      whatIf(t, whatIfCol).forEach(({ col, rows }) => {
        const c = el('div');
        c.append(el('h3', 'caption-label', `${C.COLLEGES[col].name}${col === t.majors[0] ? ' (your major)' : ''}`));
        const ul = el('ul', 'tracker-status');
        rows.forEach((r) => { const li = el('li', `body ${r.ok ? 'is-done' : ''}`); li.append(mark(r.ok), `${r.label}: ${r.done}/${r.need}`); ul.append(li); });
        c.append(ul);
        grid.append(c);
      });
      out.append(grid, el('p', 'caption', 'The catalog is the authority; check with your advisor.'));
    };
    wi.append(select('Other major', [option('', 'None', !whatIfCol), ...others.map(([k, v]) => option(k, v.name, k === whatIfCol))], (v) => { whatIfCol = v; fill(); }).wrap, out);
    fill();
    return wi;
  }

  /* ---------------- Compare plans ---------------- */

  function planSummary(entry) {
    return C.walkPath(P, entry.path)
      .filter((l) => l.holder && l.node.kind === 'choice' && l.holder.id !== 'more')
      .map((l) => [l.node.stage, l.holder.label]);
  }

  function renderCompare(root, saved) {
    root.textContent = '';
    const plans = saved.list();
    if (plans.length < 2) {
      root.append(el('p', 'body', 'Save at least two plans (the "Save this plan" button at the end of a pathway) to compare them here.'), startButton());
      return;
    }
    const q = new URLSearchParams(window.location.search);
    const pref = saved.byRank(plans);
    let a = plans.find((p) => p.id === q.get('a')) || pref[0];
    let b = plans.find((p) => p.id === q.get('b') && p.id !== a.id) || pref.find((p) => p.id !== a.id);
    const head = el('div', 'tool-controls');
    const opts = (cur, not) => plans.filter((p) => p.id !== not).map((p) => option(p.id, p.name, p.id === cur.id));
    head.append(
      select('Plan A', opts(a), (v) => { setQuery({ a: v }); renderCompare(root, saved); }).wrap,
      select('Plan B', opts(b, a.id), (v) => { setQuery({ b: v }); renderCompare(root, saved); }).wrap,
    );
    root.append(head);
    const ca = C.planCourses(P, a.path), cb = C.planCourses(P, b.path);
    const both = [...ca].filter((c) => cb.has(c)).sort();
    const onlyA = [...ca].filter((c) => !cb.has(c)).sort();
    const onlyB = [...cb].filter((c) => !ca.has(c)).sort();
    const grid = el('div', 'compare-grid');
    const col = (entry, only) => {
      const card = el('div', 'card');
      card.append(el('h2', 'section-header', entry.name));
      const ul = el('ul', 'pw-summary');
      planSummary(entry).forEach(([stage, label]) => { const li = el('li', 'body'); li.append(el('span', 'caption', `${stage}: `), label); ul.append(li); });
      card.append(ul);
      const col = C.planCollege(P, entry.path);
      const after = col && P.nodes[`after-${col}`];
      if (after) {
        const facts = (after.options.find((o) => o.id === 'undecided') || after.options[0]).facts;
        const out = el('div', 'compare-outcomes');
        out.append(el('p', 'caption-label', `After Minerva: ${C.COLLEGES[col].name} (Minerva's figures)`));
        facts.forEach((f) => out.append(el('p', 'body', f)));
        const chosen = after.options.find((o) => entry.path.includes(o.id) && o.id !== 'undecided');
        if (chosen) chosen.facts.filter((f) => /%/.test(f)).forEach((f) => out.append(el('p', 'body', f)));
        const src = el('a', 'caption pw-about-link', after.options[0].source.label);
        src.href = after.options[0].source.url; src.target = '_blank'; src.rel = 'noopener';
        out.append(src);
        card.append(out);
      }
      card.append(el('p', 'caption-label', `Only in this plan (${only.length})`));
      only.forEach((c) => card.append(el('p', 'body', title(c))));
      return card;
    };
    grid.append(col(a, onlyA), col(b, onlyB));
    root.append(grid);
    const common = el('div', 'card');
    common.append(el('h2', 'section-header', `In both plans (${both.length})`));
    both.forEach((c) => common.append(el('p', 'body', title(c))));
    root.append(common);
  }

  /* ---------------- Minors and double majors ---------------- */

  function renderMinors(root, saved) {
    root.textContent = '';
    const plans = saved.list();
    const q = new URLSearchParams(window.location.search);
    const src = q.get('from') || 'tracker';
    const head = el('div', 'tool-controls');
    head.append(select('Courses from', [option('tracker', 'My course tracker', src === 'tracker'), ...plans.map((p) => option(p.id, `Saved plan: ${p.name}`, p.id === src))],
      (v) => { setQuery({ from: v }); renderMinors(root, saved); }).wrap);
    let have, majors;
    const plan = plans.find((p) => p.id === src);
    if (plan) { have = C.planCourses(P, plan.path); majors = C.planMajors(P, plan.path); }
    else { have = trackerCourses(); majors = loadTracker().majors; }
    // A degree holds at most two majors: a plan that already has two offers no third.
    // With no major yet, the one picked here is the major, so nothing shows blocked before then.
    const noMajor = !majors.length;
    const picked = majors.length < 2 && !majors.includes(q.get('second')) ? q.get('second') || '' : '';
    const second = noMajor ? '' : picked;
    if (majors.length < 2) head.append(select(noMajor ? 'Major' : 'Try a second major', [option('', 'None', !picked), ...Object.entries(C.COLLEGES).filter(([k]) => !majors.includes(k)).map(([k, v]) => option(k, v.name, k === picked))],
      (v) => { setQuery({ second: v }); renderMinors(root, saved); }).wrap);
    if (noMajor && picked) majors = [picked];
    root.append(head);
    root.append(el('p', 'caption', `Major${majors.length > 1 ? 's' : ''}: ${majors.map((m) => C.COLLEGES[m].name).join(', ') || 'none yet'} · ${have.size} courses counted. A degree allows up to two majors and two minors.`));

    // A plan that picked "Double major" shows its second major here too.
    [...majors.slice(1), second].filter(Boolean).forEach((col) => {
      const card = el('div', 'card');
      card.append(el('h2', 'section-header', `${C.COLLEGES[col].name} as a second major`));
      const ul = el('ul', 'tracker-status');
      C.majorProgress(col, have).forEach((r) => { const li = el('li', `body ${r.ok ? 'is-done' : ''}`); li.append(mark(r.ok), `${r.label}: ${r.done}/${r.need}`); ul.append(li); });
      card.append(ul);
      root.append(card);
    });
    const list = el('div', 'minor-grid');
    C.minorStatus(have, majors)
      .sort((x, y) => (x.blocked - y.blocked) || (x.flexible - y.flexible) || (x.missing.length - y.missing.length))
      .forEach((m) => {
        const card = el('div', `card minor-card ${m.blocked ? 'is-blocked' : ''}`);
        card.append(el('p', 'caption', m.college), el('h2', 'body-strong', m.name));
        if (m.blocked) card.append(el('p', 'caption', `Not available: a minor must be in a different college from your major${majors.length > 1 ? 's' : ''}.`));
        else if (m.flexible) card.append(el('p', 'body', `Interdisciplinary; the catalog says it can be met in multiple ways. Listed: ${m.codes.join(', ')}.`));
        else {
          card.append(el('p', 'body', `${m.done.length} of ${m.codes.length} listed courses${m.missing.length ? '' : ' · complete'}`));
          if (m.missing.length) card.append(el('p', 'caption', `Still needed: ${m.missing.join(', ')}`));
        }
        list.append(card);
      });
    root.append(list);
    if (majors.length) root.append(whatIfCard({ majors, taken: [...have] }));
  }

  /* ---------------- Reflect on plans (+ advisor export) ---------------- */

  const REFLECT_KEY = 'atlas_reflect';
  function loadReflect() {
    return Object.assign({ notes: {}, criteria: [], ratings: {} }, stored(REFLECT_KEY) || {});
  }
  function saveReflect(r) { writeStored(REFLECT_KEY, r); }
  const pkey = (entry) => entry.path.join('.');

  // `n` plans for the comparison: each wanted id in turn, else the first plan not yet placed.
  function pickPlans(plans, wanted, n) {
    const out = [];
    for (let i = 0; i < n && out.length < plans.length; i++) {
      out.push(plans.find((p) => p.id === wanted[i] && !out.includes(p)) || plans.find((p) => !out.includes(p)));
    }
    return out;
  }

  function renderReflect(root, saved) {
    root.textContent = '';
    const plans = saved.list();
    const r = loadReflect();
    if (!plans.length) {
      root.append(el('p', 'body', 'Save a plan first (the "Save this plan" button at the end of a pathway). Three plans that differ on purpose make the comparison below worth doing.'), startButton());
      return;
    }
    const q = new URLSearchParams(window.location.search);
    const cur = plans.find((p) => p.id === q.get('plan')) || plans[0];
    const head = el('div', 'tool-controls');
    head.append(select('Plan', plans.map((p) => option(p.id, p.name, p.id === cur.id)), (v) => { setQuery({ plan: v }); renderReflect(root, saved); }).wrap);
    // One main plan and up to two alternatives: Compare and the ratings below start with them.
    const altFull = plans.filter((p) => p.rank === 'alt' && p !== cur).length >= 2;
    const alt = option('alt', 'Alternative', cur.rank === 'alt');
    alt.disabled = altFull;
    const rank = select('Mark this plan', [option('', 'Not marked', !cur.rank), option('main', 'Main', cur.rank === 'main'), alt],
      (v) => { saved.setRank(cur.id, v); window.dispatchEvent(new CustomEvent('atlas:saved')); renderReflect(root, saved); root.querySelector('[data-rank]')?.focus(); });
    rank.s.dataset.rank = '';
    head.append(rank.wrap);
    root.append(head);
    const notes = r.notes[pkey(cur)] = r.notes[pkey(cur)] || { courses: {}, questions: '' };
    const why = el('div', 'card');
    why.append(el('h2', 'section-header', 'Why this?'), el('p', 'caption', 'A sentence per course in your own words. Saved in this browser only.'));
    [...C.planCourses(P, cur.path)].sort().forEach((code) => {
      const f = el('label', 'tool-field reflect-field');
      f.append(el('span', 'caption-label', title(code)));
      const ta = el('textarea', 'field-input');
      ta.rows = 2; ta.value = notes.courses[code] || '';
      ta.addEventListener('input', () => { notes.courses[code] = ta.value; saveReflect(r); });
      f.append(ta);
      why.append(f);
    });
    const qf = el('label', 'tool-field reflect-field');
    qf.append(el('span', 'caption-label', 'Open questions for an advisor or a Minervan'));
    const qa = el('textarea', 'field-input');
    qa.rows = 3; qa.value = notes.questions || '';
    qa.addEventListener('input', () => { notes.questions = qa.value; saveReflect(r); });
    qf.append(qa);
    why.append(qf);
    root.append(why);

    // If-then step: the visitor's own words and date, kept on the saved plan; never in a shared link.
    const it = cur.ifThen || {};
    const ift = el('details', 'card sch-card');
    ift.open = ifThenOpen;
    ift.addEventListener('toggle', () => { ifThenOpen = ift.open; });
    ift.append(el('summary', 'body-strong', 'If-then step'));
    if (P.ifThen) ift.append(el('p', 'body', P.ifThen));
    const row = el('div', 'tool-controls');
    const ev = [];
    const field = (label, type, value) => {
      const f = el('label', 'tool-field');
      const i = el('input', 'field-input');
      i.type = type; i.value = value || '';
      if (type === 'text') i.maxLength = saved.MAX_IF;
      f.append(el('span', 'caption-label', label), i);
      row.append(f);
      return i;
    };
    const ob = field('If', 'text', it.obstacle), ac = field('Then I will', 'text', it.action), by = field('By', 'date', it.date);
    const today = iso(new Date());
    by.min = today;
    by.addEventListener('change', () => { if (by.validity.rangeUnderflow) by.reportValidity(); });
    const acts = downloadIcs(ev, 'atlas-if-then.ics');
    const sync = () => {
      const v = { obstacle: ob.value.trim(), action: ac.value.trim(), date: by.value };
      ev.length = 0;
      const e = ifThenEvent(cur, v, today);
      if (e) ev.push(e);
      acts.style.display = ev.length ? '' : 'none';
      return v;
    };
    [ob, ac, by].forEach((i) => i.addEventListener('input', () => saved.setIfThen(cur.id, sync())));
    sync();
    ift.append(row, acts);
    root.append(ift);

    // Your own criteria, weighted, and each plan rated against them.
    const crit = el('div', 'card');
    crit.append(el('h2', 'section-header', 'Your criteria'), el('p', 'caption', 'Name what matters to you, weight it 1 to 3, then rate up to three plans 1 to 5. The scores are yours, not ATLAS\'s.'));
    const addRow = el('div', 'tool-controls');
    const cinField = el('label', 'tool-field');
    const cin = el('input', 'field-input'); cin.placeholder = 'e.g. research experience, time for art, cost of extra courses';
    cin.setAttribute('aria-label', 'New criterion');
    cinField.append(el('span', 'caption-label', 'New criterion'), cin);
    const add = el('button', 'btn btn-ghost', 'Add criterion'); add.type = 'button';
    const note = el('p', 'caption');
    note.setAttribute('role', 'status');
    if (r.criteria.length >= 6) note.textContent = 'Six criteria at most.';
    const addCriterion = () => {
      const v = cin.value.trim().slice(0, 60);
      if (!v) return;
      if (r.criteria.length >= 6) { note.textContent = 'Six criteria at most.'; return; }
      if (r.criteria.some((c) => c.name.toLowerCase() === v.toLowerCase())) { note.textContent = 'Already listed.'; return; }
      r.criteria.push({ name: v, weight: 2 }); saveReflect(r); renderReflect(root, saved);
    };
    add.addEventListener('click', addCriterion);
    cin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCriterion(); } });
    addRow.append(cinField, add);
    crit.append(addRow, note);
    const slotKeys = ['ra', 'rb', 'rc'];
    const compared = pickPlans(saved.byRank(plans), slotKeys.map((k) => q.get(k)), 3);
    if (plans.length > 3) {
      const slots = el('div', 'tool-controls');
      compared.forEach((p, i) => slots.append(select(`Plan ${'ABC'[i]}`, plans.filter((x) => x === p || !compared.slice(0, i).includes(x)).map((x) => option(x.id, x.name, x === p)),
        (v) => { setQuery({ [slotKeys[i]]: v }); renderReflect(root, saved); }).wrap));
      crit.append(slots);
    }
    if (r.criteria.length) {
      const table = el('table', 'reflect-table');
      const hr = el('tr'); hr.append(el('th', null, 'Criterion'), el('th', null, 'Weight'));
      compared.forEach((p) => hr.append(el('th', null, p.name)));
      table.append(hr);
      r.criteria.forEach((cr, i) => {
        const tr = el('tr');
        const name = el('td'); name.append(cr.name + ' ');
        const del = el('button', 'saved-delete', '×'); del.type = 'button'; del.setAttribute('aria-label', `Remove ${cr.name}`);
        del.addEventListener('click', () => { r.criteria.splice(i, 1); saveReflect(r); renderReflect(root, saved); });
        name.append(del);
        const w = el('td'); const ws = el('select', 'field-input');
        ws.setAttribute('aria-label', `Weight for ${cr.name}`);
        [1, 2, 3].forEach((n) => ws.append(option(String(n), String(n), n === cr.weight)));
        ws.addEventListener('change', () => { cr.weight = Number(ws.value); saveReflect(r); renderReflect(root, saved); });
        w.append(ws);
        tr.append(name, w);
        compared.forEach((p) => {
          const td = el('td'); const rs = el('select', 'field-input');
          rs.setAttribute('aria-label', `Rating for ${p.name}, ${cr.name}`);
          const cur0 = ((r.ratings[pkey(p)] || {})[cr.name]) || 0;
          [0, 1, 2, 3, 4, 5].forEach((n) => rs.append(option(String(n), n ? String(n) : '-', n === cur0)));
          rs.addEventListener('change', () => { (r.ratings[pkey(p)] = r.ratings[pkey(p)] || {})[cr.name] = Number(rs.value); saveReflect(r); renderReflect(root, saved); });
          td.append(rs); tr.append(td);
        });
        table.append(tr);
      });
      const tot = el('tr'); tot.append(el('td', 'body-strong', 'Weighted total'), el('td'));
      compared.forEach((p) => tot.append(el('td', 'body-strong', String(r.criteria.reduce((sum, cr) => sum + cr.weight * (((r.ratings[pkey(p)] || {})[cr.name]) || 0), 0)))));
      table.append(tot);
      const wrap = el('div', 'reflect-table-wrap'); wrap.append(table);
      crit.append(wrap);
    }
    if (plans.length < 3) crit.append(el('p', 'caption', `${plans.length} of 3 plans saved. Try a third that differs on purpose: another college, or the opposite choice at one step.`));
    root.append(crit);

    const actions = el('div', 'pw-actions');
    const pr = el('button', 'btn btn-primary', 'Print for an advisor'); pr.type = 'button';
    pr.addEventListener('click', () => printAdvisor(cur, notes, r));
    actions.append(pr);
    root.append(actions);
  }

  // A one-page sheet: the plan's picks, courses with your notes, questions,
  // and your criteria. Printed alone; removed again after printing.
  function printAdvisor(entry, notes, r) {
    const sheet = el('div', 'advisor-sheet');
    sheet.append(el('h1', 'view-heading', `ATLAS plan: ${entry.name}`), el('p', 'caption', `Saved ${new Date(entry.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · courses and rules from Minerva's Course Catalog 2026.v411`));
    const picks = el('ul', 'pw-summary');
    planSummary(entry).forEach(([stage, label]) => { const li = el('li', 'body'); li.append(el('span', 'caption', `${stage}: `), label); picks.append(li); });
    sheet.append(el('h2', 'section-header', 'Picks'), picks, el('h2', 'section-header', 'Courses and why'));
    [...C.planCourses(P, entry.path)].sort().forEach((code) => {
      const p = el('p', 'body'); p.append(el('span', 'body-strong', title(code)));
      if (notes.courses[code]) p.append(` · ${notes.courses[code]}`);
      sheet.append(p);
    });
    if (notes.questions) sheet.append(el('h2', 'section-header', 'Open questions'), el('p', 'body advisor-questions', notes.questions));
    if (r.criteria.length) {
      sheet.append(el('h2', 'section-header', 'What matters to me'));
      r.criteria.forEach((cr) => sheet.append(el('p', 'body', `${cr.name} (weight ${cr.weight}): rated ${((r.ratings[pkey(entry)] || {})[cr.name]) || '-'} of 5`)));
    }
    document.body.append(sheet);
    document.body.classList.add('printing-advisor');
    const done = () => { document.body.classList.remove('printing-advisor'); sheet.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
    setTimeout(() => { if (document.body.contains(sheet) && !window.matchMedia('print').matches) done(); }, 1500);
  }

  /* ---------------- Deadlines calendar (+ .ics) ---------------- */

  let CAL = null;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // The owner's words (editorial.json "wording", approved 2026-12-12). Written out here because
  // Deadlines can draw before pathways.json arrives; tools.test.js holds the two equal.
  const WORDING = Object.freeze({
    classPicker: 'Class starting in fall',
    cycleEnded: 'Every date in this cycle has passed. Minerva\'s admissions page lists the next cycle.',
    scholarshipNext: 'next: <Mon YYYY>',
  });
  const ADMISSIONS_PAGE = 'Minerva\'s admissions page';

  // Every class still enrolled, and next fall's: the class of fall Y is enrolled until its
  // May term ends in Y+4, the calendar's last Manifest date that year, else May 31.
  function classYears(now, events) {
    const y = now.getFullYear();
    const end = (events || []).filter((e) => e.category === 'manifest' && e.start.startsWith(`${y}-`)).map((e) => e.end || e.start).sort().pop() || `${y}-05-31`;
    const first = iso(now) <= end ? y - 4 : y - 3;
    return Array.from({ length: y + 2 - first }, (_, k) => first + k);
  }
  // The fixed events are one academic year, whose fall is the earliest event's year; they
  // belong to a class only in its Years 1 to 4. Rule dates are the class's own.
  function classEvents(cal, startYear) {
    const events = cal.events || [];
    const fall = Math.min(...events.map((e) => Number(e.start.slice(0, 4))));
    const fixed = fall >= startYear && fall <= startYear + 3 ? events.map((e) => Object.assign({}, e)) : [];
    return [...fixed, ...(cal.rules || []).flatMap((rule) => ruleDates(rule, startYear))].sort((a, b) => a.start.localeCompare(b.start));
  }

  // A rule's dates for a class that started in fall `startYear`: academic
  // year k runs Aug/Sep of startYear+k-1 to the next summer.
  function ruleDates(rule, startYear) {
    return rule.years.map((y) => {
      const year = startYear + y - 1 + (rule.month < 8 ? 1 : 0);
      return { start: `${year}-${pad(rule.month)}-${pad(rule.day)}`, end: null, title: `${rule.title} (Year ${y})`, category: rule.category, approximate: rule.approximate, detail: rule.detail, source: rule.source };
    });
  }

  // RFC 5545 3.1: no line over 75 octets; a fold is CRLF plus a space, and never cuts a character.
  function fold(line) {
    const enc = new TextEncoder();
    const parts = [];
    let cur = '', n = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (n + b > (parts.length ? 74 : 75)) { parts.push(cur); cur = ''; n = 0; }
      cur += ch; n += b;
    }
    parts.push(cur);
    return parts.join('\r\n ');
  }

  function icsFor(events) {
    const esc = (t) => String(t || '').replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
    const day = (s) => s.replace(/-/g, '');
    const next = (s) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ATLAS//Minerva dates//EN', 'CALSCALE:GREGORIAN'];
    events.forEach((e) => {
      lines.push('BEGIN:VEVENT', `UID:atlas-${e.uid || `${day(e.start)}-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}@atlas`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(e.start)}`,
        `DTEND;VALUE=DATE:${e.end ? next(e.end) : next(e.start)}`, `SUMMARY:${esc((e.approximate ? 'About: ' : '') + e.title)}`,
        `DESCRIPTION:${esc([e.detail, e.source === 'mine' ? '' : `Source: Minerva ${{ handbook: 'Undergraduate Student Handbook', admissions: 'admissions pages', blog: 'blog' }[e.source] || 'academic calendar'}. Check with Minerva before relying on it.`].filter(Boolean).join(' '))}`, 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n');
  }

  // Minerva lists scholarship deadlines as "Deadline: December 15", without a
  // year. A cycle runs August to July, as ruleDates counts a class's years: a date this cycle that is already
  // behind today shows its next occurrence, next year's. A month without a day counts as that month's last day.
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  function scholarshipTimeline(items, now) {
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const cycle = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
    const rows = items.map((item, i) => {
      const m = /^Deadline:\s*([A-Za-z]+)(?:\s+(\d{1,2})\b)?/.exec(item.deadlineText || '');
      const month = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
      if (month < 0) return { item, mark: '', at: Infinity, i };
      const on = (y) => (m[2] ? Date.UTC(y, month, Number(m[2])) : Date.UTC(y, month + 1, 0));
      let at = on(cycle + (month < 7 ? 1 : 0));
      const passed = at < todayUtc;
      if (passed) at = on(cycle + 1 + (month < 7 ? 1 : 0));
      const days = Math.round((at - todayUtc) / 86400000);
      const next = `${MONTHS[month][0].toUpperCase()}${MONTHS[month].slice(1, 3)} ${new Date(at).getUTCFullYear()}`;
      return { item, mark: passed ? WORDING.scholarshipNext.replace('<Mon YYYY>', next) : !m[2] ? '' : days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`, at, i };
    });
    return rows.sort((a, b) => (a.at - b.at) || (a.i - b.i)).map(({ item, mark }) => ({ item, mark }));
  }

  // The class's fall start: this academic year's, or the next for an applicant.
  const defaultStartYear = (now, applicant) => (now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1) + (applicant ? 1 : 0);
  // The role of the pathway being explored (the URL fragment), else of the latest saved plan.
  function recentRole(saved) {
    const m = /(?:^#|&)path=([^&.]*)/.exec(window.location.hash);
    if (m && m[1]) return decodeURIComponent(m[1]);
    const latest = saved && saved.list()[0];
    return latest ? latest.role : '';
  }

  const CAL_TABS = ['applying', 'minerva'];
  // ?tab= wins; else an applicant opens Applying and everyone else At Minerva.
  const calendarTab = (asked, role) => (CAL_TABS.includes(asked) ? asked : role === 'applicant' ? 'applying' : 'minerva');

  const SHORT = { admissions: 'Admissions', aid: 'Financial aid', admitWelcome: 'Admit welcome', parents: 'Parents', blog: 'Blog' };
  const ROUND_DATES = [['admissionsDeadline', 'admission deadline', 'deadline'], ['aidDeadline', 'aid deadline', 'deadline'], ['decisionBy', 'decision by', 'other']];
  // Minerva's admissions dates as calendar events. Its pages name exact days
  // without a year, so none is "about"; a relative date ("10 days") has no day to list.
  // A disputed deadline lists the first side's day and carries the others (owner
  // decision D1: January 12 first); each other side keeps its own day in the .ics only.
  function admissionEvents(adm) {
    const out = [];
    const add = (d, title, category, keys, extra) => d.start && out.push(Object.assign({ start: d.start, title, category, source: 'admissions', keys, read: adm.readOn, detail: extra && extra.quote }, extra));
    const others = (r) => adm.conflicts.find((c) => c.id === r.conflict).sides.slice(1);
    adm.rounds.forEach((r) => ROUND_DATES.forEach(([k, label, category]) => add(r[k], `${r.round}: ${label}`, category, r.sources,
      k === 'admissionsDeadline' && r.conflict ? { flag: 'sources differ', others: others(r), detail: others(r).map((side) => `sources differ: “${side.quote}”`).join(' ') } : {})));
    add(adm.cssProfileOpens, 'CSS Profile opens', 'other', adm.cssProfileOpens.sources, { quote: adm.cssProfileOpens.quote });
    adm.afterDecision.forEach((a) => add(a, a.what, 'other', a.sources, { quote: a.quote }));
    adm.conflicts.forEach((c) => c.sides.slice(1).forEach((side) => add(side, `${c.what} (${SHORT[side.sources[0]]})`, 'deadline', side.sources, { quote: side.quote, flag: 'sources differ', disputes: true, source: side.sources[0] === 'blog' ? 'blog' : 'admissions' })));
    return out.sort((a, b) => a.start.localeCompare(b.start));
  }

  const SHORTLIST_KEY = 'atlas_shortlist';
  const MARKS = ['interested', 'applied'];
  function marks() { const m = stored(SHORTLIST_KEY); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; }
  function setMark(name, state) {
    const m = marks();
    if (MARKS.includes(state)) m[name] = state; else delete m[name];
    return writeStored(SHORTLIST_KEY, m);
  }
  const markedCount = (items) => { const m = marks(); return items.filter((it) => m[it.name]).length; };
  // From a backup file: keep the marks here, add the ones the file has that are not.
  function restoreShortlist(file) {
    if (!file || typeof file !== 'object' || Array.isArray(file)) return;
    const mine = marks();
    Object.entries(file).slice(0, 100).forEach(([name, state]) => { if (name.length <= 100 && MARKS.includes(state) && !mine[name]) mine[name] = state; });
    writeStored(SHORTLIST_KEY, mine);
  }

  function extLink(label, url, cls) { const a = el('a', cls || null, label); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; }
  const shortDay = (iso0) => new Date(`${iso0}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const srcLink = (k, sources) => extLink(SHORT[k] + (sources[k].published ? `, ${readDate(sources[k].published)}` : ''), sources[k].url);

  function calRow(e, past, when, sources) {
    const row = el('div', `cal-row cal-${e.category || 'other'}${past ? ' cal-past' : ''}`);
    const w = when || shortDay(e.start) + (e.end ? ` to ${shortDay(e.end)}` : '');
    row.append(el('span', 'caption cal-when', (e.approximate ? 'about ' : '') + w), el('span', 'body', e.title));
    if (e.keys) {
      const links = el('span', 'caption cal-links');
      if (e.flag) links.append(`${e.flag}: `);
      links.append(e.keys.map((k) => SHORT[k]).join(', '));
      if (e.read) links.append(` · read ${readDate(e.read)}`);
      row.append(links);
    } else row.append(el('span', 'caption cal-cat', e.category || ''));
    if (e.quote) row.append(el('span', 'caption cal-quote', `“${e.quote}”`));
    (e.others || []).forEach((side) => {
      const q = el('span', 'caption cal-quote', `“${side.quote}” `);
      side.sources.forEach((k, i) => { if (i) q.append(', '); q.append(srcLink(k, sources)); });
      row.append(q);
    });
    return row;
  }

  // Dated events by month, past ones muted, with a line at today.
  function calList(all, sources) {
    let month = '';
    let todayShown = false;
    const today = iso(new Date());
    const list = el('div', 'card cal-list');
    all.forEach((e) => {
      const m = e.start.slice(0, 7);
      const past = (e.end || e.start) < today;
      if (!past && !todayShown && all.some((x) => (x.end || x.start) < today)) {
        todayShown = true;
        const t = el('p', 'caption-label cal-today', `Today, ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
        t.id = 'cal-today';
        list.append(t);
      }
      if (m !== month) { month = m; list.append(el('h2', 'section-header cal-month', new Date(`${m}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))); }
      list.append(calRow(e, past, '', sources));
    });
    return list;
  }

  function downloadIcs(events, filename) {
    const dl = el('button', 'btn btn-primary', 'Add to my calendar (.ics)'); dl.type = 'button';
    dl.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([icsFor(events)], { type: 'text/calendar' }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    const acts = el('div', 'pw-actions'); acts.append(dl);
    return acts;
  }

  function renderCalendar(root, saved) {
    root.textContent = '';
    if (!CAL) { root.append(el('p', 'body data-pending', 'The calendar is loading or could not be loaded. Reload to try again.')); return; }
    const q = new URLSearchParams(window.location.search);
    const tab = calendarTab(q.get('tab'), recentRole(saved));
    const tabs = el('div', 'pw-tabs cal-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Deadlines for');
    [['applying', 'Applying'], ['minerva', 'At Minerva']].forEach(([id, label]) => {
      const b = el('button', `pw-tab${id === tab ? ' is-selected' : ''}`, label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(id === tab));
      b.addEventListener('click', () => {
        if (id === tab) return;
        if (typeof Haptics !== 'undefined') Haptics.selection();
        setQuery({ tab: id });
        renderCalendar(root, saved);
        root.querySelector('.cal-tabs [aria-pressed="true"]').focus();
      });
      tabs.append(b);
    });
    root.append(tabs);
    if (tab === 'applying') { renderApplying(root); return; }
    const years = classYears(new Date(), CAL.events);
    const asked = Number(q.get('start'));
    const startYear = years.includes(asked) ? asked : defaultStartYear(new Date(), recentRole(saved) === 'applicant');
    const head = el('div', 'tool-controls');
    head.append(select(WORDING.classPicker, years.map((y) => option(String(y), String(y), y === startYear)),
      (v) => { setQuery({ start: v }); renderCalendar(root, saved); }).wrap);
    root.append(head);
    const all = classEvents(CAL, startYear);
    root.append(downloadIcs(all, `atlas-minerva-dates-class-of-${startYear + 4}.ics`), el('p', 'caption', 'All-day events from Minerva\'s academic calendar and Undergraduate Student Handbook. Dates marked "about" are approximate in the handbook itself. Minerva\'s own pages win if anything differs.'));
    root.append(calList(all));
    if ((CAL.conflicts || []).length) {
      const cf = el('div', 'card');
      cf.append(el('h2', 'section-header', 'Where Minerva\'s own sources disagree'));
      const ul = el('ul', 'conflict-list');
      CAL.conflicts.forEach((c) => {
        const li = el('li', 'body');
        li.append(el('span', 'body-strong', c.what));
        const sub = el('ul', 'conflict-sides');
        sub.append(el('li', 'body', `Calendar: ${c.calendar}`), el('li', 'body', `Handbook: ${c.handbook}`));
        li.append(sub);
        ul.append(li);
      });
      cf.append(ul);
      root.append(cf);
    }
    if (STAY && STAY.lines.length) {
      const card = el('details', 'card sch-card');
      card.append(el('summary', 'section-header', `Stay on track (${STAY.lines.length})`));
      const ul = el('ul', 'sch-list');
      STAY.lines.forEach((l) => {
        const li = el('li', 'body', `“${l.quote}”`);
        const meta = el('span', 'caption sch-meta');
        meta.append(extLink(`${l.section}, page ${l.page}`, `${STAY.sources.handbook.url}#page=${l.page}`));
        li.append(meta);
        ul.append(li);
      });
      const srcp = el('p', 'caption pw-source');
      srcp.append(el('span', 'caption-label', 'Source: '), extLink(STAY.sources.handbook.label, STAY.sources.handbook.url), ` · read ${readDate(STAY.readOn)}`);
      card.append(ul, srcp);
      root.append(card);
    }
    const src = el('p', 'caption pw-source');
    Object.values(CAL.sources || {}).forEach((s, i) => { if (i) src.append(' · '); src.append(extLink(s.label, s.url)); });
    root.append(src);
  }

  // Minerva's scholarship list and the search sites: mostly for students still in school, so on Applying (owner, 2026-12-12).
  function renderScholarships(root) {
    if (SCH && SCH.items.length) {
      const card = el('details', 'card sch-card');
      const summary = el('summary', 'section-header');
      const count = () => { const n = markedCount(SCH.items); return `External scholarships Minerva lists (${SCH.items.length})${n ? ` · ${n} marked` : ''}`; };
      summary.textContent = count();
      card.append(summary,
        el('p', 'caption', `${SCH.note} Deadlines are as Minerva lists them, without a year, so they are not in the .ics file. Check each program's page.`));
      const only = el('input'); only.type = 'checkbox';
      const onlyRow = el('label', 'tracker-row sch-only');
      // The label is the summary's own "N marked"; ticking it shows only those.
      const onlyLabel = el('span', 'body');
      onlyRow.append(only, onlyLabel);
      const ul = el('ul', 'sch-list');
      const rows = [];
      const showOnly = () => { const m = marks(); rows.forEach(([li, name]) => { li.hidden = only.checked && !m[name]; }); };
      const sync = () => {
        summary.textContent = count();
        const n = markedCount(SCH.items);
        onlyLabel.textContent = `${n} marked`;
        onlyRow.hidden = !n;
        if (onlyRow.hidden && only.checked) { only.checked = false; showOnly(); }
      };
      only.addEventListener('change', showOnly);
      const mine = marks();
      scholarshipTimeline(SCH.items, new Date()).forEach(({ item: it, mark }) => {
        const li = el('li', 'body sch-item');
        const main = el('div', 'sch-main');
        main.append(it.url ? extLink(it.name, it.url, 'body-strong') : el('span', 'body-strong', it.name));
        const meta = [it.deadlineText, mark, it.eligibility].filter(Boolean).join(' · ');
        if (meta) main.append(el('span', 'caption sch-meta', meta));
        const pick = el('select', 'field-input sch-mark');
        pick.setAttribute('aria-label', `Your mark for ${it.name}`);
        [['', 'Not marked'], ['interested', 'Interested'], ['applied', 'Applied']].forEach(([v, label]) => pick.append(option(v, label, v === (mine[it.name] || ''))));
        pick.addEventListener('change', () => { setMark(it.name, pick.value); sync(); });
        li.append(main, pick);
        ul.append(li);
        rows.push([li, it.name]);
      });
      sync();
      const srcp = el('p', 'caption pw-source');
      srcp.append(el('span', 'caption-label', 'Source: '), extLink(SCH.source.label, SCH.source.url), ` · read ${readDate(SCH.readOn)}`);
      card.append(onlyRow, ul, srcp);
      root.append(card);
    }
    // Search sites run by others: closed, then closed again per group, so
    // nobody faces thirty links at once (owner rule against overwhelming applicants).
    if (SITES && SITES.groups.length) {
      const total = SITES.groups.reduce((n, g) => n + g.items.length, 0);
      const card = el('details', 'card sch-card');
      card.append(el('summary', 'section-header', `Scholarship search sites beyond Minerva (${total})`),
        el('p', 'caption', 'Run by other organizations; neither Minerva nor ATLAS checks their listings. Many awards are only for US citizens or one country, so check that an award accepts international students at a university like Minerva. Never pay to apply.'));
      SITES.groups.forEach((g) => {
        const group = el('details', 'sch-group');
        group.append(el('summary', 'body-strong', `${g.label} (${g.items.length})`));
        const ul = el('ul', 'sch-list');
        g.items.forEach((it) => {
          const li = el('li', 'body');
          const a = el('a', 'body-strong', it.name); a.href = it.url; a.target = '_blank'; a.rel = 'noopener';
          li.append(a);
          if (it.says) li.append(el('span', 'caption sch-meta', `“${it.says}”`));
          ul.append(li);
        });
        group.append(ul);
        card.append(group);
      });
      card.append(el('p', 'caption pw-source', `Each line in quotes is the site's own description. Sites opened ${readDate(SITES.readOn)}.`));
      root.append(card);
    }
  }

  function renderApplying(root) {
    if (!ADM) { root.append(el('p', 'body data-pending', 'The calendar is loading or could not be loaded. Reload to try again.')); renderScholarships(root); return; }
    const events = admissionEvents(ADM);
    const keys = new Set(events.flatMap((e) => e.keys));
    const listed = events.filter((e) => !e.disputes);
    const today = iso(new Date());
    if (listed.every((e) => (e.end || e.start) < today)) {
      const [before, after] = WORDING.cycleEnded.split(ADMISSIONS_PAGE);
      const over = el('p', 'body pw-source', before);
      over.append(extLink(ADMISSIONS_PAGE, ADM.sources.admissions.url), after);
      root.append(over);
    } else root.append(downloadIcs(events, 'atlas-minerva-admissions-dates.ics'));
    const note = el('p', 'caption pw-source', `“${ADM.roundsNote.quote}” `);
    ADM.roundsNote.sources.forEach((k, i) => { if (i) note.append(', '); note.append(extLink(SHORT[k], ADM.sources[k].url)); });
    root.append(note, calList(listed, ADM.sources));
    const undated = ADM.afterDecision.filter((a) => !a.start);
    if (undated.length) {
      const card = el('details', 'card sch-card');
      card.append(el('summary', 'section-header', `No fixed date (${undated.length})`));
      undated.forEach((a) => card.append(calRow({ title: a.what, keys: a.sources, quote: a.quote, read: ADM.readOn }, false, 'No fixed date', ADM.sources)));
      root.append(card);
    }
    const cf = el('details', 'card sch-card');
    cf.append(el('summary', 'section-header', `Where Minerva's own pages disagree (${ADM.conflicts.length})`));
    const ul = el('ul', 'conflict-list');
    ADM.conflicts.forEach((c) => {
      const li = el('li', 'body');
      li.append(el('span', 'body-strong', c.what));
      const sub = el('ul', 'conflict-sides');
      c.sides.forEach((side) => {
        const item = el('li', 'body', `“${side.quote}” `);
        side.sources.forEach((k, i) => {
          keys.add(k);
          if (i) item.append(', ');
          item.append(srcLink(k, ADM.sources));
        });
        sub.append(item);
      });
      li.append(sub);
      ul.append(li);
    });
    cf.append(ul);
    root.append(cf);
    renderScholarships(root);
    const src = el('p', 'caption pw-source');
    [...keys].forEach((k, i) => { if (i) src.append(' · '); src.append(extLink(ADM.sources[k].label, ADM.sources[k].url)); });
    src.append(` · read ${readDate(ADM.readOn)}`);
    root.append(src);
  }

  let SCH = null;
  let SITES = null;
  let ADM = null;
  let STAY = null;
  function setAdmissions(d) { ADM = d; }
  function setStayOnTrack(d) { STAY = d; }
  function setScholarshipSites(d) { SITES = d; }
  function setCalendar(cal) { CAL = cal; }
  function setScholarships(sch) { SCH = sch; }

  function init(catalogRaw, pathways, pdf) {
    C = Catalog.create(catalogRaw);
    P = pathways;
    catalogPdf = pdf;
  }

  return Object.freeze({ init, renderMap, renderTracker, renderCompare, renderMinors, renderReflect, renderCalendar, setCalendar, setScholarships, setScholarshipSites, setAdmissions, setStayOnTrack, calendarTab, admissionEvents, marks, setMark, markedCount, restoreShortlist, icsFor, ifThenEvent, scholarshipTimeline, defaultStartYear, classYears, classEvents, WORDING, pickPlans, ruleDates, restoreTracker, whatIf, stored, writeStored, readDate, extLink, SHORT, TRACKER_KEY, REFLECT_KEY, SHORTLIST_KEY });
})();

if (typeof module !== 'undefined') module.exports = Tools;
