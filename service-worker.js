// Service Worker for Offline Functionality

const CACHE_NAME = 'college-website-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/dgs.html',
  '/dashboard.html',
  '/ai-bot.html',
  '/bca-general.html',
  '/bca-ai-ml.html',
  '/bca-cyber-security.html',
  '/style.css',
  '/script.js',
  '/ai-bot.js'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache if available
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
