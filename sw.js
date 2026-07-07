/* ═══════════════════════════════════════════════════════════
   PharmaCI Service Worker — PWA Offline & Caching Strategy
   by Issiaka Dev — Tous droits réservés
   ═══════════════════════════════════════════════════════════ */

const CACHE_NAME = 'pharmaci-v1.0.0';
const STATIC_CACHE = 'pharmaci-static-v1';
const DYNAMIC_CACHE = 'pharmaci-dynamic-v1';

/* Resources to cache immediately on install */
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  'https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
];

/* ── INSTALL ── */
self.addEventListener('install', event => {
  console.log('[SW] Installing PharmaCI Service Worker...');
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      console.log('[SW] Pre-caching static assets');
      return cache.addAll(PRECACHE_URLS.map(url => {
        return new Request(url, { mode: 'cors' });
      })).catch(err => {
        console.warn('[SW] Some precache items failed:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

/* ── ACTIVATE ── */
self.addEventListener('activate', event => {
  console.log('[SW] Activating PharmaCI Service Worker...');
  event.waitUntil(
    Promise.all([
      /* Clean old caches */
      caches.keys().then(keys =>
        Promise.all(keys
          .filter(k => k !== STATIC_CACHE && k !== DYNAMIC_CACHE)
          .map(k => {
            console.log('[SW] Deleting old cache:', k);
            return caches.delete(k);
          })
        )
      ),
      /* Take control immediately */
      self.clients.claim()
    ])
  );
});

/* ── FETCH — Network-first for API, Cache-first for assets ── */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  /* Skip non-GET requests */
  if (request.method !== 'GET') return;

  /* Skip chrome-extension and dev requests */
  if (!url.protocol.startsWith('http')) return;

  /* Strategy: Cache-first for fonts & static assets */
  if (
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('cdnjs.cloudflare.com') ||
    request.destination === 'font' ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'image'
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  /* Strategy: Network-first for HTML pages */
  if (request.destination === 'document') {
    event.respondWith(networkFirst(request));
    return;
  }

  /* Default: Stale-while-revalidate */
  event.respondWith(staleWhileRevalidate(request));
});

/* ── Cache-First Strategy ── */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('Resource unavailable offline', { status: 503 });
  }
}

/* ── Network-First Strategy ── */
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return caches.match('/index.html'); /* Fallback to app shell */
  }
}

/* ── Stale-While-Revalidate Strategy ── */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request).then(response => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => cached);
  return cached || fetchPromise;
}

/* ── PUSH NOTIFICATIONS (Livraison updates) ── */
self.addEventListener('push', event => {
  if (!event.data) return;
  const data = event.data.json();
  const options = {
    body: data.body || 'Mise à jour de votre commande PharmaCI',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-72.png',
    vibrate: [100, 50, 100],
    data: { url: data.url || '/' },
    actions: [
      { action: 'view', title: '👁️ Voir', icon: '/icons/icon-96.png' },
      { action: 'close', title: '✕ Fermer' }
    ],
    tag: 'pharmaci-notification',
    requireInteraction: data.important || false
  };
  event.waitUntil(
    self.registration.showNotification(data.title || 'PharmaCI 🇨🇮', options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'view' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(clientList => {
          if (clientList.length > 0) {
            clientList[0].focus();
            clientList[0].navigate(event.notification.data.url);
          } else {
            clients.openWindow(event.notification.data.url);
          }
        })
    );
  }
});

/* ── BACKGROUND SYNC (Orders when offline) ── */
self.addEventListener('sync', event => {
  if (event.tag === 'pharmaci-order-sync') {
    event.waitUntil(syncPendingOrders());
  }
});

async function syncPendingOrders() {
  console.log('[SW] Syncing pending orders...');
  /* In production: read from IndexedDB and POST to API */
}
