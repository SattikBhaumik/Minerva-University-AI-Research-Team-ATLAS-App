/**
 * Tour: a short, skippable "Guide me" walk through ATLAS.
 *
 * Anchored on the real interface: each step jumps to a screen, lights the
 * sidebar item (or, on a phone, the screen's heading) and says in one line
 * what it does. The words live in data/catalog/editorial.json ("tour") and
 * arrive inside pathways.json.
 *
 * Shown once, on a bare first visit. Skip the tour (button, or Esc) ends it
 * for good; "Take the tour" at the bottom of the sidebar replays it. The only
 * thing remembered is that it was seen: one key in this browser, nothing sent.
 *
 * Help: a "?" beside each screen's heading opens that screen's one line
 * ("help" in the same file). Tap or click to open, again or Esc to close.
 *
 *   Tour.init({ data, go(view) -> Promise, menu(open) })
 *   Tour.maybeStart()   first-visit rules; Tour.start() replays at step 1
 *   ?tour=1             forces the welcome card (also under automation)
 */
const Tour = (() => {
  'use strict';

  const KEY = 'atlas_tour';
  const NARROW = '(max-width: 767px)';
  let cfg = null;
  let ui = null;             // { spot, card, parts... } while open
  let index = -1;
  let startView = 'home';
  let opener = null;
  let busy = false;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => document.documentElement.classList.contains('reduce-motion')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function seen() {
    try { return Boolean(localStorage.getItem(KEY)); } catch (e) { return false; }
  }
  function remember(state) {
    try { localStorage.setItem(KEY, JSON.stringify({ state, at: new Date().toISOString().slice(0, 10) })); } catch (e) { /* storage blocked */ }
  }
  function storageWorks() {
    try { localStorage.setItem('atlas_probe', '1'); localStorage.removeItem('atlas_probe'); return true; } catch (e) { return false; }
  }

  function init(config) { cfg = config; addHelp(); }

  /* ---------------- "?" beside each heading ---------------- */

  const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17h.01"/></svg>';
  let openHelp = null;   // { btn, pop }

  function setHelp(h, on) {
    h.pop.hidden = !on;
    h.btn.setAttribute('aria-expanded', String(on));
    openHelp = on ? h : null;
  }

  function addHelp() {
    const lines = (cfg.data && cfg.data.help) || {};
    document.querySelectorAll('.view').forEach((view) => {
      const name = view.id.replace('view-', '');
      const heading = view.querySelector('.view-heading');
      if (!lines[name] || !heading || view.querySelector('.help-btn')) return;
      const wrap = el('span', 'help-wrap');
      const btn = el('button', 'help-btn');
      btn.type = 'button';
      btn.innerHTML = ICON;
      btn.setAttribute('aria-label', `What is ${heading.textContent}?`);
      btn.setAttribute('aria-expanded', 'false');
      const pop = el('p', 'body help-pop', lines[name]);
      pop.id = `help-${name}`;
      pop.hidden = true;
      btn.setAttribute('aria-controls', pop.id);
      const h = { btn, pop };
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = pop.hidden;
        if (openHelp && openHelp !== h) setHelp(openHelp, false);
        setHelp(h, on);
      });
      wrap.append(btn, pop);
      heading.after(wrap);
    });
    document.addEventListener('click', (e) => {
      if (openHelp && !openHelp.pop.contains(e.target)) setHelp(openHelp, false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openHelp && !ui) { const b = openHelp.btn; setHelp(openHelp, false); b.focus(); }
    });
  }

  // Only a bare first visit: not a shared link, not a crawler or test
  // browser, not a TV, and only where "seen" can be remembered.
  function maybeStart() {
    if (!cfg || ui) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get('tour') === '1') { open(true); return; }
    if (seen() || !storageWorks()) return;
    if (window.location.hash || q.get('view')) return;
    if (navigator.webdriver || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;
    if (document.documentElement.classList.contains('tv') || document.hidden) return;
    setTimeout(() => { if (!ui && !seen()) open(true); }, 900);
  }

  function start() { if (cfg && !ui) open(false); }

  /* ---------------- Opening and closing ---------------- */

  function open(withWelcome) {
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    startView = (document.querySelector('.view:not([hidden])') || {}).id || 'view-home';
    startView = startView.replace('view-', '');
    const spot = el('div', 'tour-spot');
    spot.setAttribute('aria-hidden', 'true');
    const card = el('div', 'tour-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'tour-title');
    const body = el('div', 'tour-body');
    body.setAttribute('aria-live', 'polite');
    body.setAttribute('aria-atomic', 'true');
    const count = el('p', 'caption tour-count');
    const title = el('h2', 'section-header tour-title'); title.id = 'tour-title';
    const text = el('p', 'body tour-text');
    body.append(count, title, text);
    const actions = el('div', 'tour-actions');
    const skip = el('button', 'btn btn-ghost btn-small tour-skip', 'Skip the tour'); skip.type = 'button';
    const back = el('button', 'btn btn-ghost', 'Back'); back.type = 'button';
    const next = el('button', 'btn btn-primary', 'Next'); next.type = 'button';
    const right = el('div', 'tour-nav'); right.append(back, next);
    actions.append(skip, right);
    card.append(body, actions);
    document.body.append(spot, card);
    ui = { spot, card, count, title, text, skip, back, next };

    // A tap on the card is not an "outside tap" for the phone menu's own
    // close-on-outside-click, which would shut the sidebar a step is showing.
    card.addEventListener('click', (e) => e.stopPropagation());
    skip.addEventListener('click', () => close('skipped'));
    back.addEventListener('click', () => go(index - 1));
    next.addEventListener('click', () => { if (index >= cfg.data.steps.length) close('done'); else go(index + 1); });
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', reposition);
    document.addEventListener('scroll', reposition, true);
    const app = document.getElementById('app-screen');
    if (app) app.inert = true;      // the page behind cannot be tabbed into or clicked
    go(withWelcome ? -1 : 0);
  }

  function close(state) {
    if (!ui) return;
    remember(state);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', reposition);
    document.removeEventListener('scroll', reposition, true);
    ui.spot.remove(); ui.card.remove(); ui = null; index = -1;
    const app = document.getElementById('app-screen');
    if (app) app.inert = false;
    cfg.menu(false);
    Promise.resolve(cfg.go(startView)).then(() => {
      const target = opener && document.contains(opener) ? opener : document.querySelector('.view:not([hidden]) .view-heading');
      if (target) { if (!target.matches('button, a, input, select, textarea')) target.tabIndex = -1; target.focus({ preventScroll: true }); }
    });
  }

  function onKey(e) {
    if (!ui) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close('skipped'); return; }
    if (e.key === 'Tab') {
      const items = [...ui.card.querySelectorAll('button')].filter((b) => !b.hidden);
      const first = items[0], last = items[items.length - 1];
      if (!ui.card.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key === 'ArrowRight' && !ui.next.hidden) { e.preventDefault(); ui.next.click(); }
    if (e.key === 'ArrowLeft' && !ui.back.hidden) { e.preventDefault(); ui.back.click(); }
  }

  /* ---------------- Steps ---------------- */

  // index -1 is the welcome card, 0..n-1 are the steps, n is the closing card.
  async function go(i) {
    if (!ui || busy) return;
    const steps = cfg.data.steps;
    if (i < -1 || i > steps.length) return;
    busy = true;
    index = i;
    const narrow = window.matchMedia(NARROW).matches;
    ui.card.classList.add('is-moving');
    ui.spot.classList.add('is-hidden');
    let step = null;
    let message;
    if (i === -1) message = cfg.data.welcome;
    else if (i === steps.length) message = cfg.data.done;
    else { step = steps[i]; message = step; }

    if (step) {
      await cfg.go(step.view);
      cfg.menu(false);
      if (narrow && step.sidebar) { cfg.menu(true); await sleep(reduced() ? 0 : 260); }
    } else {
      cfg.menu(false);
    }
    if (!ui) { busy = false; return; }

    ui.count.textContent = step ? `Step ${i + 1} of ${steps.length}` : '';
    ui.count.hidden = !step;
    ui.title.textContent = message.title;
    ui.text.textContent = message.text;
    ui.back.hidden = i <= 0;
    ui.skip.hidden = i === steps.length;
    ui.next.textContent = i === -1 ? 'Guide me' : i === steps.length ? 'Done' : 'Next';
    if (i === -1) { ui.skip.textContent = 'Skip the tour'; }
    target = step ? findTarget(step, narrow) : null;
    place(target);
    ui.card.classList.remove('is-moving');
    ui.card.classList.remove('is-in'); void ui.card.offsetWidth; ui.card.classList.add('is-in');
    ui.next.focus({ preventScroll: true });
    if (typeof Haptics !== 'undefined') Haptics.selection();
    busy = false;
  }

  let target = null;
  function findTarget(step, narrow) {
    const sel = narrow && step.phoneTarget ? step.phoneTarget : step.target;
    const node = sel ? document.querySelector(sel) : null;
    if (node && node.getBoundingClientRect().width > 0) return node;
    return null;
  }

  function reposition() { if (ui && !busy) place(target); }

  function place(node) {
    const { spot, card } = ui;
    const vw = window.innerWidth, vh = window.innerHeight, m = 12, gap = 14;
    card.style.left = card.style.top = card.style.right = card.style.bottom = '';
    if (!node) {
      spot.className = 'tour-spot is-scrim';
      spot.style.cssText = '';
      card.style.left = `${Math.max(m, (vw - card.offsetWidth) / 2)}px`;
      card.style.top = `${Math.max(m, (vh - card.offsetHeight) / 2)}px`;
      return;
    }
    node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = node.getBoundingClientRect();
    const pad = 6;
    spot.className = 'tour-spot';
    spot.style.left = `${r.left - pad}px`; spot.style.top = `${r.top - pad}px`;
    spot.style.width = `${r.width + pad * 2}px`; spot.style.height = `${r.height + pad * 2}px`;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const clampY = (y) => Math.min(Math.max(m, y), vh - ch - m);
    const clampX = (x) => Math.min(Math.max(m, x), vw - cw - m);
    if (window.matchMedia(NARROW).matches) {
      // Phones: a sheet at the bottom, or at the top when the target is down there.
      card.style.left = `${m}px`; card.style.right = `${m}px`;
      if (r.bottom > vh - ch - m * 2) card.style.top = `${m}px`; else card.style.bottom = `${m}px`;
      return;
    }
    if (r.right + gap + cw + m <= vw) { card.style.left = `${r.right + pad + gap}px`; card.style.top = `${clampY(r.top + r.height / 2 - ch / 2)}px`; }
    else if (r.bottom + gap + ch + m <= vh) { card.style.left = `${clampX(r.left)}px`; card.style.top = `${r.bottom + pad + gap}px`; }
    else if (r.top - gap - ch - m >= 0) { card.style.left = `${clampX(r.left)}px`; card.style.top = `${r.top - pad - gap - ch}px`; }
    else { card.style.left = `${clampX(vw - cw - m)}px`; card.style.top = `${vh - ch - m}px`; }
  }

  return Object.freeze({ init, maybeStart, start });
})();
