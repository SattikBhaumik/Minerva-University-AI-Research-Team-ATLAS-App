/**
 * Guides: views built on Minerva's own pages plus the visitor's own notes.
 *
 *   Cities           the four-year rotation (data/catalog/rotation.json)
 *                    with a private journal per city
 *   Questions        Minerva's FAQ, verbatim, searchable (faq.json)
 *   Compare schools  a blank grid: the visitor's schools and criteria
 *   Weekly workload  the handbook's hours per course, plus the visitor's own
 *   Four-year cost   Minerva's published cost of attendance (costs.json),
 *                    with the visitor's own aid and assumptions
 *
 * Everything the visitor types stays in this browser (localStorage) and
 * goes into the sidebar backup file. Nothing is sent anywhere.
 */
const Guides = (() => {
  'use strict';

  // The owner's approved entry in data/catalog/editorial.json "wording"; a unit test holds them equal.
  const WORDING = Object.freeze({ otherTravel: 'Other travel each year' });
  const KEYS = { journal: 'atlas_journal', interview: 'atlas_interview', schools: 'atlas_schools', week: 'atlas_week', cost: 'atlas_cost', aidDocs: 'atlas_aid_docs' };
  const DATA = { rotation: null, faq: null, costs: null, admissions: null, glossary: null };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // One copy of each shared helper, in Tools (loaded first): links, "Dec 10, 2026"
  // dates, and storage that keeps a refused write for the visit.
  const link = (text, url) => Tools.extLink(text, url);
  const readDate = (iso) => Tools.readDate(iso);
  const stored = (key) => Tools.stored(KEYS[key]);
  function load(key, fallback) {
    return Object.assign(fallback, stored(key) || {});
  }
  const store = (key, value) => Tools.writeStored(KEYS[key], value);
  function textarea(label, value, rows, onInput) {
    const f = el('label', 'tool-field reflect-field');
    f.append(el('span', 'caption-label', label));
    const ta = el('textarea', 'field-input');
    ta.rows = rows; ta.value = value || '';
    ta.addEventListener('input', () => onInput(ta.value));
    f.append(ta);
    return f;
  }
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  /* ---------------- Cities: rotation timeline + journal ---------------- */

  function renderCities(root) {
    root.textContent = '';
    const R = DATA.rotation;
    if (!R) { root.append(el('p', 'body data-pending', 'The rotation is loading or could not be loaded. Reload to try again.')); return; }
    const journal = load('journal', {});
    const line = el('ol', 'city-line');
    R.current.forEach((c) => {
      const li = el('li', 'card city-stop');
      const named = /^(.*?)\s*\((.+)\)$/.exec(c.city);
      li.append(el('p', 'caption city-year', `Year ${c.year} · ${c.stage}`), el('h2', 'section-header', named ? named[1] : c.city));
      if (named) li.append(el('p', 'caption', named[2].charAt(0).toUpperCase() + named[2].slice(1)));
      li.append(el('p', 'body', c.summary));
      if (c.examples.length) {
        const ul = el('ul', 'pw-facts');
        c.examples.forEach((t) => ul.append(el('li', 'body', t)));
        li.append(ul);
      }
      if (c.partners.length) {
        const p = el('p', 'body');
        p.append(el('span', 'caption-label', 'Partners Minerva names: '), c.partners.join(', '));
        li.append(p);
      }
      const src = el('p', 'caption pw-source');
      src.append(el('span', 'caption-label', 'Source: '), link(c.source.label, c.source.url));
      li.append(src);
      li.append(textarea(`My notes on ${c.city}`, journal[c.city], 3, (v) => { journal[c.city] = v; store('journal', journal); }));
      line.append(li);
    });
    root.append(el('p', 'caption', R.note), line);

    if ((R.conflicts || []).length) {
      const cf = el('div', 'card');
      cf.append(el('h2', 'section-header', 'Where Minerva\'s own pages disagree'));
      const ul = el('ul', 'conflict-list');
      R.conflicts.forEach((c) => { const li = el('li', 'body'); li.append(el('span', 'body-strong', `${c.what}: `), `${c.detail} `); if (c.source) li.append('(', link(c.source.label, c.source.url), ')'); ul.append(li); });
      cf.append(ul);
      root.append(cf);
    }
    if ((R.pastCities || []).length) {
      const pc = el('div', 'card');
      pc.append(el('h2', 'section-header', 'Other cities Minerva has named'));
      const ul = el('ul', 'conflict-list');
      R.pastCities.forEach((c) => {
        const li = el('li', 'body');
        li.append(el('span', 'body-strong', `${c.city}: `), `${c.when} `);
        if (c.source && c.source.url) li.append('(', link(c.source.label || 'source', c.source.url), ')');
        ul.append(li);
      });
      pc.append(ul);
      root.append(pc);
    }
  }

  /* ---------------- Questions: Minerva's FAQ, verbatim ---------------- */

  function renderFaq(root) {
    root.textContent = '';
    const F = DATA.faq;
    if (!F) { root.append(el('p', 'body data-pending', 'The questions are loading or could not be loaded. Reload to try again.')); return; }
    const head = el('div', 'tool-controls');
    const f = el('label', 'tool-field');
    f.append(el('span', 'caption-label', 'Search Minerva\'s answers'));
    const input = el('input', 'field-input');
    input.type = 'search'; input.placeholder = 'e.g. visa, financial aid, internship';
    f.append(input);
    head.append(f);
    const count = el('p', 'caption');
    const body = el('div');
    root.append(head, count, body);
    const src = el('p', 'caption pw-source');
    src.append(el('span', 'caption-label', 'Source: '), link(F.source.label, F.source.url), ` · read ${readDate(F.readOn)}`);
    root.append(src);
    if (DATA.glossary) root.append(termsCard(DATA.glossary));
    if (DATA.admissions) root.append(askCard(DATA.admissions));

    function draw() {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hit = (it) => words.every((w) => `${it.q} ${it.a}`.toLowerCase().includes(w));
      body.textContent = '';
      let shown = 0;
      F.categories.forEach((cat) => {
        const items = cat.items.filter(hit);
        if (!items.length) return;
        shown += items.length;
        const group = el('details', 'card faq-cat');
        if (words.length) group.open = true;
        group.append(el('summary', 'section-header', `${cat.name} (${items.length})`));
        items.forEach((it) => {
          const d = el('details', 'faq-item');
          d.append(el('summary', 'body-strong', it.q), el('p', 'body faq-answer', it.a));
          if ((it.links || []).length) {
            const p = el('p', 'caption');
            it.links.forEach((u, i) => { if (i) p.append(' · '); p.append(link(u.replace(/^https?:\/\/(www\.)?/, ''), u)); });
            d.append(p);
          }
          group.append(d);
        });
        body.append(group);
      });
      count.textContent = words.length ? `${shown} ${shown === 1 ? 'answer' : 'answers'} match.` : '';
      if (words.length && !shown) body.append(el('p', 'body', 'No answer on Minerva\'s FAQ page uses those words. Try one word, or ask Minerva admissions.'));
    }
    input.addEventListener('input', draw);
    draw();
  }

  /* ---------------- Compare schools: a blank grid ---------------- */

  const MAX_SCHOOLS = 5;
  const MAX_CRITERIA = 8;

  function renderSchools(root) {
    root.textContent = '';
    const s = load('schools', { schools: [], criteria: [], cells: {} });
    const save = () => store('schools', s);
    const redraw = () => renderSchools(root);

    const del = (name, onClick) => { const b = el('button', 'saved-delete', '×'); b.type = 'button'; b.setAttribute('aria-label', `Remove ${name}`); b.addEventListener('click', onClick); return b; };
    // What has been added shows at once, under its own box, before the grid
    // exists; otherwise a first school seemed to vanish (owner, 2026-12-10).
    function adder(label, placeholder, list, max, remove) {
      const box = el('div', 'schools-adder');
      const row = el('div', 'tool-controls');
      const field = el('label', 'tool-field');
      field.append(el('span', 'caption-label', label));
      const input = el('input', 'field-input');
      input.placeholder = placeholder;
      input.setAttribute('aria-label', label);
      field.append(input);
      const btn = el('button', 'btn btn-ghost', label); btn.type = 'button';
      const note = el('p', 'caption'); note.setAttribute('role', 'status');
      const add = () => {
        const v = input.value.trim().slice(0, 60);
        if (!v || list.length >= max) return;
        if (list.some((x) => x.name.toLowerCase() === v.toLowerCase())) { note.textContent = 'Already listed.'; return; }
        list.push({ id: uid(), name: v }); save(); redraw(); root.querySelector(`input[aria-label="${label}"]`)?.focus();
      };
      btn.addEventListener('click', add);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
      if (list.length >= max) { input.disabled = true; btn.disabled = true; }
      row.append(field, btn);
      box.append(row, note);
      if (list.length) {
        const chips = el('ul', 'schools-chips');
        list.forEach((it) => { const li = el('li', 'schools-chip body'); li.append(it.name, del(it.name, () => remove(it.id))); chips.append(li); });
        box.append(chips);
      }
      return box;
    }
    const removeSchool = (id) => { s.schools = s.schools.filter((x) => x.id !== id); save(); redraw(); };
    const removeCriterion = (id) => { s.criteria = s.criteria.filter((x) => x.id !== id); save(); redraw(); };
    const card = el('div', 'card');
    card.append(adder('Add a school', 'Every school you are weighing, Minerva included', s.schools, MAX_SCHOOLS, removeSchool),
      adder('Add a criterion', 'What matters to you: cost, class size, a city, a program', s.criteria, MAX_CRITERIA, removeCriterion));
    root.append(card);
    if (!s.schools.length || !s.criteria.length) {
      const need = !s.schools.length && !s.criteria.length ? 'Add at least one school and one criterion to start the grid.'
        : !s.criteria.length ? 'Now add a criterion, such as cost or class size, to start the grid.'
          : 'Now add a school to start the grid.';
      root.append(el('p', 'body', `${need} ATLAS fills in nothing: the facts come from each school's own pages, and the judgment is yours.`));
      return;
    }
    const table = el('table', 'reflect-table schools-table');
    const hr = el('tr'); hr.append(el('th', null, 'Criterion'));
    s.schools.forEach((sc) => {
      const th = el('th'); th.append(`${sc.name} `, del(sc.name, () => removeSchool(sc.id)));
      hr.append(th);
    });
    table.append(hr);
    s.criteria.forEach((cr) => {
      const tr = el('tr');
      const th = el('th'); th.append(`${cr.name} `, del(cr.name, () => removeCriterion(cr.id)));
      tr.append(th);
      s.schools.forEach((sc) => {
        const td = el('td');
        const ta = el('textarea', 'field-input');
        ta.rows = 2; ta.value = s.cells[`${sc.id}|${cr.id}`] || '';
        ta.setAttribute('aria-label', `${cr.name} at ${sc.name}`);
        ta.addEventListener('input', () => { s.cells[`${sc.id}|${cr.id}`] = ta.value; save(); });
        td.append(ta); tr.append(td);
      });
      table.append(tr);
    });
    const wrap = el('div', 'reflect-table-wrap'); wrap.append(table);
    const acts = el('div', 'pw-actions');
    const pr = el('button', 'btn btn-primary', 'Print the grid'); pr.type = 'button';
    pr.addEventListener('click', () => {
      document.body.classList.add('printing-grid');
      const done = () => { document.body.classList.remove('printing-grid'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(() => { if (!window.matchMedia('print').matches) done(); }, 1500);
    });
    acts.append(pr);
    root.append(wrap, acts);
  }

  /* ---------------- Weekly workload ---------------- */

  // Handbook 6.13: a 4-credit course is two 90-minute seminars a week plus a
  // minimum of 8 to 10 hours outside class. EL199 work during a semester is
  // capped at 120 hours, typically no more than 10 a week over 12 weeks.
  const SEMINAR_HOURS = 3;
  const OUTSIDE = [8, 10];
  const EL_MAX_WEEKLY = 10;
  const WEEK_HOURS = 168;

  function weekHours(w) {
    const own = (w.own || []).reduce((sum, o) => sum + (Number(o.hours) || 0), 0);
    const el199 = Math.min(EL_MAX_WEEKLY, Math.max(0, Number(w.el) || 0));
    const n = Math.max(0, Number(w.courses) || 0);
    return { low: n * (SEMINAR_HOURS + OUTSIDE[0]) + el199 + own, high: n * (SEMINAR_HOURS + OUTSIDE[1]) + el199 + own, seminars: n * SEMINAR_HOURS, el199, own };
  }

  function renderWeek(root, handbookUrl) {
    root.textContent = '';
    const w = load('week', { courses: 4, el: 0, own: [] });
    const save = () => store('week', w);
    const redraw = () => renderWeek(root, handbookUrl);
    const controls = el('div', 'card');
    const num = (label, value, max, onChange) => {
      const f = el('label', 'tool-field');
      f.append(el('span', 'caption-label', label));
      const i = el('input', 'field-input');
      i.type = 'number'; i.min = '0'; i.max = String(max); i.step = '1'; i.value = String(value);
      i.addEventListener('input', () => { const v = Math.min(max, Math.max(0, Math.round(Number(i.value)) || 0)); if (i.value !== '' && Number(i.value) !== v) i.value = String(v); onChange(v); save(); draw(); });
      f.append(i);
      return f;
    };
    const row = el('div', 'tool-controls');
    row.append(num('Courses this semester', w.courses, 6, (v) => { w.courses = v; }),
      num(`EL199 hours a week (at most ${EL_MAX_WEEKLY})`, w.el, EL_MAX_WEEKLY, (v) => { w.el = v; }));
    controls.append(row);

    controls.append(el('h2', 'section-header', 'My other commitments'));
    w.own.forEach((o, i) => {
      const r = el('div', 'tool-controls week-own');
      const nameField = el('label', 'tool-field');
      const name = el('input', 'field-input'); name.value = o.name; name.placeholder = 'e.g. sleep, a job, a club'; name.setAttribute('aria-label', 'Commitment');
      nameField.append(el('span', 'caption-label', 'Commitment'), name);
      name.addEventListener('input', () => { o.name = name.value.slice(0, 60); save(); });
      const hrs = el('input', 'field-input week-hours'); hrs.type = 'number'; hrs.min = '0'; hrs.max = '100'; hrs.step = '1'; hrs.value = String(o.hours);
      hrs.setAttribute('aria-label', `Hours a week for ${o.name || 'this commitment'}`);
      hrs.addEventListener('input', () => { o.hours = Math.min(100, Math.max(0, Math.round(Number(hrs.value)) || 0)); if (hrs.value !== '' && Number(hrs.value) !== o.hours) hrs.value = String(o.hours); save(); draw(); });
      const del = el('button', 'saved-delete', '×'); del.type = 'button'; del.setAttribute('aria-label', `Remove ${o.name}`);
      del.addEventListener('click', () => { w.own.splice(i, 1); save(); redraw(); });
      r.append(nameField, hrs, el('span', 'caption', 'h/week'), del);
      controls.append(r);
    });
    if (w.own.length < 8) {
      const add = el('button', 'btn btn-ghost', 'Add a commitment'); add.type = 'button';
      add.addEventListener('click', () => { w.own.push({ name: '', hours: 0 }); save(); redraw(); });
      controls.append(add);
    }
    root.append(controls);

    const out = el('div', 'card');
    root.append(out);
    // Typing updates only this card, so the field being typed in keeps focus.
    function draw() {
      out.textContent = '';
      const h = weekHours(w);
      out.append(el('h2', 'section-header', `At least ${h.low} to ${h.high} hours a week`),
        el('p', 'body', `${w.courses} × (${SEMINAR_HOURS} h of seminars + ${OUTSIDE[0]} to ${OUTSIDE[1]} h outside class) + ${h.el199} h EL199 + ${h.own} h of your own = ${h.low} to ${h.high} h. Left of ${WEEK_HOURS}: ${Math.max(0, WEEK_HOURS - h.high)} to ${Math.max(0, WEEK_HOURS - h.low)} h.`));
      const bar = el('div', 'week-bar');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', `Of ${WEEK_HOURS} hours: ${h.seminars} seminars, ${h.low - h.seminars - h.el199 - h.own} to ${h.high - h.seminars - h.el199 - h.own} coursework, ${h.el199} EL199, ${h.own} your own`);
      [['week-seminar', h.seminars, 'Seminars'], ['week-work', h.low - h.seminars - h.el199 - h.own, 'Coursework (minimum)'], ['week-range', h.high - h.low, 'Up to'], ['week-el', h.el199, 'EL199'], ['week-mine', h.own, 'Yours']].forEach(([cls, v, label]) => {
        if (v <= 0) return;
        const seg = el('span', `week-seg ${cls}`);
        seg.style.width = `${(v / Math.max(WEEK_HOURS, h.high)) * 100}%`;
        seg.title = `${label}: ${v} h`;
        bar.append(seg);
      });
      const legend = el('ul', 'week-legend');
      [['week-seminar', 'Seminars'], ['week-work', 'Coursework, minimum'], ['week-range', 'Coursework, up to'], ['week-el', 'EL199'], ['week-mine', 'Yours']].forEach(([cls, label]) => {
        const li = el('li', 'caption'); li.append(el('span', `week-swatch ${cls}`), label); legend.append(li);
      });
      out.append(bar, legend, el('p', 'caption', 'Not counted: one Location-Based Assignment per course, which the handbook gives no hours for. Some courses meet less and ask for more outside class.'));
      if (h.high > WEEK_HOURS) out.append(el('p', 'body week-over', `That is more than the ${WEEK_HOURS} hours in a week.`));
      const src = el('p', 'caption pw-source');
      src.append(el('span', 'caption-label', 'Source: '), link('Undergraduate Student Handbook 2026-27, 6.13 Course Credit and the EL199 rules', handbookUrl));
      out.append(src);
    }
    draw();
  }

  /* ---------------- Four-year cost ---------------- */

  // Year k (1 to 4): the fees paid to Minerva (F) grow by the visitor's
  // yearly increase r; living costs (L, not paid to Minerva) stay as
  // published; plus the extras Minerva lists with a figure (E_k), plus the
  // visitor's own costs (U), minus the visitor's own yearly aid (A).
  //   net_k = F(1 + r)^(k-1) + L + E_k + U - A, never below 0
  // Minerva's older cost page puts the increase at about 5-6% a year.
  function setupCost(costs) {
    const m = costs.perYear.map((i) => /includes \$([\d,]+) set up costs/.exec(i.note || '')).find(Boolean);
    return m ? Number(m[1].replace(/,/g, '')) : 0;
  }
  function costYears(costs, c) {
    const r = Math.max(0, Number(c.increase) || 0) / 100;
    const yours = Math.max(0, Number(c.travel) || 0) + Math.max(0, Number(c.other) || 0);
    const aid = Math.max(0, Number(c.aid) || 0);
    const living = costs.perYear.filter((i) => /Living/.test(i.label)).reduce((t, i) => t + i.amount, 0);
    const setup = setupCost(costs);
    return [1, 2, 3, 4].map((k) => {
      const trip = (c.trips || {})[k] || {};
      const own = yours + Math.max(0, Number(trip.visa) || 0) + Math.max(0, Number(trip.flight) || 0);
      const minerva = Math.round((costs.total - living) * (1 + r) ** (k - 1)) + living - (k > 1 ? setup : 0);
      const items = costs.counted.filter((i) => i.years.includes(k));
      const low = items.reduce((t, i) => t + i.low, 0);
      const high = items.reduce((t, i) => t + i.high, 0);
      return { year: k, minerva, extrasLow: low, extrasHigh: high, own, aid,
        netLow: Math.max(0, minerva + low + own - aid), netHigh: Math.max(0, minerva + high + own - aid) };
    });
  }

  // A rate and a code the visitor typed; both, or no conversion.
  function currency(c) {
    const rate = Number(c.rate);
    const code = String(c.code || '').toUpperCase();
    return rate > 0 && /^[A-Z]{3}$/.test(code) ? { rate, code } : null;
  }
  const convert = (usd, cur) => Math.round(usd * cur.rate);

  function aidTicks() { const t = stored('aidDocs'); return t && typeof t === 'object' && !Array.isArray(t) ? t : {}; }
  function setAidTick(id, on) {
    const t = Object.assign({}, aidTicks());
    if (on) t[id] = true; else delete t[id];
    store('aidDocs', t);
  }

  // "Financial aid, Blog Dec 2, 2026" links for the sources an item names.
  function sourceLinks(keys, sources) {
    const p = el('span', 'caption sch-meta');
    keys.forEach((k, i) => { if (i) p.append(', '); p.append(link((Tools.SHORT[k] || sources[k].label) + (sources[k].published ? `, ${readDate(sources[k].published)}` : ''), sources[k].url)); });
    return p;
  }
  const readLine = (A) => el('p', 'caption pw-source', `Read ${readDate(A.readOn)}`);

  function aidCard(A) {
    const card = el('details', 'card sch-card');
    card.append(el('summary', 'section-header', 'Before you apply: aid documents'));
    const ticks = aidTicks();
    const ul = el('ul', 'sch-list');
    A.aidDocuments.forEach((f) => {
      const li = el('li', 'body');
      const row = el('label', 'tracker-row');
      const cb = el('input');
      cb.type = 'checkbox'; cb.checked = !!ticks[f.id];
      cb.addEventListener('change', () => setAidTick(f.id, cb.checked));
      row.append(cb, el('span', 'body', `“${f.quote}”`));
      li.append(row, sourceLinks(f.sources, A.sources));
      ul.append(li);
    });
    const facts = el('ul', 'sch-list');
    A.aidFacts.forEach((f) => {
      const li = el('li', 'body', `“${f.quote}”`);
      li.append(sourceLinks(f.sources, A.sources));
      facts.append(li);
    });
    card.append(ul, facts);
    const tips = el('ul', 'sch-list');
    A.applicationTips.forEach((t) => {
      const li = el('li', 'body', `“${t.quote}”`);
      li.append(el('span', 'caption sch-meta', t.tip), sourceLinks(t.sources, A.sources));
      tips.append(li);
    });
    card.append(tips, readLine(A));
    return card;
  }

  function conflictsCard(A) {
    const card = el('details', 'card sch-card');
    card.append(el('summary', 'section-header', 'Where Minerva\'s pages differ on cost'));
    const ul = el('ul', 'conflict-list');
    A.costConflicts.forEach((c) => {
      const li = el('li', 'body');
      li.append(el('span', 'body-strong', c.what));
      const sub = el('ul', 'conflict-sides');
      c.sides.forEach((side) => {
        const s = el('li', 'body', `“${side.quote}”${side.total ? ` ${side.total}` : ''}`);
        s.append(sourceLinks(side.sources, A.sources));
        sub.append(s);
      });
      li.append(sub);
      ul.append(li);
    });
    card.append(ul, readLine(A));
    return card;
  }

  // A term Minerva defines gets Minerva's words; any other term gets the official link only.
  function termsCard(G) {
    const card = el('details', 'card sch-card');
    card.append(el('summary', 'section-header', 'Terms'));
    const ul = el('ul', 'sch-list');
    G.terms.forEach((t) => {
      const li = el('li', 'body');
      li.append(el('span', 'body-strong', t.term));
      if (t.quote) li.append(' ', `“${t.quote}”`);
      li.append(sourceLinks(t.sources, G.sources));
      ul.append(li);
    });
    card.append(ul, readLine(G));
    return card;
  }

  function askCard(A) {
    const card = el('details', 'card sch-card');
    card.append(el('summary', 'section-header', 'Where to ask'));
    const ul = el('ul', 'sch-list');
    A.contacts.forEach((c) => {
      const li = el('li', 'body');
      li.append(link(c.email, `mailto:${c.email}`), ` “${c.quote}”`, sourceLinks(c.sources, A.sources));
      ul.append(li);
    });
    card.append(ul, readLine(A));
    return card;
  }

  function renderCost(root) {
    root.textContent = '';
    const K = DATA.costs;
    if (!K) { root.append(el('p', 'body data-pending', 'Minerva\'s cost figures are loading or could not be loaded. Reload to try again.')); return; }
    const c = load('cost', { aid: 0, increase: 0, travel: 0, other: 0 });
    const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
    const range = (a, b) => (a === b ? money(a) : `${money(a)} to ${money(b)}`);

    const warn = el('p', 'body cost-warning', K.aidDeadline);
    warn.setAttribute('role', 'note');
    root.append(warn);

    const pub = el('div', 'card');
    pub.append(el('h2', 'section-header', `Minerva's estimate for ${K.academicYear}: ${money(K.total)} a year`));
    const ul = el('ul', 'pw-facts');
    K.perYear.forEach((i) => ul.append(el('li', 'body', `${i.label}: ${money(i.amount)}${i.note ? ` (${i.note})` : ''}`)));
    pub.append(ul);
    root.append(pub);

    const form = el('div', 'card');
    form.append(el('h2', 'section-header', 'Your numbers'), el('p', 'caption', 'Saved in this browser only. Use your own aid letter; ATLAS knows nothing about your aid.'));
    const row = el('div', 'tool-controls cost-inputs');
    const num = (label, key, max, step, holder = c) => {
      const f = el('label', 'tool-field');
      f.append(el('span', 'caption-label', label));
      const i = el('input', 'field-input');
      i.type = 'number'; i.min = '0'; i.max = String(max); i.step = String(step); i.value = String(holder[key] || 0);
      i.addEventListener('input', () => { holder[key] = Math.min(max, Math.max(0, Number(i.value) || 0)); if (i.value !== '' && Number(i.value) !== holder[key]) i.value = String(holder[key]); store('cost', c); draw(); });
      f.append(i);
      return f;
    };
    const fold = (title, ...fields) => {
      const d = el('details', 'cost-fold');
      const r = el('div', 'tool-controls cost-inputs');
      r.append(...fields);
      d.append(el('summary', 'body-strong', title), r);
      return d;
    };
    const cities = DATA.rotation ? DATA.rotation.current : [];
    row.append(num('Aid you expect each year ($)', 'aid', 200000, 100), num('Yearly increase you assume (%)', 'increase', 20, 0.5),
      num(cities.length ? WORDING.otherTravel : 'Your flights and visas each year ($)', 'travel', 50000, 50), num('Anything else each year ($)', 'other', 50000, 50));
    form.append(row);
    const rateField = el('label', 'tool-field');
    rateField.append(el('span', 'caption-label', 'Rate: units per 1 USD'));
    const rate = el('input', 'field-input');
    rate.type = 'number'; rate.min = '0'; rate.step = 'any'; rate.value = c.rate ? String(c.rate) : '';
    rate.addEventListener('input', () => { c.rate = Math.max(0, Number(rate.value) || 0); store('cost', c); draw(); });
    rateField.append(rate);
    const codeField = el('label', 'tool-field');
    codeField.append(el('span', 'caption-label', 'Currency code (3 letters)'));
    const code = el('input', 'field-input');
    code.type = 'text'; code.maxLength = 3; code.placeholder = 'e.g. EUR'; code.value = c.code || '';
    code.addEventListener('input', () => { c.code = code.value.toUpperCase().replace(/[^A-Z]/g, ''); code.value = c.code; store('cost', c); draw(); });
    codeField.append(code);
    form.append(fold('Show in my currency', rateField, codeField));
    const trips = c.trips = c.trips && typeof c.trips === 'object' ? c.trips : {};
    const tripFields = [];
    const visaLine = K.counted.find((i) => /visa/i.test(i.label));
    cities.forEach((r) => {
      const named = /^(.*?)\s*\((.+)\)$/.exec(r.city);
      const city = named ? named[1] : r.city;
      const t = trips[r.year] = trips[r.year] && typeof trips[r.year] === 'object' ? trips[r.year] : {};
      const visa = num(`Visa, Year ${r.year} ${city} ($)`, 'visa', 50000, 50, t);
      if (visaLine && visaLine.years.length === 1 && visaLine.years[0] === r.year) visa.append(el('span', 'caption', `${visaLine.label}: ${visaLine.text} · counted in Year ${r.year}`));
      tripFields.push(visa, num(`Flights, Year ${r.year} ${city} ($)`, 'flight', 50000, 50, t));
    });
    if (tripFields.length) form.append(fold('My visa and flight costs by city', ...tripFields));
    if (K.increase) {
      const inc = el('p', 'caption');
      inc.append(`Minerva's older cost page says: "${K.increase.text}." `, link('Source', K.increase.source.url));
      form.append(inc);
    }
    root.append(form);

    const out = el('div', 'card');
    root.append(out);
    function draw() {
      out.textContent = '';
      const ys = costYears(K, c);
      const cur = currency(c);
      const sumLow = ys.reduce((t, y) => t + y.netLow, 0);
      const sumHigh = ys.reduce((t, y) => t + y.netHigh, 0);
      const heading = `Four years, after your aid: ${range(sumLow, sumHigh)}`;
      out.append(el('h2', 'section-header', heading));
      const table = el('table', 'reflect-table cost-table');
      table.append(el('caption', 'sr-only', heading));
      const hr = el('tr');
      ['Year', 'Minerva', 'Listed extras', 'Yours', 'Aid', 'You pay'].forEach((h) => hr.append(el('th', null, h)));
      table.append(hr);
      ys.forEach((y) => {
        const tr = el('tr');
        const both = (a, b) => [range(a, b), cur && (a === b ? `${cur.code} ${convert(a, cur).toLocaleString('en-US')}` : `${cur.code} ${convert(a, cur).toLocaleString('en-US')} to ${convert(b, cur).toLocaleString('en-US')}`)];
        const one = (n, pre = '') => both(n, n).map((t) => t && `${pre}${t}`);
        [[`Year ${y.year}`], one(y.minerva), both(y.extrasLow, y.extrasHigh), one(y.own), one(y.aid, 'minus '), both(y.netLow, y.netHigh)]
          .forEach(([t, conv], i) => { const td = el('td', i === 5 ? 'body-strong' : null); if (conv) { const v = el('span', null, t); v.append(el('span', 'caption cost-conv', conv)); td.append(v); } else td.textContent = t; td.dataset.label = ['Year', 'Minerva', 'Listed extras', 'Yours', 'Aid', 'You pay'][i]; tr.append(td); });
        table.append(tr);
      });
      const wrap = el('div', 'reflect-table-wrap');
      wrap.append(table);
      const r = Number(c.increase) || 0;
      const living = K.perYear.filter((i) => /Living/.test(i.label)).reduce((t, i) => t + i.amount, 0);
      out.append(wrap, el('p', 'caption', `Each year: ${money(K.total - living)} in fees × (1 + ${r}%)^(year − 1) + ${money(living)} living costs in Year 1 and ${money(living - setupCost(K))} after + listed extras + yours − aid. Minerva's figures are for ${K.academicYear}; ${r ? `the ${r}% increase is the one you entered` : 'with 0% entered, later years repeat them unchanged'}.`));
      if (cur) out.append(el('p', 'caption', `Your rate: 1 USD = ${cur.rate} ${cur.code}`));
    }
    draw();

    const extra = el('div', 'card');
    extra.append(el('h2', 'section-header', 'Extras Minerva lists'));
    const counted = el('ul', 'conflict-list');
    K.counted.forEach((i) => { const li = el('li', 'body'); li.append(el('span', 'body-strong', `${i.label}: `), `${i.text} · counted in ${i.years.length === 4 ? 'every year' : 'Year 1'}`); counted.append(li); });
    const notCounted = el('ul', 'conflict-list');
    K.notCounted.forEach((i) => { const li = el('li', 'body'); li.append(el('span', 'body-strong', `${i.label}: `), i.text); notCounted.append(li); });
    extra.append(counted, el('p', 'caption-label', 'Not counted: no fixed figure, applies only to some students, or is a deposit'), notCounted);
    const src = el('p', 'caption pw-source');
    src.append(el('span', 'caption-label', 'Source: '), link(K.source.label, K.source.url), ` · read ${readDate(K.readOn)}`);
    extra.append(src);
    root.append(extra);
    if (DATA.admissions) root.append(aidCard(DATA.admissions), conflictsCard(DATA.admissions));
  }

  /* ---------------- Interview kit (beside Minerva's stories) ---------------- */

  // Questions the visitor writes for a Minervan or alum, and the answers
  // they hear back, kept per college. `approved` are editor-approved
  // starter questions from editorial.json (none until the owner signs off).
  function interviewKit(college, approved) {
    const all = load('interview', {});
    const mine = all[college] = all[college] || { questions: '', answers: '' };
    const box = el('div', 'interview-kit');
    box.append(el('p', 'caption pw-about-group', 'Interview kit'));
    if ((approved || []).length) {
      const ul = el('ul', 'pw-facts');
      approved.forEach((q) => ul.append(el('li', 'body', q)));
      box.append(ul);
    }
    box.append(textarea('My questions for a Minervan or alum', mine.questions, 3, (v) => { mine.questions = v; store('interview', all); }),
      textarea('What they told me', mine.answers, 3, (v) => { mine.answers = v; store('interview', all); }));
    return box;
  }

  /* ---------------- Backup and restore of the visitor's notes ---------------- */

  function backupData() {
    const out = {};
    Object.keys(KEYS).forEach((k) => { out[k] = stored(k); });
    return out;
  }

  // Keep what is here; add what the file has that is not. True when this
  // browser's own cost or week figures were kept over the file's.
  function restoreData(extras) {
    if (!extras || typeof extras !== 'object') return false;
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    let kept = false;
    if (isObj(extras.journal)) {
      const mine = load('journal', {});
      Object.entries(extras.journal).forEach(([city, text]) => { if (typeof text === 'string' && !mine[city]) mine[city] = text; });
      store('journal', mine);
    }
    if (isObj(extras.interview)) {
      const mine = load('interview', {});
      Object.entries(extras.interview).forEach(([col, v]) => { if (isObj(v) && !mine[col]) mine[col] = { questions: String(v.questions || ''), answers: String(v.answers || '') }; });
      store('interview', mine);
    }
    if (isObj(extras.schools)) {
      const mine = load('schools', { schools: [], criteria: [], cells: {} });
      if (!mine.schools.length && !mine.criteria.length && Array.isArray(extras.schools.schools)) {
        const ok = (x) => x && typeof x.id === 'string' && typeof x.name === 'string';
        store('schools', {
          schools: extras.schools.schools.filter(ok).slice(0, MAX_SCHOOLS),
          criteria: (extras.schools.criteria || []).filter(ok).slice(0, MAX_CRITERIA),
          cells: isObj(extras.schools.cells) ? extras.schools.cells : {},
        });
      }
    }
    if (isObj(extras.cost)) {
      const have = stored('cost');
      const n = (v) => Math.max(0, Number(v) || 0);
      const trips = {};
      [1, 2, 3, 4].forEach((k) => { const t = isObj(extras.cost.trips) && isObj(extras.cost.trips[k]) ? extras.cost.trips[k] : null; if (t) trips[k] = { visa: n(t.visa), flight: n(t.flight) }; });
      if (!have) store('cost', { aid: n(extras.cost.aid), increase: n(extras.cost.increase), travel: n(extras.cost.travel), other: n(extras.cost.other), rate: n(extras.cost.rate), code: String(extras.cost.code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3), trips });
      else kept = true;
    }
    if (isObj(extras.aidDocs)) {
      const mine = aidTicks();
      Object.entries(extras.aidDocs).slice(0, 20).forEach(([id, v]) => { if (v === true && id.length <= 60) mine[id] = true; });
      store('aidDocs', mine);
    }
    if (isObj(extras.week)) {
      const have = stored('week');
      const hours = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));
      const own = (Array.isArray(extras.week.own) ? extras.week.own : []).filter((o) => isObj(o) && typeof o.name === 'string').slice(0, 8)
        .map((o) => ({ name: o.name.slice(0, 60), hours: hours(o.hours, 100) }));
      if (!have) store('week', { courses: hours(extras.week.courses, 6), el: hours(extras.week.el, EL_MAX_WEEKLY), own });
      else kept = true;
    }
    return kept;
  }

  function setData(name, value) { DATA[name] = value; }

  return Object.freeze({ renderCities, renderFaq, renderSchools, renderWeek, renderCost, costYears, currency, convert, aidTicks, setAidTick, interviewKit, backupData, restoreData, setData, weekHours, readDate, WORDING, KEYS });
})();

if (typeof module !== 'undefined') module.exports = Guides;
