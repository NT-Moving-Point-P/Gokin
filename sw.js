// 自動で作るファイル（scripts/build-sw.mjs）。手で書き換えない
const VERSION = "d5e746e37e9c";
const CACHE = 'gokin-' + VERSION;
const FILES = [
  "./",
  "./assets/index-BsAOppcO.css",
  "./assets/index-Cd1wwXuf.js",
  "./assets/topics-b81XmVDp.json",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./index.html",
  "./manifest.webmanifest"
];

// 入れるとき：全部のファイルを保存場所に入れてから、すぐに新しい版にする
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// 新しい版になったら、古い版の保存場所を消す
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gokin-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 読み込み：保存場所にあればそれを使う（ネットにつながっていなくても動く）。なければネットから
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      if (request.mode === 'navigate') {
        const index = await cache.match('./index.html');
        if (index) return index;
      }
      return fetch(request);
    }),
  );
});
