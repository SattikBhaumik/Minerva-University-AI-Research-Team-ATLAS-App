/**
 * Pathways: the ATLAS pathway explorer.
 *
 * Each stage is a layer: a horizontal row of tabs (2 or 3 options) or a
 * fixed step with one Continue button. Picking a tab opens its panel and
 * drops the next layer in below; changing an earlier tab cuts every layer
 * under it. Only the next step is ever shown, never the whole tree.
 *
 * No applicant data: the picks live in the URL fragment (#path=a.b.c) and
 * nowhere else. No storage, no network beyond loading data/pathways.json.
 *
 * Pathways.validate(data) is pure so js/pathways.test.js can run it in node.
 */
const Pathways = (() => {
  'use strict';

  const MAX_OPTIONS = 3;
  // A choice the owner approved by name may show up to six (ownerException).
  const MAX_WITH_EXCEPTION = 6;
  const MIN_OPTIONS = 2;
  const CONTINUE = 'ok';

  /* ---- Data validation (pure) ---- */

  function validate(data) {
    const errors = [];
    const nodes = data && data.nodes;
    if (!nodes || typeof nodes !== 'object') return ['data.nodes is missing'];
    if (!nodes[data.start]) errors.push(`start node "${data.start}" does not exist`);

    const isSource = (s) => s && typeof s.label === 'string' && /^https:\/\//.test(s.url || '');

    for (const [id, node] of Object.entries(nodes)) {
      if (!node.stage || !node.prompt) errors.push(`${id}: needs stage and prompt`);
      if (node.kind === 'choice') {
        const opts = node.options || [];
        const max = typeof node.ownerException === 'string' && node.ownerException ? MAX_WITH_EXCEPTION : MAX_OPTIONS;
        if (opts.length < MIN_OPTIONS || opts.length > max) {
          errors.push(`${id}: has ${opts.length} options; must be ${MIN_OPTIONS} to ${max}`);
        }
        if (node.addedLater && !opts.some((o) => o.id === node.addedLater)) errors.push(`${id}: addedLater "${node.addedLater}" is not an option`);
        const seen = new Set();
        for (const o of opts) {
          if (!o.id || o.id === CONTINUE || seen.has(o.id)) errors.push(`${id}: bad or duplicate option id "${o.id}"`);
          seen.add(o.id);
          if (!o.label || !o.whatYouDo || !o.keepsOpen) errors.push(`${id}/${o.id}: needs label, whatYouDo, keepsOpen`);
          if (!isSource(o.source)) errors.push(`${id}/${o.id}: needs a source with an https url`);
          if (!nodes[o.next]) errors.push(`${id}/${o.id}: next "${o.next}" does not exist`);
        }
      } else if (node.kind === 'step') {
        if (!Array.isArray(node.items) || node.items.length === 0) errors.push(`${id}: step needs items`);
        if (!isSource(node.source)) errors.push(`${id}: needs a source with an https url`);
        if (!nodes[node.next]) errors.push(`${id}: next "${node.next}" does not exist`);
      } else if (node.kind !== 'end') {
        errors.push(`${id}: unknown kind "${node.kind}"`);
      }
    }
    if (errors.length) return errors;

    // Every node reachable from start, and no cycles (every path ends).
    const nextOf = (n) => n.kind === 'choice' ? n.options.map((o) => o.next)
      : n.kind === 'step' ? [n.next] : [];
    const state = {};
    const visit = (id, trail) => {
      if (state[id] === 'open') { errors.push(`cycle: ${trail.concat(id).join(' > ')}`); return; }
      if (state[id] === 'done') return;
      state[id] = 'open';
      nextOf(nodes[id]).forEach((n) => visit(n, trail.concat(id)));
      state[id] = 'done';
    };
    visit(data.start, []);
    Object.keys(nodes).forEach((id) => { if (!state[id]) errors.push(`${id}: unreachable from start`); });
    return errors;
  }

  /* ---- Path <-> URL fragment ---- */

  function readPath() {
    const m = /(?:^#|&)path=([^&]*)/.exec(window.location.hash);
    return m && m[1] ? decodeURIComponent(m[1]).split('.') : [];
  }

  function writePath(path) {
    const url = path.length
      ? `#path=${path.map(encodeURIComponent).join('.')}`
      : window.location.pathname + window.location.search;
    history.replaceState(history.state, '', url);
    window.dispatchEvent(new CustomEvent('pathways:change', { detail: path.slice() }));
  }

  /* ---- DOM helpers ---- */

  function el(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // Links to Minerva's own pages open in a new tab.
  function link(text, url, className) {
    const a = el('a', className, text);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function button(className, text, onClick) {
    const b = el('button', className, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function factList(items) {
    const ul = el('ul', 'pw-facts');
    items.forEach((t) => ul.append(el('li', 'body', t)));
    return ul;
  }

  function sourceLine(source, asOf) {
    const p = el('p', 'caption pw-source');
    p.append(el('span', 'pw-label', 'Source:'), ' ', link(source.label, source.url), ` · as of ${source.asOf || asOf}`);
    return p;
  }

  function linksLine(links) {
    const p = el('p', 'caption pw-links');
    p.append(el('span', 'pw-label', 'Learn more:'), ' ');
    links.forEach((l, i) => { if (i) p.append(' · '); p.append(link(l.label, l.url)); });
    return p;
  }

  /* ---- Explorer ---- */

  function mount(root, data) {
    const nodes = data.nodes;
    // Reduced motion: the device setting, or the in-app switch (js/app.js
    // adds .reduce-motion to <html>). Read at each use, so the switch works live.
    const reduceMotion = () => document.documentElement.classList.contains('reduce-motion')
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Wide screens show "About these courses" open beside each layer;
    // phones keep it collapsed under the card.
    const wide = window.matchMedia('(min-width: 1100px)');
    // Phones: the box lives inside the card, so the line runs card to card.
    const placeAbout = (l) => (wide.matches ? l.row : l.card).append(l.about.box);
    wide.addEventListener('change', () => {
      layers.forEach(placeAbout);
      root.querySelectorAll('.pw-about').forEach((d) => { d.open = wide.matches; });
    });
    let path = [];          // one entry per layer: option id, or 'ok' for steps
    let layers = [];        // [{ nodeId, section }]
    let uid = 0;

    root.textContent = '';
    const notice = el('p', 'caption pw-notice', data.notice);
    notice.setAttribute('role', 'note');
    const stack = el('div', 'pw-stack');
    root.append(notice, stack);

    // Changing an earlier answer: the old path below fades out first, then
    // the new one manifests, so the eye sees one path replace the other.
    const LEAVE_MS = 180;
    let pending = null;     // { gone: [sections], timer } while old layers fade
    function settlePending() {
      if (!pending) return;
      clearTimeout(pending.timer);
      pending.gone.forEach((s) => s.remove());
      pending = null;
    }

    function cutBelow(index, fade) {
      settlePending();
      const gone = layers.splice(index + 1).map((l) => l.section);
      path.splice(index);
      if (!fade || reduceMotion()) { gone.forEach((s) => s.remove()); return []; }
      gone.forEach((s) => { s.classList.remove('pw-enter'); s.classList.add('pw-leave'); s.inert = true; });
      return gone;
    }

    function choose(index, value, animate) {
      const fading = cutBelow(index, animate);
      path.push(value);
      writePath(path);
      const node = nodes[layers[index].nodeId];
      const nextId = node.kind === 'choice'
        ? node.options.find((o) => o.id === value).next
        : node.next;
      if (!fading.length) { addLayer(nextId, animate); return; }
      pending = { gone: fading, timer: setTimeout(() => { settlePending(); addLayer(nextId, true); }, LEAVE_MS) };
    }

    function addLayer(nodeId, animate) {
      const node = nodes[nodeId];
      const index = layers.length;
      const section = el('section', `pw-layer pw-${node.kind}`);
      if (animate) section.classList.add('pw-enter');
      // Stage plus question: two layers can share a stage ("Your interests").
      section.setAttribute('aria-label', node.prompt ? `${node.stage}: ${node.prompt}` : node.stage);
      if (index > 0) section.append(el('div', 'pw-connector'));

      const row = el('div', 'pw-row');
      const card = el('div', 'pw-card');
      const heading = el('h2', 'section-header pw-prompt', node.prompt);
      card.append(el('p', 'caption pw-stage', node.stage), heading);
      const about = aboutBox();
      const main = el('div', 'pw-main');
      main.append(card);
      row.append(main);
      section.append(row);
      stack.append(section);
      layers.push({ nodeId, section, about, row, card });

      if (node.kind === 'choice') buildChoice(card, node, index, heading);
      else if (node.kind === 'step') buildStep(card, node, index);
      else buildEnd(card, node);
      placeAbout(layers[index]);

      if (animate) {
        section.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
        if (node.kind === 'end') traceComplete();
      }
    }

    // The finished plan: a pulse runs down the line, layer by layer, and
    // the end card's picks settle in one by one.
    function traceComplete() {
      if (reduceMotion()) return;
      layers.forEach((l, i) => l.section.style.setProperty('--i', String(i)));
      stack.classList.remove('pw-complete');
      void stack.offsetWidth;
      stack.classList.add('pw-complete');
      setTimeout(() => stack.classList.remove('pw-complete'), 700 + layers.length * 60);
    }

    // Commit to a guess, then see Minerva's figure and how far off it was.
    function guessWidget(g) {
      const box = el('div', 'pw-guess');
      const id = `pw-guess-${uid++}`;
      const label = el('label', 'body', g.prompt);
      label.htmlFor = id;
      const row = el('div', 'pw-guess-row');
      const range = el('input');
      range.type = 'range'; range.min = '0'; range.max = '100'; range.step = '1'; range.value = '50'; range.id = id;
      const out = el('output', 'body-strong pw-guess-value', '50%');
      range.addEventListener('input', () => { out.textContent = `${range.value}%`; });
      const result = el('p', 'body pw-guess-result');
      result.hidden = true;
      const btn = button('btn btn-ghost', 'Reveal', () => {
        const off = Math.round(Math.abs(Number(range.value) - g.answer) * 10) / 10;
        result.textContent = `You guessed ${range.value}%. Minerva reports ${g.reveal} (${g.sample}). ${off === 0 ? 'Exactly right.' : `You were ${off} points ${Number(range.value) > g.answer ? 'above' : 'below'}.`}`;
        result.hidden = false;
        range.disabled = true; btn.disabled = true;
      });
      row.append(range, out, btn);
      box.append(label, row, result);
      return box;
    }

    function buildChoice(card, node, index, heading) {
      if (node.note) card.append(el('p', 'caption pw-choice-note', node.note));
      if (node.guess) card.append(guessWidget(node.guess));
      const base = `pw-${uid++}`;
      heading.id = `${base}-h`;
      const tabs = el('div', 'pw-tabs');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-labelledby', heading.id);
      const panel = el('div', 'pw-panel');
      panel.id = `${base}-panel`;
      panel.setAttribute('role', 'tabpanel');
      panel.hidden = true;

      const buttons = node.options.map((opt) => {
        const b = button('pw-tab', opt.label, () => select(opt, b, true));
        b.id = `${base}-${opt.id}`;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', 'false');
        b.setAttribute('aria-controls', panel.id);
        tabs.append(b);
        return b;
      });
      // One underline for the row, moved to the picked tab with a transform
      // (research report M3). Placed again without animation if the row
      // reflows (a resize, a wrap, the view becoming visible).
      const indicator = el('span', 'pw-indicator');
      indicator.setAttribute('aria-hidden', 'true');
      tabs.append(indicator);
      const picked = () => buttons.find((b) => b.classList.contains('is-selected'));
      const placeIndicator = (b, animate) => {
        if (!b || !b.offsetWidth) return;
        const inset = 12;
        const x = b.offsetLeft + inset;
        const y = b.offsetTop + b.offsetHeight - 8;
        const w = Math.max(8, b.offsetWidth - inset * 2);
        const placing = !animate || !indicator.classList.contains('is-on');
        if (placing) indicator.classList.add('is-placing');
        indicator.style.transform = `translate(${x}px, ${y}px) scaleX(${w / 100})`;
        indicator.classList.add('is-on');
        if (placing) { void indicator.offsetWidth; indicator.classList.remove('is-placing'); }
      };
      if (window.ResizeObserver) new ResizeObserver(() => placeIndicator(picked(), false)).observe(tabs);

      // Arrow keys move focus along the row; Enter or Space picks.
      tabs.addEventListener('keydown', (e) => {
        const i = buttons.indexOf(document.activeElement);
        if (i < 0) return;
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        buttons[(i + step + buttons.length) % buttons.length].focus();
      });

      function select(opt, tab, animate) {
        const prev = picked();
        buttons.forEach((b) => {
          const on = b === tab;
          b.setAttribute('aria-selected', String(on));
          b.classList.toggle('is-selected', on);
        });
        // A replay picks every row in one task; reading layout here would force
        // a layout per row, so unanimated picks place the underline next frame.
        if (animate) placeIndicator(tab, Boolean(prev) && !reduceMotion());
        else requestAnimationFrame(() => placeIndicator(picked(), false));
        if (animate && prev !== tab) {
          if (typeof Haptics !== 'undefined') Haptics.selection();
          if (!reduceMotion() && tab.animate) {
            tab.animate([{ scale: '0.97' }, { scale: '1.015', offset: 0.5 }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
          }
        }
        panel.setAttribute('aria-labelledby', tab.id);
        fillPanel(panel, opt);
        layers[index].about.show(opt.courses, animate);
        panel.hidden = false;
        panel.classList.remove('pw-reveal');
        if (animate) { void panel.offsetWidth; panel.classList.add('pw-reveal'); }
        choose(index, opt.id, animate);
      }

      card.append(tabs, panel);
      layers[index].about.preview(node.options, false);
      layers[index].select = (optId) => {
        const i = node.options.findIndex((o) => o.id === optId);
        if (i < 0) return false;
        select(node.options[i], buttons[i], false);
        return true;
      };
    }

    function fillPanel(panel, opt) {
      panel.textContent = '';
      panel.append(el('p', 'body', opt.whatYouDo));
      if (opt.facts && opt.facts.length) panel.append(factList(opt.facts));
      const keeps = el('p', 'body pw-keeps');
      keeps.append(el('span', 'body-strong', 'Leads to: '), opt.keepsOpen);
      panel.append(keeps);
      if (opt.links && opt.links.length) panel.append(linksLine(opt.links));
      panel.append(sourceLine(opt.source, data.asOf));
      if (opt.masters) panel.append(factList(opt.masters.facts), linksLine(opt.masters.links));
    }

    function aboutBox() {
      const box = el('details', 'pw-about');
      box.open = wide.matches;
      box.hidden = true;
      const summary = el('summary', 'body-strong', 'About these courses');
      const list = el('ul', 'pw-about-list');
      box.append(summary, list);
      const known = (codes) => (codes || []).filter((c) => data.courseInfo && data.courseInfo[c]);
      const firstSentence = (t) => (t.match(/^.+?(?<!\b[A-Z])[.!?](?=\s|$)/) || [t])[0].trim();
      function item(code, brief) {
        const c = data.courseInfo[code];
        const li = el('li', 'pw-about-item');
        li.append(el('p', 'body-strong', `${code} ${c.title}`),
          el('p', 'body pw-about-desc', brief ? firstSentence(c.description) : c.description));
        if (c.url) li.append(link(`Full description in the catalog, p. ${c.page}`, c.url, 'caption pw-about-link'));
        return li;
      }
      function reveal(animate, any) {
        box.hidden = !any;
        box.classList.remove('pw-reveal');
        if (animate && any) { void box.offsetWidth; box.classList.add('pw-reveal'); }
      }
      // One tab picked: its courses in full.
      function show(codes, animate) {
        list.textContent = '';
        const k = known(codes);
        k.forEach((code) => list.append(item(code, false)));
        reveal(animate, k.length > 0);
      }
      // Nothing picked yet: one closed dropdown per tab, so a person opens
      // only the one they want (owner, 2026-12-10: "it is too much information").
      function group(label, codes) {
        const li = el('li', 'pw-about-option');
        const d = el('details');
        const s = el('summary', 'body-strong pw-about-option-name');
        s.append(label, el('span', 'caption pw-about-count', ` · ${codes.length} ${codes.length === 1 ? 'course' : 'courses'}`));
        const ul = el('ul', 'pw-about-list');
        codes.forEach((code) => ul.append(item(code, true)));
        d.append(s, ul);
        li.append(d);
        return li;
      }
      function preview(options, animate) {
        list.textContent = '';
        const withCourses = options.filter((o) => known(o.courses).length);
        const common = withCourses.length > 1
          ? known(withCourses[0].courses).filter((c) => withCourses.every((o) => o.courses.includes(c)))
          : [];
        if (common.length) list.append(group(withCourses.length === 2 ? 'Common to both paths' : 'Common to all paths', common));
        withCourses.forEach((opt) => {
          const own = known(opt.courses).filter((c) => !common.includes(c));
          if (own.length) list.append(group(common.length ? `Only in ${opt.label}` : opt.label, own));
        });
        reveal(animate, list.children.length > 0);
      }
      // Text groups instead of courses (Year 4: capstones), each with its source.
      function aside(info) {
        summary.textContent = info.title;
        list.textContent = '';
        const add = (className, child) => { const li = el('li', className); li.append(child); list.append(li); };
        info.groups.forEach((g) => {
          list.append(el('li', 'caption pw-about-group', g.label));
          g.items.forEach((t) => add('body pw-about-text', t && t.url ? link(t.text, t.url) : t));
          if (g.source) add('pw-about-source', sourceLine(g.source, data.asOf));
        });
        if (info.interview && typeof Guides !== 'undefined') add(null, Guides.interviewKit(info.interview, info.interviewQuestions));
        reveal(false, info.groups.length > 0);
      }
      return { box, show, preview, aside };
    }

    function buildStep(card, node, index) {
      if (node.aside) layers[index].about.aside(node.aside);
      card.append(factList(node.items));
      if (node.note) card.append(el('p', 'body pw-note', node.note));
      if (node.links && node.links.length) card.append(linksLine(node.links));
      card.append(sourceLine(node.source, data.asOf));
      const btn = button('btn btn-primary pw-continue', node.continueLabel || 'Continue', () => go(true));
      const go = (animate) => { btn.hidden = true; choose(index, CONTINUE, animate); };
      card.append(btn);
      layers[index].select = (value) => { if (value !== CONTINUE) return false; go(false); return true; };
    }

    function buildEnd(card, node) {
      const ol = el('ol', 'pw-summary');
      layers.slice(0, -1).forEach((l, i) => {
        const n = nodes[l.nodeId];
        const opt = n.kind === 'choice' ? n.options.find((o) => o.id === path[i]) : n;
        const label = n.kind === 'choice' ? opt.label : n.prompt;
        const li = el('li', 'body');
        li.append(el('span', 'caption', `${n.stage}: `), label);
        if (opt.plan && opt.plan !== label) li.append(el('span', 'caption', ` · ${opt.plan}`));
        ol.append(li);
      });
      card.append(ol, el('p', 'body-strong pw-note', node.note));

      const actions = el('div', 'pw-actions');
      const share = button('btn btn-primary', 'Copy link to this path', async () => {
        try {
          await shareTarget({ title: 'ATLAS pathway', text: 'A possible Minerva path', url: window.location.href });
          if (!navigator.share) share.textContent = 'Link copied';
        } catch (e) {
          share.textContent = 'Could not copy. Use the address bar.';
        }
      });
      const save = button('btn btn-primary', 'Save this plan', () => {
        const detail = { path: path.slice(), name: planName(), ok: false };
        window.dispatchEvent(new CustomEvent('pathways:save', { detail }));
        if (typeof Haptics !== 'undefined') Haptics.play(detail.ok ? 'success' : 'warning');
        save.textContent = detail.ok ? 'Saved' : 'Could not save in this browser';
        save.disabled = detail.ok;
      });
      actions.append(save, share, button('btn btn-ghost', 'Print this plan', () => window.print()), button('btn btn-ghost', 'Start over', () => startWith([], true)));
      card.append(actions, el('p', 'caption', 'Saved plans stay in this browser only.'));
    }

    // A saved plan is named from the catalog's own labels: college, then
    // the concentration picked (if any).
    function planName() {
      const parts = [];
      const seconds = [];
      layers.forEach((l, i) => {
        const n = nodes[l.nodeId];
        const opt = n.kind === 'choice' && n.options.find((o) => o.id === path[i]);
        if (n.stage === 'Your college') parts.push(n.prompt);
        if (opt && l.nodeId.startsWith('y3-')) parts.push(opt.label);
        if (opt && opt.secondMajor) seconds.push(`${nodes[`college-${opt.secondMajor}`].prompt} (second major)`);
      });
      parts.push(...seconds);
      return parts.join(' · ') || 'Untitled plan';
    }

    // Start over from the first layer, replaying picks without animation.
    function startWith(values, animate) {
      settlePending();
      stack.textContent = '';
      layers = [];
      path = [];
      addLayer(data.start, false);
      for (let i = 0; i < values.length; i++) {
        const layer = layers[layers.length - 1];
        if (layer.select && layer.select(values[i])) continue;
        // A choice added after this link or plan was made (addedLater):
        // take its stated default and try the same value on the next layer.
        const added = nodes[layer.nodeId].addedLater;
        if (added && values[i] !== added && layer.select && layer.select(added)) { i--; continue; }
        // "More colleges" (more) was removed on 2026-11-21: try the next value here.
        if (values[i] === 'more') continue;
        break;
      }
      writePath(path);
      if (animate) {
        const last = layers[layers.length - 1].section;
        last.classList.add('pw-enter');
        last.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    }

    startWith(readPath(), false);
    // A link pasted into an open tab changes only the hash; rebuild from it.
    // (writePath uses replaceState, which fires no hashchange, so no loop.)
    window.addEventListener('hashchange', () => startWith(readPath(), false));
    return { startWith };
  }

  return Object.freeze({ validate, mount, MAX_OPTIONS });
})();

if (typeof module !== 'undefined') module.exports = Pathways;
