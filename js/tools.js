/**
 * Tools: the views beside the pathway explorer (prerequisite map, course
 * tracker, compare, minors, reflect, deadlines and scholarships). All data is
 * Minerva's own (js/catalog.js, data/catalog/) and the visitor's saved plans,
 * ticks and marks, which stay in this browser (js/saved.js).
 */
const Tools = (() => {
  'use strict';

  const TRACKER_KEY = 'atlas_tracker';
  let C = null;          // Catalog.create(...) result
  let P = null;          // pathways data
  let catalogPdf = '';
  let lastMet = null;     // tracker requirements met at the last render
  let clearedTicks = null; // the ticks just cleared, until the next change, for Undo
  const openSections = new Set();   // tracker sections the visitor opened or closed
  const closedSections = new Set();

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function nest(tag, cls, ...kids) { const e = el(tag, cls); e.append(...kids); return e; }
  function button(cls, text, onClick) { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
  // readOn dates in the one format the home notice uses: "Dec 10, 2026".
  function readDate(iso) { const [y, m, d] = String(iso).split('-').map(Number); return `${mon(m - 1)} ${d}, ${y}`; }
  function option(value, label, selected) {
    const o = el('option', null, label);
    o.value = value;
    if (selected) o.selected = true;
    return o;
  }
  const labeled = (label, control, cls = 'tool-field') => nest('label', cls, el('span', 'caption-label', label), control);
  // A re-render replaces every control. Put focus back on the one in use
  // (same kind and label); if it is gone, on `prefer`, or the one of its kind
  // now in its place, or the control just before where it was. Otherwise keyboard
  // and screen-reader users are sent to the top of the page after every tick,
  // pick or removal.
  function keepFocus(root, render, prefer = null) {
    const a = document.activeElement;
    if (!(a instanceof HTMLElement) || a === root || !root.contains(a)) { render(); return; }
    const controls = () => /** @type {HTMLElement[]} */ ([...root.querySelectorAll('input, select, textarea, button')]);
    const name = (n) => { const l = n.labels && n.labels[0]; return l ? (l.querySelector('.caption-label') || l).textContent : n.getAttribute('aria-label') || n.textContent; };
    const key = (n) => `${n.tagName}|${n.getAttribute('type') || ''}|${name(n)}`;
    const kind = (n) => `${n.tagName}|${n.getAttribute('type') || ''}|${n.className}`;
    const was = key(a), wasKind = kind(a), all = controls();
    const at = all.filter((n) => kind(n) === wasKind).indexOf(a), pos = all.indexOf(a);
    render();
    const now = controls(), peers = now.filter((n) => kind(n) === wasKind);
    const back = now.find((n) => key(n) === was) || (prefer && prefer()) || peers[Math.min(at, peers.length - 1)] || now[Math.max(0, Math.min(pos, now.length) - 1)];
    /** @type {HTMLElement | null | undefined} */ (back)?.focus({ preventScroll: true });
  }
  function select(label, options, onChange) {
    const s = el('select', 'field-input');
    s.append(...options);
    s.addEventListener('change', () => onChange(s.value));
    return { wrap: labeled(label, s), s };
  }
  // The colleges, leaving out `skip`, after a "None" option unless `none` is false.
  const collegeOptions = (cur, skip = [], none = true) => [...(none ? [option('', 'None', !cur)] : []), ...Object.entries(C.COLLEGES).filter(([k]) => !skip.includes(k)).map(([k, v]) => option(k, v.name, k === cur))];
  // Requirement rows with their marks; `isNew(r)` draws the check of one just met.
  const progressList = (rows, isNew) => nest('ul', 'tracker-status', ...rows.map((r) => nest('li', `body ${r.ok ? 'is-done' : ''}`, mark(r.ok, isNew && isNew(r)), `${r.label}: ${r.done}/${r.need}`)));
  const foldCard = (label, cls = 'section-header') => nest('details', 'card sch-card', el('summary', cls, label));
  const titledCard = (heading, ...parts) => nest('div', 'card', el('h2', 'section-header', heading), ...parts);
  function remover(name, onClick) { const b = button('saved-delete', '×', onClick); b.setAttribute('aria-label', `Remove ${name}`); return b; }
  function textarea(label, value, rows, onInput) {
    const ta = el('textarea', 'field-input');
    ta.rows = rows; ta.value = value || '';
    ta.addEventListener('input', () => onInput(ta.value));
    return labeled(label, ta, 'tool-field reflect-field');
  }
  // US-style dates, one Intl formatter each, built on first use. An invalid date
  // reads "Invalid Date", as toLocaleDateString has it (format would throw).
  const dateFormat = (options) => {
    let f = null;
    return (d) => {
      if (isNaN(d)) return 'Invalid Date';
      f = f || new Intl.DateTimeFormat('en-US', options);
      return f.format(d);
    };
  };
  const dayMonth = dateFormat({ month: 'short', day: 'numeric' });
  const monthYear = dateFormat({ month: 'long', year: 'numeric' });
  const fullDate = dateFormat({ month: 'short', day: 'numeric', year: 'numeric' });
  const shortDate = (at) => fullDate(new Date(at));
  // `parent` with `nodes` appended, `sep` between each two.
  const joinTo = (parent, nodes, sep) => { parent.append(...nodes.flatMap((n, i) => (i ? [sep, n] : [n]))); return parent; };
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
  const startButton = () => nest('div', 'pw-actions', button('btn btn-primary', 'Start a pathway', () => window.dispatchEvent(new CustomEvent('atlas:start'))));
  const title = (code) => (C.course[code] ? `${code} ${C.course[code].title}` : code);
  // Course codes are unique, so a major's core (typed Major Core) and its concentration courses never overlap.
  const relevantCourses = (col) => [...C.core(col), ...C.concentrationCourses(col)];

  function setQuery(params) {
    const q = new URLSearchParams(window.location.search);
    Object.entries(params).forEach(([k, v]) => (v ? q.set(k, v) : q.delete(k)));
    history.replaceState(history.state, '', `?${q.toString()}${window.location.hash}`);
  }

  /* ---------------- Prerequisite map ---------------- */

  function renderMap(root, code) { keepFocus(root, () => drawMap(root, code), () => root.querySelectorAll('select')[1]); }
  function drawMap(root, code) {
    root.textContent = '';
    const start = C.course[code] && C.COLLEGES[C.prefixOf(code)] ? code : 'NS142';
    const col = C.prefixOf(start);
    root.append(nest('div', 'tool-controls', select('College', collegeOptions(col, [], false), (k) => renderMap(root, relevantCourses(k)[0])).wrap,
      select('Course', relevantCourses(col).map((c) => option(c, title(c), c === start)), (c) => renderMap(root, c)).wrap));
    setQuery({ course: start });

    const chip = (c) => button('map-chip', title(c), () => renderMap(root, c));
    // A drawn diagram: needs on the left, the course in the middle, what it
    // opens on the right. Nodes are real buttons; the lines are an SVG
    // overlay measured from where the nodes actually landed.
    const diagram = el('div', 'map-diagram map-animate');
    const lane = (label) => nest('div', 'map-lane', el('p', 'caption-label map-lane-label', label));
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
    const c = C.course[start];
    const centerCard = nest('div', 'card map-center', el('p', 'caption', C.COLLEGES[col].name), el('h2', 'section-header', title(start)),
      el('p', 'body', c.description.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')), extLink(`Full description in the catalog, p. ${c.page}`, `${catalogPdf}#page=${c.page}`, 'caption pw-about-link'));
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
    diagram.append(svg, needs, nest('div', 'map-lane map-lane-center', centerCard), opens);
    root.append(diagram);

    // The diagram's relationships in plain sentences, built from the same
    // data, for screen readers, printing and searching the page.
    const parts = groups.map((g) => g.codes.map(title).join(' or ') + (g.coreq ? ' (can be taken together)' : ''));
    const needText = !parts.length ? 'only the Year 1 Cornerstones'
      : parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
    root.append(nest('div', 'card map-words map-animate-late', el('h2', 'section-header', 'In words'), el('p', 'body', `${title(start)} needs ${needText}.`),
      el('p', 'body', un.length ? `It opens ${un.map(title).join(', ')}.` : 'No other course lists it as a prerequisite.')));

    // Lines draw themselves only on the first layout; a later redraw
    // (window resize) just repositions them.
    const shownAt = performance.now();
    const draw = () => {
      const animate = performance.now() - shownAt < 400;
      const box = diagram.getBoundingClientRect();
      const cr = centerCard.getBoundingClientRect();
      const cy = cr.top + cr.height / 2 - box.top;
      const line = (x1, n, side) => {
        const r = n.getBoundingClientRect(), x2 = r[side] - box.left, y2 = r.top + r.height / 2 - box.top, mx = (x1 + x2) / 2;
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', `M${x1},${cy} C${mx},${cy} ${mx},${y2} ${x2},${y2}`);
        p.setAttribute('pathLength', '1');
        if (animate) p.setAttribute('class', 'map-path-draw');
        return p;
      };
      // Every line starts at the center card, so they all grow outward from it.
      // All are measured before the svg is sized or drawn, so drawing forces no second layout.
      const paths = [...fromNodes.map((n) => line(cr.left - box.left, n, 'right')), ...toNodes.map((n) => line(cr.right - box.left, n, 'left'))];
      svg.setAttribute('width', box.width);
      svg.setAttribute('height', box.height);
      svg.replaceChildren(...paths);
    };
    // The observer's first callback is the first draw.
    if (window.ResizeObserver) new ResizeObserver(draw).observe(diagram);
    else requestAnimationFrame(draw);

    // The whole chain back to Year 1, as nested lists.
    const tree = (code0, seen) => {
      const ul = el('ul', 'map-tree');
      C.prereqs(code0).forEach((g) => {
        const li = nest('li', 'body', g.codes.map(title).join(' or '));
        g.codes.forEach((x) => { if (!seen.has(x)) { const sub = tree(x, new Set([...seen, x])); if (sub.children.length) li.append(sub); } });
        ul.append(li);
      });
      return ul;
    };
    const t = tree(start, new Set([start]));
    root.append(nest('div', 'card map-chain map-animate-late', el('h2', 'section-header', 'Full chain'), t.children.length ? t : el('p', 'caption', 'Nothing before it but the Cornerstones.')));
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
  const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  function loadTracker() {
    const t = Object.assign({ majors: [], minors: [], taken: [] }, stored(TRACKER_KEY));
    t.majors = [...new Set(t.majors)];
    return t;
  }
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
    if (!isObj(file)) return;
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
    writeStored(TRACKER_KEY, t);
  }

  function renderTracker(root) { keepFocus(root, () => drawTracker(root)); }
  function drawTracker(root) {
    const t = loadTracker();
    root.textContent = '';
    const update = (fn) => { clearedTicks = null; fn(t); writeStored(TRACKER_KEY, t); renderTracker(root); };
    const head = nest('div', 'tool-controls', select('Major', collegeOptions(t.majors[0], [t.majors[1]]), (v) => update((x) => { x.majors = [v, x.majors[1]].filter(Boolean); })).wrap);
    if (t.majors.length) head.append(select('Second major (optional)', collegeOptions(t.majors[1], [t.majors[0]]), (v) => update((x) => { x.majors = [x.majors[0], v].filter(Boolean); })).wrap);
    root.append(head);

    const have = new Set(t.taken);
    const list = titledCard('Courses taken');
    const box = (codes, label) => {
      const cb = el('input');
      cb.type = 'checkbox'; cb.id = `tr-${codes[0]}`; cb.checked = codes.every((c) => have.has(c));
      cb.addEventListener('change', () => update((x) => {
        const s = new Set(x.taken);
        codes.forEach((c) => (cb.checked ? s.add(c) : s.delete(c)));
        x.taken = [...s];
      }));
      return nest('label', 'tracker-row', cb, el('span', 'body', label));
    };
    // Remembers what the visitor opened or closed, so ticking a box (which
    // redraws the tracker) does not collapse the section they are in.
    const section = (name, rows, open) => {
      const d = nest('details', 'tracker-section', el('summary', 'body-strong', name), ...rows);
      d.open = openSections.has(name) || (open && !closedSections.has(name));
      d.addEventListener('toggle', () => {
        if (d.open) { openSections.add(name); closedSections.delete(name); } else { openSections.delete(name); closedSections.add(name); }
      });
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
      const rows = C.majorProgress(col, have);
      const key = (r) => `${col}|${r.label}`;
      rows.forEach((r) => { if (r.ok) nowMet.add(key(r)); });
      // Requirements met by this tick (not on the first render) draw their check.
      status.append(titledCard(`${C.COLLEGES[col].name} major`, progressList(rows, (r) => r.ok && lastMet !== null && !lastMet.has(key(r)))));
    });
    lastMet = nowMet;
    // Credits against the tuition cap and degree, with internship hours.
    const cr = C.creditSummary(have, Number(t.elHours) || 0);
    const cl = el('ul', 'tracker-status');
    [[`${cr.attempted} of 120 attempted credits (what tuition covers)`],
      [`${cr.total} of 120 credits toward the degree`, cr.total >= 120],
      [`Internship (EL199): ${cr.el} credits; at most 8 from transfer, prior learning and internships`]]
      .forEach(([text, ok]) => { const li = el('li', `body ${ok ? 'is-done' : ''}`); if (ok !== undefined) li.append(mark(ok)); li.append(text); cl.append(li); });
    const hin = el('input', 'field-input');
    hin.type = 'number'; hin.min = '0'; hin.step = '10'; hin.value = t.elHours || '';
    hin.addEventListener('change', () => update((x) => { x.elHours = Math.max(0, Number(hin.value) || 0); }));
    status.append(titledCard('Credits', cl, labeled('Internship hours logged (240 hours = 4 credits, 120 = 2)', hin)));

    // Years 3 and 4: capstone steps and the major's Senior Tutorials.
    const plan = titledCard('Years 3 and 4', el('p', 'caption-label', 'Capstone'));
    C.CAPSTONE.forEach((c) => plan.append(box([c], `${title(c)} · ${C.course[c].credits} credits`)));
    t.majors.forEach((col) => {
      plan.append(el('p', 'caption-label', col === 'B' ? 'Business Practicum' : `Senior Tutorials listed for ${C.COLLEGES[col].name}`));
      C.majorTutorials(col).forEach((c) => plan.append(box([c], title(c))));
      if (col !== 'B') plan.append(el('p', 'caption', 'Majors also need 8 more credits from Senior Tutorials, extra concentration courses or approved internships.'));
    });
    status.append(plan);

    const open = titledCard('Open to you now');
    const nowOpen = C.openNow(have, t.majors).filter((c) => t.majors.includes(C.prefixOf(c)));
    if (!nowOpen.length) open.append(el('p', 'caption', 'Tick the courses you have taken to see what opens.'));
    nowOpen.slice(0, 12).forEach((c) => open.append(el('p', 'body', title(c))));
    if (nowOpen.length > 12) open.append(el('p', 'caption', `${nowOpen.length - 12} more`));
    open.append(el('p', 'caption', 'Ticks stay in this browser only. The catalog is the authority; check with your advisor.'),
      // Clearing happens at once and leaves Undo in its place, with no timer,
      // instead of a confirm box (DECISIONS.md 070).
      clearedTicks
        ? nest('div', 'tracker-undo', el('span', 'caption', 'All ticks cleared'), button('btn btn-ghost btn-small', 'Undo', () => {
          const back = clearedTicks;
          update((x) => { x.taken = back; });
          /** @type {HTMLElement | null} */ (root.querySelector('.tracker-clear'))?.focus();
        }))
        : button('btn btn-ghost tracker-clear', 'Clear all ticks', () => {
          clearedTicks = t.taken.slice();
          t.taken = [];
          writeStored(TRACKER_KEY, t);
          renderTracker(root);
          /** @type {HTMLElement | null} */ (root.querySelector('.tracker-undo button'))?.focus();
        }));
    status.append(open);
    root.append(nest('div', 'tracker-grid', list, status));

    if (t.majors.length) root.append(whatIfCard(t));
  }

  // What-if: these courses counted toward one other major, beside the first.
  // Shared by the tracker and Minors; nothing is saved.
  function whatIfCard(t) {
    const wi = foldCard('Compare with another major', 'body-strong');
    wi.open = whatIfOpen;
    wi.addEventListener('toggle', () => { whatIfOpen = wi.open; });
    if (t.majors.includes(whatIfCol)) whatIfCol = '';
    const out = el('div');
    const fill = () => {
      out.textContent = '';
      if (whatIfCol) {
        const column = ({ col, rows }) => {
          const name = `${C.COLLEGES[col].name}${col === t.majors[0] ? ' (your major)' : ''}`;
          return nest('div', null, el('h3', 'caption-label', name), progressList(rows));
        };
        out.append(nest('div', 'compare-grid', ...whatIf(t, whatIfCol).map(column)),
          el('p', 'caption', 'The catalog is the authority; check with your advisor.'));
      }
    };
    wi.append(select('Other major', collegeOptions(whatIfCol, t.majors), (v) => { whatIfCol = v; fill(); }).wrap, out);
    fill();
    return wi;
  }

  /* ---------------- Compare plans ---------------- */

  // A plan's picks, one line per choice.
  function planSummary(entry) {
    return nest('ul', 'pw-summary', ...C.walkPath(P, entry.path)
      .filter((l) => l.holder && l.node.kind === 'choice')
      .map((l) => nest('li', 'body', el('span', 'caption', `${l.node.stage}: `), l.holder.label)));
  }

  function renderCompare(root, saved) { keepFocus(root, () => drawCompare(root, saved)); }
  function drawCompare(root, saved) {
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
    const opts = (cur, not) => plans.filter((p) => p.id !== not).map((p) => option(p.id, p.name, p.id === cur.id));
    root.append(nest('div', 'tool-controls',
      select('Plan A', opts(a), (v) => { setQuery({ a: v }); renderCompare(root, saved); }).wrap,
      select('Plan B', opts(b, a.id), (v) => { setQuery({ b: v }); renderCompare(root, saved); }).wrap));
    const ca = C.planCourses(P, a.path), cb = C.planCourses(P, b.path);
    const both = [...ca].filter((c) => cb.has(c)).sort();
    const onlyA = [...ca].filter((c) => !cb.has(c)).sort();
    const onlyB = [...cb].filter((c) => !ca.has(c)).sort();
    const col = (entry, only) => {
      const card = titledCard(entry.name, planSummary(entry));
      const col = C.planCollege(P, entry.path);
      const after = col && P.nodes[`after-${col}`];
      if (after) {
        const facts = (after.options.find((o) => o.id === 'undecided') || after.options[0]).facts;
        const out = nest('div', 'compare-outcomes', el('p', 'caption-label', `After Minerva: ${C.COLLEGES[col].name} (Minerva's figures)`));
        facts.forEach((f) => out.append(el('p', 'body', f)));
        const chosen = after.options.find((o) => entry.path.includes(o.id) && o.id !== 'undecided');
        if (chosen) chosen.facts.filter((f) => /%/.test(f)).forEach((f) => out.append(el('p', 'body', f)));
        out.append(extLink(after.options[0].source.label, after.options[0].source.url, 'caption pw-about-link'));
        card.append(out);
      }
      card.append(el('p', 'caption-label', `Only in this plan (${only.length})`), ...only.map((c) => el('p', 'body', title(c))));
      return card;
    };
    root.append(nest('div', 'compare-grid', col(a, onlyA), col(b, onlyB)),
      titledCard(`In both plans (${both.length})`, ...both.map((c) => el('p', 'body', title(c)))));
  }

  /* ---------------- Minors and double majors ---------------- */

  function renderMinors(root, saved) { keepFocus(root, () => drawMinors(root, saved)); }
  function drawMinors(root, saved) {
    root.textContent = '';
    const plans = saved.list();
    const q = new URLSearchParams(window.location.search);
    const src = q.get('from') || 'tracker';
    const head = nest('div', 'tool-controls', select('Courses from', [option('tracker', 'My course tracker', src === 'tracker'), ...plans.map((p) => option(p.id, `Saved plan: ${p.name}`, p.id === src))],
      (v) => { setQuery({ from: v }); renderMinors(root, saved); }).wrap);
    let have, majors;
    const plan = plans.find((p) => p.id === src);
    if (plan) { have = C.planCourses(P, plan.path); majors = C.planMajors(P, plan.path); }
    else { const t = loadTracker(); have = new Set(t.taken); majors = t.majors; }
    // A degree holds at most two majors: a plan that already has two offers no third.
    // With no major yet, the one picked here is the major, so nothing shows blocked before then.
    const noMajor = !majors.length;
    const picked = majors.length < 2 && !majors.includes(q.get('second')) ? q.get('second') || '' : '';
    const second = noMajor ? '' : picked;
    if (majors.length < 2) head.append(select(noMajor ? 'Major' : 'Try a second major', collegeOptions(picked, majors), (v) => { setQuery({ second: v }); renderMinors(root, saved); }).wrap);
    if (noMajor && picked) majors = [picked];
    root.append(head, el('p', 'caption', `Major${majors.length > 1 ? 's' : ''}: ${majors.map((m) => C.COLLEGES[m].name).join(', ') || 'none yet'} · ${have.size} courses counted. A degree allows up to two majors and two minors.`));

    // A plan that picked "Double major" shows its second major here too.
    [...majors.slice(1), second].filter(Boolean).forEach((col) => root.append(titledCard(`${C.COLLEGES[col].name} as a second major`, progressList(C.majorProgress(col, have)))));
    const list = el('div', 'minor-grid');
    C.minorStatus(have, majors)
      .sort((x, y) => (x.blocked - y.blocked) || (x.flexible - y.flexible) || (x.missing.length - y.missing.length))
      .forEach((m) => {
        const card = nest('div', `card minor-card ${m.blocked ? 'is-blocked' : ''}`, el('p', 'caption', m.college), el('h2', 'body-strong', m.name));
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
  function saveReflect(r) { writeStored(REFLECT_KEY, r); }
  const pkey = (entry) => entry.path.join('.');
  const rated = (r, entry, name) => (r.ratings[pkey(entry)] || {})[name] || 0;

  // `n` plans for the comparison: each wanted id in turn, else the first plan not yet placed.
  function pickPlans(plans, wanted, n) {
    const out = [];
    for (let i = 0; i < n && out.length < plans.length; i++) {
      out.push(plans.find((p) => p.id === wanted[i] && !out.includes(p)) || plans.find((p) => !out.includes(p)));
    }
    return out;
  }

  function renderReflect(root, saved) { keepFocus(root, () => drawReflect(root, saved)); }
  function drawReflect(root, saved) {
    root.textContent = '';
    const plans = saved.list();
    const r = Object.assign({ notes: {}, criteria: [], ratings: {} }, stored(REFLECT_KEY));
    if (!plans.length) {
      root.append(el('p', 'body', 'Save a plan first (the "Save this plan" button at the end of a pathway). Three plans that differ on purpose make the comparison below worth doing.'), startButton());
      return;
    }
    const q = new URLSearchParams(window.location.search);
    const cur = plans.find((p) => p.id === q.get('plan')) || plans[0];
    const commit = () => { saveReflect(r); renderReflect(root, saved); };
    // One main plan and up to two alternatives: Compare and the ratings below start with them.
    const alt = option('alt', 'Alternative', cur.rank === 'alt');
    alt.disabled = plans.filter((p) => p.rank === 'alt' && p !== cur).length >= 2;
    const rank = select('Mark this plan', [option('', 'Not marked', !cur.rank), option('main', 'Main', cur.rank === 'main'), alt],
      (v) => { saved.setRank(cur.id, v); window.dispatchEvent(new CustomEvent('atlas:saved')); renderReflect(root, saved); root.querySelector('[data-rank]')?.focus(); });
    rank.s.dataset.rank = '';
    root.append(nest('div', 'tool-controls', select('Plan', plans.map((p) => option(p.id, p.name, p.id === cur.id)), (v) => { setQuery({ plan: v }); renderReflect(root, saved); }).wrap, rank.wrap));
    const notes = r.notes[pkey(cur)] = r.notes[pkey(cur)] || { courses: {}, questions: '' };
    const why = titledCard('Why this?', el('p', 'caption', 'A sentence per course in your own words. Saved in this browser only.'));
    [...C.planCourses(P, cur.path)].sort().forEach((code) => why.append(textarea(title(code), notes.courses[code], 2, (v) => { notes.courses[code] = v; saveReflect(r); })));
    why.append(textarea('Open questions for an advisor or a Minervan', notes.questions, 3, (v) => { notes.questions = v; saveReflect(r); }));
    root.append(why);

    // If-then step: the visitor's own words and date, kept on the saved plan; never in a shared link.
    const it = cur.ifThen || {};
    const ift = foldCard('If-then step', 'body-strong');
    ift.open = ifThenOpen;
    ift.addEventListener('toggle', () => { ifThenOpen = ift.open; });
    if (P.ifThen) ift.append(el('p', 'body', P.ifThen));
    const row = el('div', 'tool-controls');
    const ev = [];
    const field = (label, type, value) => {
      const i = el('input', 'field-input');
      i.type = type; i.value = value || '';
      if (type === 'text') i.maxLength = saved.MAX_IF;
      row.append(labeled(label, i));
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
    const crit = titledCard('Your criteria', el('p', 'caption', 'Name what matters to you, weight it 1 to 3, then rate up to three plans 1 to 5. The scores are yours, not ATLAS\'s.'));
    const cin = el('input', 'field-input'); cin.placeholder = 'e.g. research experience, time for art, cost of extra courses';
    cin.setAttribute('aria-label', 'New criterion');
    const note = el('p', 'caption');
    note.setAttribute('role', 'status');
    if (r.criteria.length >= 6) note.textContent = 'Six criteria at most.';
    const addCriterion = () => {
      const v = cin.value.trim().slice(0, 60);
      if (!v) return;
      if (r.criteria.length >= 6) { note.textContent = 'Six criteria at most.'; return; }
      if (r.criteria.some((c) => c.name.toLowerCase() === v.toLowerCase())) { note.textContent = 'Already listed.'; return; }
      r.criteria.push({ name: v, weight: 2 }); commit();
    };
    cin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCriterion(); } });
    crit.append(nest('div', 'tool-controls', labeled('New criterion', cin), button('btn btn-ghost', 'Add criterion', addCriterion)), note);
    const slotKeys = ['ra', 'rb', 'rc'];
    const compared = pickPlans(saved.byRank(plans), slotKeys.map((k) => q.get(k)), 3);
    if (plans.length > 3) {
      crit.append(nest('div', 'tool-controls', ...compared.map((p, i) => select(`Plan ${'ABC'[i]}`, plans.filter((x) => x === p || !compared.slice(0, i).includes(x)).map((x) => option(x.id, x.name, x === p)),
        (v) => { setQuery({ [slotKeys[i]]: v }); renderReflect(root, saved); }).wrap)));
    }
    if (r.criteria.length) {
      // A table cell with a select; a rating of 0 reads "-" (not rated).
      const pickCell = (label, ns, value, set) => {
        const s = el('select', 'field-input');
        s.setAttribute('aria-label', label);
        ns.forEach((n) => s.append(option(String(n), n ? String(n) : '-', n === value)));
        s.addEventListener('change', () => { set(Number(s.value)); commit(); });
        return nest('td', null, s);
      };
      const table = nest('table', 'reflect-table', nest('tr', null, el('th', null, 'Criterion'), el('th', null, 'Weight'), ...compared.map((p) => el('th', null, p.name))));
      r.criteria.forEach((cr, i) => {
        const nameCell = nest('td', null, cr.name + ' ', remover(cr.name, () => { r.criteria.splice(i, 1); commit(); }));
        const weight = pickCell(`Weight for ${cr.name}`, [1, 2, 3], cr.weight, (v) => { cr.weight = v; });
        const rate = (p, v) => { (r.ratings[pkey(p)] = r.ratings[pkey(p)] || {})[cr.name] = v; };
        const ratings = compared.map((p) => pickCell(`Rating for ${p.name}, ${cr.name}`, [0, 1, 2, 3, 4, 5], rated(r, p, cr.name), (v) => rate(p, v)));
        table.append(nest('tr', null, nameCell, weight, ...ratings));
      });
      const total = (p) => String(r.criteria.reduce((sum, cr) => sum + cr.weight * rated(r, p, cr.name), 0));
      table.append(nest('tr', null, el('td', 'body-strong', 'Weighted total'), el('td'), ...compared.map((p) => el('td', 'body-strong', total(p)))));
      crit.append(nest('div', 'reflect-table-wrap', table));
    }
    if (plans.length < 3) crit.append(el('p', 'caption', `${plans.length} of 3 plans saved. Try a third that differs on purpose: another college, or the opposite choice at one step.`));
    root.append(crit, nest('div', 'pw-actions', button('btn btn-primary', 'Print for an advisor', () => printAdvisor(cur, notes, r))));
  }

  // A one-page sheet: the plan's picks, courses with your notes, questions,
  // and your criteria. Printed alone; removed again after printing.
  function printAdvisor(entry, notes, r) {
    const sheet = nest('div', 'advisor-sheet', el('h1', 'view-heading', `ATLAS plan: ${entry.name}`), el('p', 'caption', `Saved ${shortDate(entry.savedAt)} · courses and rules from Minerva's Course Catalog 2026.v411`));
    sheet.append(el('h2', 'section-header', 'Picks'), planSummary(entry), el('h2', 'section-header', 'Courses and why'));
    [...C.planCourses(P, entry.path)].sort().forEach((code) => {
      const p = nest('p', 'body', el('span', 'body-strong', title(code)));
      if (notes.courses[code]) p.append(` · ${notes.courses[code]}`);
      sheet.append(p);
    });
    if (notes.questions) sheet.append(el('h2', 'section-header', 'Open questions'), el('p', 'body advisor-questions', notes.questions));
    if (r.criteria.length) {
      sheet.append(el('h2', 'section-header', 'What matters to me'));
      r.criteria.forEach((cr) => sheet.append(el('p', 'body', `${cr.name} (weight ${cr.weight}): rated ${rated(r, entry, cr.name) || '-'} of 5`)));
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
    const fixed = fall >= startYear && fall <= startYear + 3 ? events.map((e) => ({ ...e })) : [];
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
    const next = (s) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return day(d.toISOString().slice(0, 10)); };
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ATLAS//Minerva dates//EN', 'CALSCALE:GREGORIAN'];
    events.forEach((e) => {
      lines.push('BEGIN:VEVENT', `UID:atlas-${e.uid || `${day(e.start)}-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}@atlas`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(e.start)}`,
        `DTEND;VALUE=DATE:${next(e.end || e.start)}`, `SUMMARY:${esc((e.approximate ? 'About: ' : '') + e.title)}`,
        `DESCRIPTION:${esc([e.detail, e.source === 'mine' ? '' : `Source: Minerva ${{ handbook: 'Undergraduate Student Handbook', admissions: 'admissions pages', blog: 'blog' }[e.source] || 'academic calendar'}. Check with Minerva before relying on it.`].filter(Boolean).join(' '))}`, 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n');
  }

  // Minerva lists scholarship deadlines as "Deadline: December 15", without a
  // year. A cycle runs August to July, as ruleDates counts a class's years: a date this cycle that is already
  // behind today shows its next occurrence, next year's. A month without a day counts as that month's last day.
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const mon = (i) => MONTHS[i][0].toUpperCase() + MONTHS[i].slice(1, 3);
  function scholarshipTimeline(items, now) {
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const cycle = defaultStartYear(now);
    const rows = items.map((item, i) => {
      const m = /^Deadline:\s*([A-Za-z]+)(?:\s+(\d{1,2})\b)?/.exec(item.deadlineText || '');
      const month = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
      if (month < 0) return { item, mark: '', at: Infinity, i };
      const on = (y) => (m[2] ? Date.UTC(y, month, Number(m[2])) : Date.UTC(y, month + 1, 0));
      let at = on(cycle + (month < 7 ? 1 : 0));
      const passed = at < todayUtc;
      if (passed) at = on(cycle + 1 + (month < 7 ? 1 : 0));
      const days = Math.round((at - todayUtc) / 86400000);
      return { item, mark: passed ? WORDING.scholarshipNext.replace('<Mon YYYY>', `${mon(month)} ${new Date(at).getUTCFullYear()}`) : !m[2] ? '' : days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`, at, i };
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
  function marks() { const m = stored(SHORTLIST_KEY); return isObj(m) ? m : {}; }
  function setMark(name, state) {
    const m = marks();
    if (MARKS.includes(state)) m[name] = state; else delete m[name];
    return writeStored(SHORTLIST_KEY, m);
  }
  const markedCount = (items) => { const m = marks(); return items.filter((it) => m[it.name]).length; };
  // From a backup file: keep the marks here, add the ones the file has that are not.
  function restoreShortlist(file) {
    if (!isObj(file)) return;
    const mine = marks();
    Object.entries(file).slice(0, 100).forEach(([name, state]) => { if (name.length <= 100 && MARKS.includes(state) && !mine[name]) mine[name] = state; });
    writeStored(SHORTLIST_KEY, mine);
  }

  function extLink(label, url, cls) { const a = el('a', cls, label); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; }
  const shortDay = (iso0) => dayMonth(new Date(`${iso0}T12:00:00`));

  const srcLink = (k, sources) => extLink(SHORT[k] + (sources[k].published ? `, ${readDate(sources[k].published)}` : ''), sources[k].url);
  const sourceLine = (s, readOn) => nest('p', 'caption pw-source', el('span', 'caption-label', 'Source: '), extLink(s.label, s.url), ` · read ${readDate(readOn)}`);
  // Each disagreement: what it is about, then what each source says.
  const conflictList = (conflicts, sides) => nest('ul', 'conflict-list', ...conflicts.map((c) => nest('li', 'body', el('span', 'body-strong', c.what), nest('ul', 'conflict-sides', ...sides(c)))));
  const pending = () => el('p', 'body data-pending', 'The calendar is loading or could not be loaded. Reload to try again.');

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
    (e.others || []).forEach((side) => row.append(joinTo(el('span', 'caption cal-quote', `“${side.quote}” `), side.sources.map((k) => srcLink(k, sources)), ', ')));
    return row;
  }

  // Dated events by month, past ones muted, with a line at today.
  function calList(all, sources) {
    let month = '';
    const today = iso(new Date());
    let todayShown = !all.some((x) => (x.end || x.start) < today);
    const list = el('div', 'card cal-list');
    all.forEach((e) => {
      const m = e.start.slice(0, 7);
      const past = (e.end || e.start) < today;
      if (!past && !todayShown) {
        todayShown = true;
        const t = el('p', 'caption-label cal-today', `Today, ${dayMonth(new Date())}`);
        t.id = 'cal-today';
        list.append(t);
      }
      if (m !== month) { month = m; list.append(el('h2', 'section-header cal-month', monthYear(new Date(`${m}-01T12:00:00`)))); }
      list.append(calRow(e, past, '', sources));
    });
    return list;
  }

  function downloadIcs(events, filename) {
    return nest('div', 'pw-actions', button('btn btn-primary', 'Add to my calendar (.ics)', () => {
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([icsFor(events)], { type: 'text/calendar' }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }));
  }

  function renderCalendar(root, saved) { keepFocus(root, () => drawCalendar(root, saved)); }
  function drawCalendar(root, saved) {
    root.textContent = '';
    if (!CAL) { root.append(pending()); return; }
    const q = new URLSearchParams(window.location.search);
    const role = recentRole(saved), tab = calendarTab(q.get('tab'), role);
    const tabs = el('div', 'pw-tabs cal-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Deadlines for');
    [['applying', 'Applying'], ['minerva', 'At Minerva']].forEach(([id, label]) => {
      const b = button(`pw-tab${id === tab ? ' is-selected' : ''}`, label, () => {
        if (id === tab) return;
        if (typeof Haptics !== 'undefined') Haptics.selection();
        setQuery({ tab: id });
        renderCalendar(root, saved);
        root.querySelector('.cal-tabs [aria-pressed="true"]').focus();
      });
      b.setAttribute('aria-pressed', String(id === tab));
      tabs.append(b);
    });
    root.append(tabs);
    if (tab === 'applying') { renderApplying(root); return; }
    const years = classYears(new Date(), CAL.events);
    const asked = Number(q.get('start'));
    const startYear = years.includes(asked) ? asked : defaultStartYear(new Date(), role === 'applicant');
    const all = classEvents(CAL, startYear);
    root.append(nest('div', 'tool-controls', select(WORDING.classPicker, years.map((y) => option(String(y), String(y), y === startYear)),
      (v) => { setQuery({ start: v }); renderCalendar(root, saved); }).wrap), downloadIcs(all, `atlas-minerva-dates-class-of-${startYear + 4}.ics`),
      el('p', 'caption', 'All-day events from Minerva\'s academic calendar and Undergraduate Student Handbook. Dates marked "about" are approximate in the handbook itself. Minerva\'s own pages win if anything differs.'), calList(all));
    if ((CAL.conflicts || []).length) {
      root.append(titledCard('Where Minerva\'s own sources disagree',
        conflictList(CAL.conflicts, (c) => [el('li', 'body', `Calendar: ${c.calendar}`), el('li', 'body', `Handbook: ${c.handbook}`)])));
    }
    if (STAY && STAY.lines.length) {
      const card = foldCard(`Stay on track (${STAY.lines.length})`);
      card.append(nest('ul', 'sch-list', ...STAY.lines.map((l) => nest('li', 'body', `“${l.quote}”`, nest('span', 'caption sch-meta', extLink(`${l.section}, page ${l.page}`, `${STAY.sources.handbook.url}#page=${l.page}`))))),
        sourceLine(STAY.sources.handbook, STAY.readOn));
      root.append(card);
    }
    root.append(joinTo(el('p', 'caption pw-source'), Object.values(CAL.sources || {}).map((s) => extLink(s.label, s.url)), ' · '));
  }

  // Minerva's scholarship list and the search sites: mostly for students still in school, so on Applying (owner, 2026-12-12).
  function renderScholarships(root) {
    if (SCH && SCH.items.length) {
      const summary = el('summary', 'section-header');
      const card = nest('details', 'card sch-card', summary,
        el('p', 'caption', `${SCH.note} Deadlines are as Minerva lists them, without a year, so they are not in the .ics file. Check each program's page.`));
      const only = el('input'); only.type = 'checkbox';
      // The label is the summary's own "N marked"; ticking it shows only those.
      const onlyLabel = el('span', 'body');
      const onlyRow = nest('label', 'tracker-row sch-only', only, onlyLabel);
      const ul = el('ul', 'sch-list');
      const rows = [];
      const showOnly = () => { const m = marks(); rows.forEach(([li, name]) => { li.hidden = only.checked && !m[name]; }); };
      const sync = () => {
        const n = markedCount(SCH.items);
        summary.textContent = `External scholarships Minerva lists (${SCH.items.length})${n ? ` · ${n} marked` : ''}`;
        onlyLabel.textContent = `${n} marked`;
        onlyRow.hidden = !n;
        if (onlyRow.hidden && only.checked) { only.checked = false; showOnly(); }
      };
      only.addEventListener('change', showOnly);
      const mine = marks();
      scholarshipTimeline(SCH.items, new Date()).forEach(({ item: it, mark }) => {
        const main = nest('div', 'sch-main', it.url ? extLink(it.name, it.url, 'body-strong') : el('span', 'body-strong', it.name));
        const meta = [it.deadlineText, mark, it.eligibility].filter(Boolean).join(' · ');
        if (meta) main.append(el('span', 'caption sch-meta', meta));
        const pick = el('select', 'field-input sch-mark');
        pick.setAttribute('aria-label', `Your mark for ${it.name}`);
        [['', 'Not marked'], ['interested', 'Interested'], ['applied', 'Applied']].forEach(([v, label]) => pick.append(option(v, label, v === (mine[it.name] || ''))));
        pick.addEventListener('change', () => { setMark(it.name, pick.value); sync(); });
        const li = nest('li', 'body sch-item', main, pick);
        ul.append(li);
        rows.push([li, it.name]);
      });
      sync();
      card.append(onlyRow, ul, sourceLine(SCH.source, SCH.readOn));
      root.append(card);
    }
    // Search sites run by others: closed, then closed again per group, so
    // nobody faces thirty links at once (owner rule against overwhelming applicants).
    if (SITES && SITES.groups.length) {
      const total = SITES.groups.reduce((n, g) => n + g.items.length, 0);
      const card = foldCard(`Scholarship search sites beyond Minerva (${total})`);
      card.append(el('p', 'caption', 'Run by other organizations; neither Minerva nor ATLAS checks their listings. Many awards are only for US citizens or one country, so check that an award accepts international students at a university like Minerva. Never pay to apply.'));
      SITES.groups.forEach((g) => {
        const ul = el('ul', 'sch-list');
        g.items.forEach((it) => {
          const li = nest('li', 'body', extLink(it.name, it.url, 'body-strong'));
          if (it.says) li.append(el('span', 'caption sch-meta', `“${it.says}”`));
          ul.append(li);
        });
        card.append(nest('details', 'sch-group', el('summary', 'body-strong', `${g.label} (${g.items.length})`), ul));
      });
      card.append(el('p', 'caption pw-source', `Each line in quotes is the site's own description. Sites opened ${readDate(SITES.readOn)}.`));
      root.append(card);
    }
  }

  function renderApplying(root) {
    if (!ADM) { root.append(pending()); renderScholarships(root); return; }
    const events = admissionEvents(ADM);
    const keys = new Set(events.flatMap((e) => e.keys));
    const listed = events.filter((e) => !e.disputes);
    const today = iso(new Date());
    if (listed.every((e) => (e.end || e.start) < today)) {
      const [before, after] = WORDING.cycleEnded.split(ADMISSIONS_PAGE);
      root.append(nest('p', 'body pw-source', before, extLink(ADMISSIONS_PAGE, ADM.sources.admissions.url), after));
    } else root.append(downloadIcs(events, 'atlas-minerva-admissions-dates.ics'));
    root.append(joinTo(el('p', 'caption pw-source', `“${ADM.roundsNote.quote}” `), ADM.roundsNote.sources.map((k) => extLink(SHORT[k], ADM.sources[k].url)), ', '), calList(listed, ADM.sources));
    const undated = ADM.afterDecision.filter((a) => !a.start);
    if (undated.length) {
      const card = foldCard(`No fixed date (${undated.length})`);
      undated.forEach((a) => card.append(calRow({ title: a.what, keys: a.sources, quote: a.quote, read: ADM.readOn }, false, 'No fixed date', ADM.sources)));
      root.append(card);
    }
    const cf = foldCard(`Where Minerva's own pages disagree (${ADM.conflicts.length})`);
    cf.append(conflictList(ADM.conflicts, (c) => c.sides.map((side) => {
      side.sources.forEach((k) => keys.add(k));
      return joinTo(el('li', 'body', `“${side.quote}” `), side.sources.map((k) => srcLink(k, ADM.sources)), ', ');
    })));
    root.append(cf);
    renderScholarships(root);
    const src = joinTo(el('p', 'caption pw-source'), [...keys].map((k) => extLink(ADM.sources[k].label, ADM.sources[k].url)), ' · ');
    src.append(` · read ${readDate(ADM.readOn)}`);
    root.append(src);
  }

  let SCH = null, SITES = null, ADM = null, STAY = null;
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

  return Object.freeze({ init, renderMap, renderTracker, renderCompare, renderMinors, renderReflect, renderCalendar, setCalendar, setScholarships, setScholarshipSites, setAdmissions, setStayOnTrack, calendarTab, admissionEvents, marks, setMark, markedCount, restoreShortlist, icsFor, ifThenEvent, scholarshipTimeline, defaultStartYear, classYears, classEvents, WORDING, pickPlans, ruleDates, restoreTracker, whatIf, stored, writeStored, readDate, extLink, el, nest, button, labeled, isObj, foldCard, card: titledCard, remover, textarea, keepFocus, shortDate, SHORT, TRACKER_KEY, REFLECT_KEY, SHORTLIST_KEY });
})();

if (typeof module !== 'undefined') module.exports = Tools;
