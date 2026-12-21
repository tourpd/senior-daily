/* ═══════════════════════════════════════════════════════════
   에브리데이 포스트 — Service Worker
   · 방식: network-first (그물이 먼저). 화면·자료·CSS·JS는 늘 새것을 받습니다.
     그물이 끊겼을 때만 마지막으로 받아 둔 것을 내놓습니다(가벼운 오프라인 대비).
   · 그래서 예전 캐시에 묶이지 않습니다. 새 호·수정분은 바로 보입니다.
   · 캐시 이름에 판(버전)이 붙어 있어, 새 판이 뜨면 지난 판 캐시는 지웁니다.
   ═══════════════════════════════════════════════════════════ */

var VERSION = 'ep-v1-2026-12-21a';
var CACHE = VERSION;
var AUDIO_EXEMPT = '/audio/';   // 소리 파일은 오프라인 대비 목록에서 뺍니다(용량).

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all([
        '/senior-daily/',
        '/senior-daily/index.html',
        '/senior-daily/manifest.webmanifest?v=20261220a',
        '/senior-daily/icons/icon-192.png?v=20261220a'
      ].map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE && k.indexOf('ep-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function cacheable(request, response) {
  if (!response || response.status !== 200) return false;
  if (response.type === 'opaque' || response.type === 'opaqueredirect') return false;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.indexOf(AUDIO_EXEMPT) !== -1) return false;
  var len = parseInt(response.headers.get('content-length') || '0', 10);
  if (len > 2 * 1024 * 1024) return false;   // 너무 큰 파일(2MB 초과)은 담지 않습니다.
  return true;
}

function remember(request, response) {
  var copy = response.clone();
  caches.open(CACHE).then(function (cache) { cache.put(request, copy); }).catch(function () {});
}

function fromCache(request) {
  return caches.match(request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    if (request.mode === 'navigate') {
      return caches.match('/senior-daily/index.html', { ignoreSearch: true });
    }
    return undefined;
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   // 남의 서버(구글 폰트 등)는 손대지 않습니다.

  event.respondWith(
    fetch(request, { cache: 'no-cache' }).then(function (response) {
      if (cacheable(request, response)) remember(request, response);
      return response;
    }).catch(function () {
      return fromCache(request).then(function (hit) {
        if (hit) return hit;
        if (request.mode === 'navigate') {
          return new Response(
            '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>에브리데이 포스트 — 연결을 기다립니다</title>' +
            '<body style="margin:0;padding:2rem 1.2rem;background:#fff8ec;color:#2a231b;' +
            'font-family:Pretendard,\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif;line-height:1.7">' +
            '<h1 style="font-size:1.4rem;color:#c7462c">지금은 그물이 닿지 않습니다</h1>' +
            '<p>전화가 인터넷에 닿아 있는지 한 번 확인해 주시고, 잠시 뒤 다시 열어 주세요.</p>' +
            '<p><a href="/senior-daily/" style="font-size:1.1rem;font-weight:700;color:#c7462c">다시 열기</a></p>' +
            '</body>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
        return Response.error();
      });
    })
  );
});
