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
  const load = (key, fallback) => Object.assign(fallback, stored(key) || {});
  const store = (key, value) => Tools.writeStored(KEYS[key], value);
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  function field(label, input, cls = 'tool-field') {
    const f = el('label', cls);
    f.append(el('span', 'caption-label', label), input);
    return f;
  }
  function textarea(label, value, rows, onInput) {
    const ta = el('textarea', 'field-input');
    ta.rows = rows; ta.value = value || '';
    ta.addEventListener('input', () => onInput(ta.value));
    return field(label, ta, 'tool-field reflect-field');
  }
  // A number input that puts a typed value outside 0..max back in range.
  function numberInput(cls, value, max, step, fix, onChange) {
    const i = el('input', cls);
    i.type = 'number'; i.min = '0'; i.max = String(max); i.step = String(step); i.value = String(value);
    i.addEventListener('input', () => { const v = fix(i.value); if (i.value !== '' && Number(i.value) !== v) i.value = String(v); onChange(v); });
    return i;
  }
  function button(cls, text, onClick) {
    const b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function remover(name, onClick) {
    const b = button('saved-delete', '×', onClick);
    b.setAttribute('aria-label', `Remove ${name}`);
    return b;
  }
  function card(title, ...parts) {
    const c = el('div', 'card');
    c.append(el('h2', 'section-header', title), ...parts);
    return c;
  }
  // A list of body items; parts(entry) gives what each item holds.
  function list(cls, entries, parts) {
    const ul = el('ul', cls);
    entries.forEach((x) => { const li = el('li', 'body'); li.append(...parts(x)); ul.append(li); });
    return ul;
  }
  function source(...parts) {
    const p = el('p', 'caption pw-source');
    p.append(el('span', 'caption-label', 'Source: '), ...parts);
    return p;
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
      if (c.examples.length) li.append(list('pw-facts', c.examples, (t) => [t]));
      if (c.partners.length) {
        const p = el('p', 'body');
        p.append(el('span', 'caption-label', 'Partners Minerva names: '), c.partners.join(', '));
        li.append(p);
      }
      li.append(source(link(c.source.label, c.source.url)),
        textarea(`My notes on ${c.city}`, journal[c.city], 3, (v) => { journal[c.city] = v; store('journal', journal); }));
      line.append(li);
    });
    root.append(el('p', 'caption', R.note), line);

    if ((R.conflicts || []).length) {
      root.append(card('Where Minerva\'s own pages disagree', list('conflict-list', R.conflicts, (c) => [el('span', 'body-strong', `${c.what}: `), `${c.detail} `,
        ...(c.source ? ['(', link(c.source.label, c.source.url), ')'] : [])])));
    }
    if ((R.pastCities || []).length) {
      root.append(card('Other cities Minerva has named', list('conflict-list', R.pastCities, (c) => [el('span', 'body-strong', `${c.city}: `), `${c.when} `,
        ...(c.source && c.source.url ? ['(', link(c.source.label || 'source', c.source.url), ')'] : [])])));
    }
  }

  /* ---------------- Questions: Minerva's FAQ, verbatim ---------------- */

  function renderFaq(root) {
    root.textContent = '';
    const F = DATA.faq;
    if (!F) { root.append(el('p', 'body data-pending', 'The questions are loading or could not be loaded. Reload to try again.')); return; }
    const head = el('div', 'tool-controls');
    const input = el('input', 'field-input');
    input.type = 'search'; input.placeholder = 'e.g. visa, financial aid, internship';
    head.append(field('Search Minerva\'s answers', input));
    const count = el('p', 'caption');
    const body = el('div');
    root.append(head, count, body, source(link(F.source.label, F.source.url), ` · read ${readDate(F.readOn)}`));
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
    const del = (it, key) => remover(it.name, () => { s[key] = s[key].filter((x) => x.id !== it.id); save(); redraw(); });
    // What has been added shows at once, under its own box, before the grid
    // exists; otherwise a first school seemed to vanish (owner, 2026-12-10).
    function adder(label, placeholder, key, max) {
      const items = s[key];
      const box = el('div', 'schools-adder');
      const row = el('div', 'tool-controls');
      const input = el('input', 'field-input');
      input.placeholder = placeholder;
      input.setAttribute('aria-label', label);
      const note = el('p', 'caption'); note.setAttribute('role', 'status');
      const add = () => {
        const v = input.value.trim().slice(0, 60);
        if (!v || items.length >= max) return;
        if (items.some((x) => x.name.toLowerCase() === v.toLowerCase())) { note.textContent = 'Already listed.'; return; }
        items.push({ id: uid(), name: v }); save(); redraw(); root.querySelector(`input[aria-label="${label}"]`)?.focus();
      };
      const btn = button('btn btn-ghost', label, add);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
      if (items.length >= max) { input.disabled = true; btn.disabled = true; }
      row.append(field(label, input), btn);
      box.append(row, note);
      if (items.length) {
        const chips = el('ul', 'schools-chips');
        items.forEach((it) => { const li = el('li', 'schools-chip body'); li.append(it.name, del(it, key)); chips.append(li); });
        box.append(chips);
      }
      return box;
    }
    const adders = el('div', 'card');
    adders.append(adder('Add a school', 'Every school you are weighing, Minerva included', 'schools', MAX_SCHOOLS),
      adder('Add a criterion', 'What matters to you: cost, class size, a city, a program', 'criteria', MAX_CRITERIA));
    root.append(adders);
    if (!s.schools.length || !s.criteria.length) {
      const need = !s.schools.length && !s.criteria.length ? 'Add at least one school and one criterion to start the grid.'
        : !s.criteria.length ? 'Now add a criterion, such as cost or class size, to start the grid.'
          : 'Now add a school to start the grid.';
      root.append(el('p', 'body', `${need} ATLAS fills in nothing: the facts come from each school's own pages, and the judgment is yours.`));
      return;
    }
    const table = el('table', 'reflect-table schools-table');
    const head = (it, key) => { const th = el('th'); th.append(`${it.name} `, del(it, key)); return th; };
    const hr = el('tr'); hr.append(el('th', null, 'Criterion'), ...s.schools.map((sc) => head(sc, 'schools')));
    table.append(hr);
    s.criteria.forEach((cr) => {
      const tr = el('tr');
      tr.append(head(cr, 'criteria'));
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
    acts.append(button('btn btn-primary', 'Print the grid', () => {
      document.body.classList.add('printing-grid');
      const done = () => { document.body.classList.remove('printing-grid'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(() => { if (!window.matchMedia('print').matches) done(); }, 1500);
    }));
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
  const wholeHours = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));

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
    const num = (label, value, max, onChange) => field(label, numberInput('field-input', value, max, 1, (x) => wholeHours(x, max), (v) => { onChange(v); save(); draw(); }));
    const row = el('div', 'tool-controls');
    row.append(num('Courses this semester', w.courses, 6, (v) => { w.courses = v; }),
      num(`EL199 hours a week (at most ${EL_MAX_WEEKLY})`, w.el, EL_MAX_WEEKLY, (v) => { w.el = v; }));
    controls.append(row);

    controls.append(el('h2', 'section-header', 'My other commitments'));
    w.own.forEach((o, i) => {
      const r = el('div', 'tool-controls week-own');
      const name = el('input', 'field-input'); name.value = o.name; name.placeholder = 'e.g. sleep, a job, a club'; name.setAttribute('aria-label', 'Commitment');
      name.addEventListener('input', () => { o.name = name.value.slice(0, 60); save(); });
      const hrs = numberInput('field-input week-hours', o.hours, 100, 1, (x) => wholeHours(x, 100), (v) => { o.hours = v; save(); draw(); });
      hrs.setAttribute('aria-label', `Hours a week for ${o.name || 'this commitment'}`);
      r.append(field('Commitment', name), hrs, el('span', 'caption', 'h/week'), remover(o.name, () => { w.own.splice(i, 1); save(); redraw(); }));
      controls.append(r);
    });
    if (w.own.length < 8) controls.append(button('btn btn-ghost', 'Add a commitment', () => { w.own.push({ name: '', hours: 0 }); save(); redraw(); }));
    root.append(controls);

    const out = el('div', 'card');
    root.append(out);
    // Typing updates only this card, so the field being typed in keeps focus.
    function draw() {
      out.textContent = '';
      const h = weekHours(w);
      const work = (x) => x - h.seminars - h.el199 - h.own;
      out.append(el('h2', 'section-header', `At least ${h.low} to ${h.high} hours a week`),
        el('p', 'body', `${w.courses} × (${SEMINAR_HOURS} h of seminars + ${OUTSIDE[0]} to ${OUTSIDE[1]} h outside class) + ${h.el199} h EL199 + ${h.own} h of your own = ${h.low} to ${h.high} h. Left of ${WEEK_HOURS}: ${Math.max(0, WEEK_HOURS - h.high)} to ${Math.max(0, WEEK_HOURS - h.low)} h.`));
      const bar = el('div', 'week-bar');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', `Of ${WEEK_HOURS} hours: ${h.seminars} seminars, ${work(h.low)} to ${work(h.high)} coursework, ${h.el199} EL199, ${h.own} your own`);
      [['week-seminar', h.seminars, 'Seminars'], ['week-work', work(h.low), 'Coursework (minimum)'], ['week-range', h.high - h.low, 'Up to'], ['week-el', h.el199, 'EL199'], ['week-mine', h.own, 'Yours']].forEach(([cls, v, label]) => {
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
      out.append(source(link('Undergraduate Student Handbook 2026-27, 6.13 Course Credit and the EL199 rules', handbookUrl)));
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
  const livingCost = (costs) => costs.perYear.filter((i) => /Living/.test(i.label)).reduce((t, i) => t + i.amount, 0);
  function costYears(costs, c) {
    const r = Math.max(0, Number(c.increase) || 0) / 100;
    const yours = Math.max(0, Number(c.travel) || 0) + Math.max(0, Number(c.other) || 0);
    const aid = Math.max(0, Number(c.aid) || 0);
    const living = livingCost(costs);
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
  const COST_COLUMNS = ['Year', 'Minerva', 'Listed extras', 'Yours', 'Aid', 'You pay'];

  function aidTicks() { const t = stored('aidDocs'); return isObj(t) ? t : {}; }
  function setAidTick(id, on) {
    const t = Object.assign({}, aidTicks());
    if (on) t[id] = true; else delete t[id];
    store('aidDocs', t);
  }

  // "Financial aid, Blog Dec 2, 2026" links for the sources an item names.
  function sourceLinks(x, A) {
    const p = el('span', 'caption sch-meta');
    x.sources.forEach((k, i) => { const s = A.sources[k]; if (i) p.append(', '); p.append(link((Tools.SHORT[k] || s.label) + (s.published ? `, ${readDate(s.published)}` : ''), s.url)); });
    return p;
  }
  // A folded card of Minerva's own words, read on A.readOn.
  function quoteCard(title, A, ...lists) {
    const d = el('details', 'card sch-card');
    d.append(el('summary', 'section-header', title), ...lists, el('p', 'caption pw-source', `Read ${readDate(A.readOn)}`));
    return d;
  }

  function aidCard(A) {
    const ticks = aidTicks();
    const docs = list('sch-list', A.aidDocuments, (f) => {
      const row = el('label', 'tracker-row');
      const cb = el('input');
      cb.type = 'checkbox'; cb.checked = !!ticks[f.id];
      cb.addEventListener('change', () => setAidTick(f.id, cb.checked));
      row.append(cb, el('span', 'body', `“${f.quote}”`));
      return [row, sourceLinks(f, A)];
    });
    return quoteCard('Before you apply: aid documents', A, docs, list('sch-list', A.aidFacts, (f) => [`“${f.quote}”`, sourceLinks(f, A)]),
      list('sch-list', A.applicationTips, (t) => [`“${t.quote}”`, el('span', 'caption sch-meta', t.tip), sourceLinks(t, A)]));
  }

  function conflictsCard(A) {
    return quoteCard('Where Minerva\'s pages differ on cost', A, list('conflict-list', A.costConflicts, (c) => [el('span', 'body-strong', c.what),
      list('conflict-sides', c.sides, (side) => [`“${side.quote}”${side.total ? ` ${side.total}` : ''}`, sourceLinks(side, A)])]));
  }

  // A term Minerva defines gets Minerva's words; any other term gets the official link only.
  function termsCard(G) {
    return quoteCard('Terms', G, list('sch-list', G.terms, (t) => [el('span', 'body-strong', t.term), ...(t.quote ? [' ', `“${t.quote}”`] : []), sourceLinks(t, G)]));
  }

  function askCard(A) {
    return quoteCard('Where to ask', A, list('sch-list', A.contacts, (c) => [link(c.email, `mailto:${c.email}`), ` “${c.quote}”`, sourceLinks(c, A)]));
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
    root.append(warn, card(`Minerva's estimate for ${K.academicYear}: ${money(K.total)} a year`,
      list('pw-facts', K.perYear, (i) => [`${i.label}: ${money(i.amount)}${i.note ? ` (${i.note})` : ''}`])));

    const form = card('Your numbers', el('p', 'caption', 'Saved in this browser only. Use your own aid letter; ATLAS knows nothing about your aid.'));
    const row = el('div', 'tool-controls cost-inputs');
    const num = (label, key, max, step, holder = c) => field(label, numberInput('field-input', holder[key] || 0, max, step,
      (x) => Math.min(max, Math.max(0, Number(x) || 0)), (v) => { holder[key] = v; store('cost', c); draw(); }));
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
    const rate = el('input', 'field-input');
    rate.type = 'number'; rate.min = '0'; rate.step = 'any'; rate.value = c.rate ? String(c.rate) : '';
    rate.addEventListener('input', () => { c.rate = Math.max(0, Number(rate.value) || 0); store('cost', c); draw(); });
    const code = el('input', 'field-input');
    code.type = 'text'; code.maxLength = 3; code.placeholder = 'e.g. EUR'; code.value = c.code || '';
    code.addEventListener('input', () => { c.code = code.value.toUpperCase().replace(/[^A-Z]/g, ''); code.value = c.code; store('cost', c); draw(); });
    form.append(fold('Show in my currency', field('Rate: units per 1 USD', rate), field('Currency code (3 letters)', code)));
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
    const out = el('div', 'card');
    root.append(form, out);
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
      COST_COLUMNS.forEach((h) => hr.append(el('th', null, h)));
      table.append(hr);
      const local = (n) => convert(n, cur).toLocaleString('en-US');
      const both = (a, b) => [range(a, b), cur && `${cur.code} ${local(a)}${a === b ? '' : ` to ${local(b)}`}`];
      const one = (n, pre = '') => both(n, n).map((t) => t && `${pre}${t}`);
      ys.forEach((y) => {
        const tr = el('tr');
        [[`Year ${y.year}`], one(y.minerva), both(y.extrasLow, y.extrasHigh), one(y.own), one(y.aid, 'minus '), both(y.netLow, y.netHigh)]
          .forEach(([t, conv], i) => { const td = el('td', i === 5 ? 'body-strong' : null); if (conv) { const v = el('span', null, t); v.append(el('span', 'caption cost-conv', conv)); td.append(v); } else td.textContent = t; td.dataset.label = COST_COLUMNS[i]; tr.append(td); });
        table.append(tr);
      });
      const wrap = el('div', 'reflect-table-wrap');
      wrap.append(table);
      const r = Number(c.increase) || 0;
      const living = livingCost(K);
      out.append(wrap, el('p', 'caption', `Each year: ${money(K.total - living)} in fees × (1 + ${r}%)^(year − 1) + ${money(living)} living costs in Year 1 and ${money(living - setupCost(K))} after + listed extras + yours − aid. Minerva's figures are for ${K.academicYear}; ${r ? `the ${r}% increase is the one you entered` : 'with 0% entered, later years repeat them unchanged'}.`));
      if (cur) out.append(el('p', 'caption', `Your rate: 1 USD = ${cur.rate} ${cur.code}`));
    }
    draw();

    root.append(card('Extras Minerva lists',
      list('conflict-list', K.counted, (i) => [el('span', 'body-strong', `${i.label}: `), `${i.text} · counted in ${i.years.length === 4 ? 'every year' : 'Year 1'}`]),
      el('p', 'caption-label', 'Not counted: no fixed figure, applies only to some students, or is a deposit'),
      list('conflict-list', K.notCounted, (i) => [el('span', 'body-strong', `${i.label}: `), i.text]),
      source(link(K.source.label, K.source.url), ` · read ${readDate(K.readOn)}`)));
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
    if ((approved || []).length) box.append(list('pw-facts', approved, (q) => [q]));
    box.append(textarea('My questions for a Minervan or alum', mine.questions, 3, (v) => { mine.questions = v; store('interview', all); }),
      textarea('What they told me', mine.answers, 3, (v) => { mine.answers = v; store('interview', all); }));
    return box;
  }

  /* ---------------- Backup and restore of the visitor's notes ---------------- */

  const backupData = () => Object.fromEntries(Object.keys(KEYS).map((k) => [k, stored(k)]));

  // Keep what is here; add what the file has that is not. True when this
  // browser's own cost or week figures were kept over the file's.
  function restoreData(extras) {
    if (!extras || typeof extras !== 'object') return false;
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
      [1, 2, 3, 4].forEach((k) => { const t = isObj(extras.cost.trips) && extras.cost.trips[k]; if (isObj(t)) trips[k] = { visa: n(t.visa), flight: n(t.flight) }; });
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
      const own = (Array.isArray(extras.week.own) ? extras.week.own : []).filter((o) => isObj(o) && typeof o.name === 'string').slice(0, 8)
        .map((o) => ({ name: o.name.slice(0, 60), hours: wholeHours(o.hours, 100) }));
      if (!have) store('week', { courses: wholeHours(extras.week.courses, 6), el: wholeHours(extras.week.el, EL_MAX_WEEKLY), own });
      else kept = true;
    }
    return kept;
  }

  function setData(name, value) { DATA[name] = value; }

  return Object.freeze({ renderCities, renderFaq, renderSchools, renderWeek, renderCost, costYears, currency, convert, aidTicks, setAidTick, interviewKit, backupData, restoreData, setData, weekHours, readDate, WORDING, KEYS });
})();

if (typeof module !== 'undefined') module.exports = Guides;
