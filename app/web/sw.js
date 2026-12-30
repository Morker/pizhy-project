// Keeps the whole app on the device, so it opens without signal. tool/build_web.js fills in the version and the file list.
const VERSION = '__VERSION__', FILES = __FILES__, CACHE = 'pizhy-' + VERSION;
// Flutter picks one of two drawing engines; the page says which one this browser uses
const dir = 'canvaskit/' + (new URL(location).searchParams.get('engine') === 'chromium/' ? 'chromium/' : '');
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...FILES, dir + 'canvaskit.js', dir + 'canvaskit.wasm'].map(f => new Request(f, { cache: 'reload' }))))));
// a new version takes over once every open Pizhy page is closed, so one page never mixes two versions
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pizhy-') && n !== CACHE).map(n => caches.delete(n))))));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
