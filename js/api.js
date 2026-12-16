/**
 * Every fetch goes through this module; views and app.js never call fetch()
 * directly. Usage: const data = await API.get('/endpoint', { param: 'value' });
 */
const API = (() => {
  'use strict';

  async function get(endpoint, params = {}, init) {
    const url = new URL(endpoint, window.location.href);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, v);
    });
    const resp = await fetch(url, init);
    if (!resp.ok) throw new Error(`API ${resp.status}: ${resp.statusText}`);
    return resp.json();
  }

  // The ?v= tag index.html put on this script; reused so data/ busts the
  // browser cache together with the code.
  const ASSET_VERSION = typeof document !== 'undefined' && document.currentScript
    ? new URL(/** @type {HTMLScriptElement} */ (document.currentScript).src).searchParams.get('v')
    : null;

  // Static data shipped with the site; no applicant data goes out.
  const data = (file) => () => get(file, { v: ASSET_VERSION });

  // GitHub Pages lets browsers reuse index.html for ten minutes, so a visit
  // right after a deploy can run the previous version. version.json is
  // fetched past every cache and compared with the version this page loaded.
  const getLatestVersion = async () => (await get('version.json', { t: Date.now() }, { cache: 'no-store' })).v;

  return Object.freeze({
    get,
    getPathways: data('data/pathways.json'),
    getLatestVersion,
    getCatalog: data('data/catalog/catalog-2026.v411.json'),
    getCalendar: data('data/catalog/calendar.json'),
    getRotation: data('data/catalog/rotation.json'),
    getFaq: data('data/catalog/faq.json'),
    getScholarships: data('data/catalog/scholarships.json'),
    getScholarshipSites: data('data/catalog/scholarship-sites.json'),
    getAdmissions: data('data/catalog/admissions.json'),
    getStayOnTrack: data('data/catalog/stay-on-track.json'),
    getCosts: data('data/catalog/costs.json'),
    getGlossary: data('data/catalog/glossary.json'),
    version: ASSET_VERSION,
  });
})();

// Share: the Web Share API, or the link copied to the clipboard without it.
async function shareTarget({ title, text, url }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;   // user canceled, not an error
    }
  }
  await navigator.clipboard.writeText(url);
}
