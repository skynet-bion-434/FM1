const CACHE_NAME = 'findme-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/dashboard.html',
  '/friends.html',
  '/locations.html',
  '/memories.html',
  '/profile.html',
  '/room-detail.html',
  '/search.html',
  '/css/style.css',
  '/css/dashboard.css',
  '/css/friends.css',
  '/css/locations.css',
  '/css/memories.css',
  '/css/profile.css',
  '/css/room-detail.css',
  '/css/search.css',
  '/js/main.js',
  '/js/dashboard.js',
  '/js/friends.js',
  '/js/locations.js',
  '/js/memories.js',
  '/js/profile.js',
  '/js/room-detail.js',
  '/js/search.js',
  '/assets/images/logo.svg'
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Activate event
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});