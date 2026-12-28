/* Service Worker — Dimple Singh | Nagarsevak · Ward 10
 * Versioned offline application shell & revisioned public bundle precaching.
 * SECURITY: NEVER caches /admin, /api/*, auth, or civic PII endpoints.
 */
const APP_VERSION = 'ds-ward10-v3.3.0';
const STATIC_CACHE = `${APP_VERSION}-static`;
const RUNTIME_CACHE = `${APP_VERSION}-runtime`;

// Lean core shell for instant cold install; gallery/flow/theme photos cache lazily on first view.
const BASE_PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/favicon-32.png',
  '/favicon-16.png',
  '/apple-touch-icon.png',
  '/branding/BJP_Original_Logo.svg',
  '/fonts/Eczar-Bold.ttf',
  '/fonts/NotoSansDevanagari-Regular.ttf',
  '/fonts/NotoSansDevanagari-Bold.ttf',
  '/assets/portrait.webp',
  '/assets/bead.webp',
  '/assets/shrine.jpg',
  '/assets/shrine-mobile.jpg',
];

const SENSITIVE_PATH_PATTERNS = [
  /^\/admin(\/|$)/i,
  /^\/api(\/|$)/i,
  /^\/__\/auth(\/|$)/i,
];

function isSensitiveRequest(url) {
  return SENSITIVE_PATH_PATTERNS.some((re) => re.test(url.pathname));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      let dynamicUrls = [];
      try {
        const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.urls)) {
            dynamicUrls = data.urls.filter(
              (u) =>
                typeof u === 'string' &&
                u.startsWith('/') &&
                !/admin|RudrakshaMala3D/i.test(u)
            );
          }
        }
      } catch {
        // Safe in dev mode when precache-manifest.json is absent
      }
      const allUrls = Array.from(new Set([...BASE_PRECACHE_URLS, ...dynamicUrls]));
      await Promise.allSettled(
        allUrls.map((url) => cache.add(url).catch(() => undefined))
      );
    })
  );
  if (!self.registration.active) {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: APP_VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.origin === self.location.origin && isSensitiveRequest(url)) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              offline: true,
              message: 'Network required for secure civic/admin access.',
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          )
      )
    );
    return;
  }

  if (url.hostname.endsWith('googleapis.com') && !url.hostname.startsWith('fonts.')) {
    return;
  }

  // SPA navigation: Network-first, fallback to cached app shell
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !isSensitiveRequest(url)) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match('/index.html');
          if (cached) return cached;
          return new Response(
            '<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dimple Singh | Nagarsevak · Ward 10</title><style>body{font-family:sans-serif;background:#071E35;color:#FFF7DD;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px}</style></head><body><div><h1>ऑफ़लाइन मोड</h1><p>इंटरनेट कनेक्शन उपलब्ध नहीं है। कृपया पुन: प्रयास करें।</p></div></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // Public same-origin static assets & fonts: Stale-while-revalidate
  if (url.origin === self.location.origin) {
    const isStaticAsset =
      /\.(js|mjs|css|webp|png|jpg|jpeg|svg|ico|ttf|woff2?|webmanifest|json)$/i.test(url.pathname) ||
      url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/images/') ||
      url.pathname.startsWith('/icons/') ||
      url.pathname.startsWith('/branding/');

    if (isStaticAsset && !/admin|precache-manifest/i.test(url.pathname)) {
      const isImmutable =
        (url.pathname.startsWith('/assets/') && /\.(js|mjs|css)$/i.test(url.pathname)) ||
        url.pathname.startsWith('/fonts/');

      // Cache-first for Vite-hashed JS/CSS & immutable fonts (zero redundant network round-trips)
      if (isImmutable) {
        event.respondWith(
          caches.match(request).then((cached) => {
            if (cached) return cached;
            return fetch(request).then((networkResponse) => {
              if (networkResponse.ok) {
                const copy = networkResponse.clone();
                caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
              }
              return networkResponse;
            });
          })
        );
        return;
      }

      event.respondWith(
        caches.open(RUNTIME_CACHE).then(async (cache) => {
          const cached =
            (await caches.match(request, { ignoreSearch: false })) ||
            (await cache.match(request));
          if (cached) {
            return cached;
          }
          return fetch(request)
            .then((networkResponse) => {
              if (networkResponse.ok) {
                cache.put(request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => cached);
        })
      );
    }
  }
});
