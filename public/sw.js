const STATIC_CACHE = "descubre-static-v3";
const CURRENT_CACHES = new Set([STATIC_CACHE]);

const IS_LOCALHOST =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !CURRENT_CACHES.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // En desarrollo no usamos caché para no interferir con HMR ni con cambios locales.
  if (IS_LOCALHOST) {
    event.respondWith(fetch(request));
    return;
  }

  // Los archivos de Next dentro de _next/static llevan hash en el nombre y son
  // inmutables. Es el único grupo para el que usamos cache-first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // HTML, API, imágenes públicas, manifest y el propio service worker quedan
  // fuera del caché. De esta manera un deploy nuevo no mezcla recursos viejos
  // con la versión actual del frontend.
  event.respondWith(fetch(request));
});

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);

  if (cached) return cached;

  const response = await fetch(request);

  if (response.ok) {
    await cache.put(request, response.clone());
  }

  return response;
}
