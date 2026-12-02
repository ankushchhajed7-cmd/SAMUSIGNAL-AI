/* SAMUSIGNAL AI — service worker. App shell cache; data (Firebase / TwelveData / Gemini) kabhi cache nahi. */
const VERSION = '1.42.0';
const CACHE = 'sai-' + VERSION;
const SHELL = ['./', 'index.html', 'manifest.json', 'src/app.js', 'src/engine.js', 'src/data.js', 'src/symbols.js', 'src/bridge.js', 'src/ai.js', 'src/flow.js',
  'news.html', 'src/news.js', 'src/newsrules.js', 'src/newsbrief.js',   /* v1.17.1: NEWS page bhi offline */
  'src/candlerules.js',
  'sentinel.html', 'src/sentinel.js', 'src/sentinelrules.js',
  'decide.html', 'src/decide.js', 'src/deciderules.js', 'src/s6paper.js',
  'copy.html', 'src/copy.js', 'src/copyrules.js',                                        /* v1.42.0: 🔁 COPY TRADING page */                  /* v1.39.0: 🎯 BUY YA SELL? page */
             /* v1.37.0: FX SENTINEL page */                                               /* v1.36.0: Candle page hataya; candlerules sirf VPS scanner ke liye */
  'vendor/lightweight-charts-4.2.0.js', 'icon-192.png', 'icon-512.png', 'favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(u.origin !== location.origin || e.request.method !== 'GET') return;
  /* v1.9.6: browser ka 10-min HTTP cache chhodo — har baar server se pucho (naya version turant) */
  e.respondWith(fetch(u.href, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r }).catch(() => caches.match(e.request)));
});
