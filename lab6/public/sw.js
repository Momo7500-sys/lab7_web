const CACHE_NAME = "historian-pwa-v1";
const ASSETS_TO_CACHE = new Array(
    "/",
    "/index.html",
    "/about.html",
    "/style.css",
    "/jscript.js",
    "/manifest.json"
);

// Установка Service Worker и кеширование статики
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Активация и удаление старого кеша
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            );
        })
    );
});

// Перехват запросов: сначала сеть, при отсутствии интернета — кеш
self.addEventListener("fetch", (event) => {
    event.respondWith(
        fetch(event.request).catch(() => caches.match(event.request))
    );
});