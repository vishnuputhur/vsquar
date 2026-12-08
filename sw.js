// sw.js - V² Finance PWA
const CACHE_NAME = 'vsquar-v12.7'; // മാറ്റങ്ങൾ വരുത്തുമ്പോൾ വെർഷൻ നമ്പർ കൂട്ടുക

const urlsToCache = [
  './',
  './index.html',
  './capital.html',
  './manifest.json',
  './icon-192.png'
];

// Install: Cache core files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

// Listen for 'skipWaiting' message from index.html
self.addEventListener('message', event => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});

// Activate: Delete old caches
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
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network-First for app files, ignore Firebase/API calls
self.addEventListener('fetch', event => {
  const url = event.request.url;

  // 1. Firebase, Firestore, അല്ലെങ്കിൽ POST റിക്വസ്റ്റുകൾ ഒഴിവാക്കുക
  if (
    event.request.method !== 'GET' ||
    url.includes('firestore.googleapis.com') ||
    url.includes('firebase') ||
    url.includes('gstatic.com')
  ) {
    return;
  }

  // 2. Network-First: ആദ്യം ഇന്റർനെറ്റിൽ നിന്ന് പുതിയ ഫയൽ എടുക്കും, ഇല്ലെങ്കിൽ മാത്രം Cache-ൽ നിന്ന്
  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
