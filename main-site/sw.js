// Bump on every deploy that changes anything this worker serves. The browser
// compares this file byte for byte, so an unchanged version means no update
// and no "new version is ready" bar, however much else has moved.
const VERSION = 8;
const CACHE = `sgchn-dict-v${VERSION}`;

const ASSETS = [
  "/",
  "/index.html",
  "/css/liquid-glass.css",
  "/css/theme.css",
  "/style.css",
  "/js/icons.js",
  "/js/ui.js",
  "/js/theme.js",
  "/js/update.js",
  "/js/glass.js",
  "/js/glass-blobs.js",
  "/js/glass-page.js",
  "/script.js",
  "/SGCD-main.png",
  "/favicon.ico",
  "/manifest.json"
];

// No skipWaiting() here and no clients.claim() in activate. A new version
// installs and then waits until the reader presses Reload in the update bar
// (js/update.js), so a page never ends up running old JS against new assets.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      )
    )
  );
});

self.addEventListener("message", (event) => {
  const type = typeof event.data === "string" ? event.data : event.data?.type;

  // The only place either of these is ever called.
  if (type === "skip-waiting") {
    event.waitUntil(self.skipWaiting().then(() => self.clients.claim()));
  }
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Don't cache API calls
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request));
    return;
  }

  // Cache first, for every request including a normal refresh. New versions
  // arrive whole, through a new worker and the update bar, rather than a
  // refresh pulling fresh HTML over this version's cached JS and CSS.
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const toCache = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, toCache));
        return response;
      });
    })
  );
});
