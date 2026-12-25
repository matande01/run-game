// Network first (so a new version shows up right away), cached copy when offline.
// The cache prefix is unique per game: all the games share one origin, and brain-game deletes every 'gtb-*' cache but its own.
const PRE = 'rungame-', CACHE = PRE + 'v1';
const FILES = ["./", "art.js", "clips.js", "core.js", "creatures.js", "game.js", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "kit.css", "manifest.webmanifest", "track.js"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)).catch(() => {}); } return r; };
  if (e.request.url.includes('/audio/')) e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(m => m || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
