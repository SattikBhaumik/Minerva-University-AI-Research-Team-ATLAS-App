/**
 * SavedPaths: pathways a visitor saved, kept in this browser only.
 *
 * ATLAS never sends applicant data anywhere: saved paths live in
 * localStorage on this device and nowhere else. Every access is wrapped,
 * because storage can be blocked (private windows, cleared site data);
 * then the list is simply empty and saving reports that it failed.
 *
 * Entry: { id, role, path: [option ids], name, savedAt (ISO date), renamed?,
 *          rank? ('main' | 'alt'), ifThen? { obstacle, action, date } }
 */
const SavedPaths = (() => {
  'use strict';

  const KEY = 'atlas_saved_paths';
  const MAX_NAME = 80;
  const MAX_IF = 200;
  const RANKS = ['main', 'alt'];
  // Browsers do not report the localStorage limit. Chrome, Edge, Firefox
  // and Safari all allow about 5 MB per site, so estimate with 5,000,000
  // characters. The site is sattikbhaumik.github.io, shared by every
  // GitHub Pages project there, so usage counts every key, not just ours.
  const LIMIT_CHARS = 5000000;
  const TYPICAL_PLAN_CHARS = 230;

  /**
   * One saved plan, as stored under atlas_saved_paths and written to backups.
   * @typedef {object} SavedPlan
   * @property {string} id
   * @property {string} role  'applicant' or 'minervan' (path[0])
   * @property {string[]} path  the explorer's choices, the same as the #path= link
   * @property {string} name
   * @property {string} savedAt  ISO date and time
   * @property {boolean} [renamed]  the visitor chose the name, so re-saves keep it
   * @property {'main' | 'alt'} [rank]
   * @property {{ obstacle?: string, action?: string, date?: string }} [ifThen]
   */

  /** @returns {SavedPlan[]} */
  function list() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((e) => e && Array.isArray(e.path) && e.path.length) : [];
    } catch (e) {
      return [];
    }
  }

  /** @param {SavedPlan[]} entries */
  function write(entries) {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Saving the same path again refreshes its date instead of duplicating it.
  /** @param {string[]} path @param {string} name */
  function save(path, name) {
    const entries = list();
    const key = path.join('.');
    const now = new Date().toISOString();
    const existing = entries.find((e) => e.path.join('.') === key);
    if (existing) {
      existing.savedAt = now;
      if (!existing.renamed) existing.name = name;
    } else {
      entries.unshift({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, role: path[0], path, name, savedAt: now });
    }
    entries.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return write(entries);
  }

  // A blank name keeps the old one; a name the person chose survives re-saves.
  function rename(id, name) {
    const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    const entries = list();
    const entry = entries.find((e) => e.id === id);
    if (!entry || !clean) return false;
    entry.name = clean;
    entry.renamed = true;
    return write(entries);
  }

  function remove(id) {
    return write(list().filter((e) => e.id !== id));
  }

  // One main plan and up to two alternatives; a new main replaces the old one.
  function setRank(id, rank) {
    if (rank && !RANKS.includes(rank)) return false;
    const entries = list();
    const entry = entries.find((e) => e.id === id);
    if (!entry) return false;
    if (rank === 'alt' && entry.rank !== 'alt' && entries.filter((e) => e.rank === 'alt').length >= 2) return false;
    if (rank === 'main') entries.forEach((e) => { if (e.rank === 'main') delete e.rank; });
    if (rank) entry.rank = rank; else delete entry.rank;
    return write(entries);
  }

  // Main, then alternatives, then the rest, each in saved order.
  const byRank = (plans) => [...plans.filter((p) => p.rank === 'main'), ...plans.filter((p) => p.rank === 'alt'), ...plans.filter((p) => !RANKS.includes(p.rank))];

  // The visitor's if-then step, in their own words; null when it is all empty.
  function cleanIfThen(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    const text = (x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, MAX_IF);
    const out = { obstacle: text(v.obstacle), action: text(v.action), date: /^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : '' };
    return out.obstacle || out.action || out.date ? out : null;
  }
  function setIfThen(id, value) {
    const entries = list();
    const entry = entries.find((e) => e.id === id);
    if (!entry) return false;
    const clean = cleanIfThen(value);
    if (clean) entry.ifThen = clean; else delete entry.ifThen;
    return write(entries);
  }

  // The explorer's own #path= link: the choices and nothing else (owner, D7).
  const shareLink = (entry, base) => `${base}#path=${entry.path.map(encodeURIComponent).join('.')}`;

  // Room left, as plans: free characters / the average size of a saved plan.
  function usage() {
    try {
      let used = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        used += k.length + (localStorage.getItem(k) || '').length;
      }
      const entries = list();
      const ours = (localStorage.getItem(KEY) || '').length;
      const perPlan = entries.length ? Math.max(TYPICAL_PLAN_CHARS, Math.ceil(ours / entries.length)) : TYPICAL_PLAN_CHARS;
      const freeChars = Math.max(0, LIMIT_CHARS - used);
      return { available: true, count: entries.length, usedChars: used, freeChars, plansLeft: Math.floor(freeChars / perPlan) };
    } catch (e) {
      return { available: false, count: 0, usedChars: 0, freeChars: 0, plansLeft: 0 };
    }
  }

  // Restore from a backup file: only well-formed entries, merged by path
  // (an existing plan keeps its name), so restoring twice adds nothing.
  function importAll(entries) {
    if (!Array.isArray(entries)) return { added: 0, ok: false };
    const current = list();
    const known = new Set(current.map((e) => e.path.join('.')));
    let added = 0;
    // A rank or if-then from the file fills only what this browser lacks.
    const merge = (entry, e) => {
      const it = cleanIfThen(e.ifThen);
      if (it && !entry.ifThen) entry.ifThen = it;
      const room = e.rank === 'main' ? !current.some((x) => x.rank === 'main') : current.filter((x) => x.rank === 'alt').length < 2;
      if (RANKS.includes(e.rank) && !entry.rank && room) entry.rank = e.rank;
    };
    entries.forEach((e) => {
      const valid = e && Array.isArray(e.path) && e.path.length && e.path.every((x) => typeof x === 'string' && /^[\w-]+$/.test(x))
        && typeof e.name === 'string' && ['applicant', 'minervan'].includes(e.path[0]);
      if (!valid) return;
      if (known.has(e.path.join('.'))) { const mine = current.find((x) => x.path.join('.') === e.path.join('.')); if (mine) merge(mine, e); return; }
      known.add(e.path.join('.'));
      const entry = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, role: e.path[0], path: e.path,
        name: e.name.slice(0, MAX_NAME), savedAt: typeof e.savedAt === 'string' ? e.savedAt : new Date().toISOString(), renamed: Boolean(e.renamed),
      };
      merge(entry, e);
      current.push(entry);
      added++;
    });
    current.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return { added, ok: write(current) };
  }

  return Object.freeze({ list, save, rename, remove, setRank, byRank, setIfThen, shareLink, usage, importAll, KEY, MAX_NAME, MAX_IF, LIMIT_CHARS });
})();

if (typeof module !== 'undefined') module.exports = SavedPaths;
