const CACHE_NAME = 'pet-life-shell-v14';
const APP_SHELL = [
  './', './index.html', './style.css', './manifest.webmanifest', './pwa.js',
  './config.js', './supabase.js', './game.js', './achievements.js',
  './collection.js', './museum.js', './online.js', './account.js', './friends.js',
  './talk.js', './diary.js', './snack.js', './streak.js', './chest.js',
  './tournament.js', './explore-art.js', './explore-art2.js',
  './explore-maps.js', './exploration.js', './exploration-quests.js', './explore-battle.js', './npc-art.js', './enemies.js', './icon-192.png', './icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    const fresh = fetch(request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
