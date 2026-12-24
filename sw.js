
const CACHE_NAME = "gyaan-sagar-v5";

const APP_FILES = [
  "/Gyaan-Sagar/",
  "/Gyaan-Sagar/index.html",
  "/Gyaan-Sagar/manifest.webmanifest"
];

// ऐप इंस्टॉल होने पर जरूरी फाइलें कैश करें
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        APP_FILES.map((file) => cache.add(file))
      );
    })
  );

  self.skipWaiting();
});

// पुराना कैश हटाकर नया कैश सक्रिय करें
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// इंटरनेट उपलब्ध हो तो नया पेज लें,
// इंटरनेट न हो तो कैश से ऐप खोलें
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put("/Gyaan-Sagar/index.html", copy)
          );
          return response;
        })
        .catch(async () => {
          return (
            await caches.match(event.request)
          ) || (
            await caches.match("/Gyaan-Sagar/index.html")
          );
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(event.request, copy)
          );
        }
        return response;
      });
    })
  );
});
