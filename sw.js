/**
 * ATLAS offline copy.
 *
 * Registered as sw.js?v=<version> (js/app.js), so each deploy installs a
 * fresh cache named after its version and deletes the old ones.
 *   Pages (navigations)  network first, so a deploy shows at once; the
 *                        cached page when offline. A screen's own folder
 *                        (/cost/) offline goes to the app at ?view=cost.
 *   version.json         network only (the update check must be live)
 *   Everything else      cache first: every asset URL carries ?v=, so a
 *                        cached copy is never stale for that version
 * Same-origin GET requests only. A service worker cannot read
 * localStorage, and it sends nothing anywhere.
 */
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = `atlas-${VERSION}`;
// Data files the app fetches through js/api.js (each with ?v=<version>).
const DATA = [
  'data/pathways.json',
  'data/catalog/catalog-2026.v411.json',
  'data/catalog/calendar.json',
  'data/catalog/rotation.json',
  'data/catalog/faq.json',
  'data/catalog/scholarships.json',
  'data/catalog/scholarship-sites.json',
  'data/catalog/admissions.json',
  'data/catalog/stay-on-track.json',
  'data/catalog/costs.json',
  'data/catalog/glossary.json',
];
// The icons the manifest and the page name; same version-free URLs they use.
const ICONS = [
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Precache what this version's page asks for: every ?v= asset it names.
    const page = await fetch('./', { cache: 'no-store' });
    const html = await page.clone().text();
    const assets = [...new Set([...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map((m) => m[1]))];
    await cache.put('./', page);
    // Data is fetched under the version of the page cached with it, which an
    // old page registering this worker right after a deploy may not share.
    const pageVersion = (assets[0] && new URL(assets[0], self.location.href).searchParams.get('v')) || VERSION;
    // On Save-Data the data list is skipped; each file is cached when a view uses it.
    const saveData = self.navigator && self.navigator.connection && self.navigator.connection.saveData;
    // addAll rejects duplicates (the preloaded pathways.json is in both).
    await cache.addAll([...new Set([...assets, ...(saveData ? [] : DATA.map((d) => `${d}?v=${pageVersion}`)), 'manifest.json', ...ICONS])]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('atlas-') && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.json')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        // Only the app page is the offline copy; a screen's static page (cost/) just redirects.
        if (fresh.ok && url.pathname === new URL('./', self.location.href).pathname) (await caches.open(CACHE)).put('./', fresh.clone());
        return fresh;
      } catch (e) {
        // A screen's static page is not cached; its relative css/ and js/ paths would miss. Send it to the app, keeping the query as the page's own redirect does.
        const base = new URL('./', self.location.href);
        const folder = url.pathname.startsWith(base.pathname) ? url.pathname.slice(base.pathname.length).replace(/(^|\/)index\.html$/, '').replace(/\/$/, '') : '';
        if (/^[a-z]+$/.test(folder)) return Response.redirect(`${base.href}?view=${folder}${url.search ? `&${url.search.slice(1)}` : ''}`, 302);
        return (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && url.searchParams.has('v')) (await caches.open(CACHE)).put(req, res.clone());
    return res;
  })());
});
