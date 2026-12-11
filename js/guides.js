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

  const KEYS = { journal: 'atlas_journal', interview: 'atlas_interview', schools: 'atlas_schools', week: 'atlas_week', cost: 'atlas_cost' };
  const DATA = { rotation: null, faq: null, costs: null };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function link(text, url) {
    const a = el('a', null, text);
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  // readOn dates in the one format the home notice uses: "10 Dec 2026".
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function readDate(iso) { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; }
  // What a blocked or full storage refused, kept for the visit so a redraw does not lose it.
  const unsaved = {};
  function stored(key) {
    try { return JSON.parse(key in unsaved ? unsaved[key] : (localStorage.getItem(KEYS[key]) || 'null')); } catch (e) { return null; }
  }
  function load(key, fallback) {
    return Object.assign(fallback, stored(key) || {});
  }
  function store(key, value) {
    const text = JSON.stringify(value);
    try { localStorage.setItem(KEYS[key], text); delete unsaved[key]; return true; } catch (e) { unsaved[key] = text; return false; }
  }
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
    const own = Math.max(0, Number(c.travel) || 0) + Math.max(0, Number(c.other) || 0);
    const aid = Math.max(0, Number(c.aid) || 0);
    const living = costs.perYear.filter((i) => /Living/.test(i.label)).reduce((t, i) => t + i.amount, 0);
    const setup = setupCost(costs);
    return [1, 2, 3, 4].map((k) => {
      const minerva = Math.round((costs.total - living) * (1 + r) ** (k - 1)) + living - (k > 1 ? setup : 0);
      const items = costs.counted.filter((i) => i.years.includes(k));
      const low = items.reduce((t, i) => t + i.low, 0);
      const high = items.reduce((t, i) => t + i.high, 0);
      return { year: k, minerva, extrasLow: low, extrasHigh: high, own, aid,
        netLow: Math.max(0, minerva + low + own - aid), netHigh: Math.max(0, minerva + high + own - aid) };
    });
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
    const num = (label, key, max, step) => {
      const f = el('label', 'tool-field');
      f.append(el('span', 'caption-label', label));
      const i = el('input', 'field-input');
      i.type = 'number'; i.min = '0'; i.max = String(max); i.step = String(step); i.value = String(c[key] || 0);
      i.addEventListener('input', () => { c[key] = Math.min(max, Math.max(0, Number(i.value) || 0)); if (i.value !== '' && Number(i.value) !== c[key]) i.value = String(c[key]); store('cost', c); draw(); });
      f.append(i);
      return f;
    };
    row.append(num('Aid you expect each year ($)', 'aid', 200000, 100), num('Yearly increase you assume (%)', 'increase', 20, 0.5),
      num('Your flights and visas each year ($)', 'travel', 50000, 50), num('Anything else each year ($)', 'other', 50000, 50));
    form.append(row);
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
      const sumLow = ys.reduce((t, y) => t + y.netLow, 0);
      const sumHigh = ys.reduce((t, y) => t + y.netHigh, 0);
      out.append(el('h2', 'section-header', `Four years, after your aid: ${range(sumLow, sumHigh)}`));
      const table = el('table', 'reflect-table cost-table');
      const hr = el('tr');
      ['Year', 'Minerva', 'Listed extras', 'Yours', 'Aid', 'You pay'].forEach((h) => hr.append(el('th', null, h)));
      table.append(hr);
      ys.forEach((y) => {
        const tr = el('tr');
        [`Year ${y.year}`, money(y.minerva), range(y.extrasLow, y.extrasHigh), money(y.own), `minus ${money(y.aid)}`, range(y.netLow, y.netHigh)]
          .forEach((t, i) => { const td = el('td', i === 5 ? 'body-strong' : null, t); td.dataset.label = ['Year', 'Minerva', 'Listed extras', 'Yours', 'Aid', 'You pay'][i]; tr.append(td); });
        table.append(tr);
      });
      const wrap = el('div', 'reflect-table-wrap');
      wrap.append(table);
      const r = Number(c.increase) || 0;
      const living = K.perYear.filter((i) => /Living/.test(i.label)).reduce((t, i) => t + i.amount, 0);
      out.append(wrap, el('p', 'caption', `Each year: ${money(K.total - living)} in fees × (1 + ${r}%)^(year − 1) + ${money(living)} living costs in Year 1 and ${money(living - setupCost(K))} after + listed extras + yours − aid. Minerva's figures are for ${K.academicYear}; ${r ? `the ${r}% increase is the one you entered` : 'with 0% entered, later years repeat them unchanged'}.`));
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

  // Keep what is here; add what the file has that is not.
  function restoreData(extras) {
    if (!extras || typeof extras !== 'object') return;
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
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
      if (!have) store('cost', { aid: n(extras.cost.aid), increase: n(extras.cost.increase), travel: n(extras.cost.travel), other: n(extras.cost.other) });
    }
    if (isObj(extras.week)) {
      const have = stored('week');
      if (!have) store('week', { courses: Number(extras.week.courses) || 0, el: Number(extras.week.el) || 0, own: Array.isArray(extras.week.own) ? extras.week.own.slice(0, 8) : [] });
    }
  }

  function setData(name, value) { DATA[name] = value; }

  return { renderCities, renderFaq, renderSchools, renderWeek, renderCost, costYears, interviewKit, backupData, restoreData, setData, weekHours, readDate, KEYS };
})();

if (typeof module !== 'undefined') module.exports = Guides;
