// مختبر السلحفاة — يعمل بدون إنترنت بعد أول فتح
const CACHE = "turtle-lab-v1";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "fonts/baloo-bhaijaan-2-arabic-600-normal.woff2",
  "fonts/baloo-bhaijaan-2-arabic-800-normal.woff2",
  "fonts/baloo-bhaijaan-2-latin-600-normal.woff2",
  "fonts/baloo-bhaijaan-2-latin-800-normal.woff2",
  "fonts/roboto-mono-latin-400-normal.woff2",
  "fonts/roboto-mono-latin-600-normal.woff2",
  "fonts/tajawal-arabic-400-normal.woff2",
  "fonts/tajawal-arabic-500-normal.woff2",
  "fonts/tajawal-arabic-700-normal.woff2",
  "fonts/tajawal-latin-400-normal.woff2",
  "fonts/tajawal-latin-500-normal.woff2",
  "fonts/tajawal-latin-700-normal.woff2"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k.startsWith("turtle-lab-") && k !== CACHE).map((k) => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// الصفحة: نجرب النت أولًا لنأخذ أحدث نسخة، وبدون نت نعرض المحفوظة
// الخطوط والصور: من المحفوظ مباشرة
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put("index.html", copy));
        return res;
      }).catch(() => caches.match("index.html"))
    );
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
