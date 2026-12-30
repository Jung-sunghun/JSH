/* 사무실1 회의실 — Service Worker
 * 네트워크 우선(network-first): 항상 최신 messages.json · index.html 을 받아오고,
 * 오프라인일 때만 캐시로 대신한다. GitHub API(api.github.com) 요청은 건드리지 않는다. */
/* v2 2026-12-30: 우클릭 메뉴(댓글·삭제) · 인라인 버튼 · reply_to 표시 — 캐시 이름 판올림 */
var CACHE = 'office1-lounge-v2';
var CORE = [
  './',
  './index.html',
  './manifest.json',
  './messages.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(CORE).catch(function () { return null; });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   /* GitHub API·외부 링크는 그대로 통과 */
  if (url.pathname.indexOf('/office1/lounge/') === -1 && url.href.indexOf(self.registration.scope) !== 0) return;

  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
