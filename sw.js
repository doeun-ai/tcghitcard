// 앱 화면은 항상 새 것이 있는지 확인해서 받고(폰에 남은 예전 화면을 그냥 쓰지 않음), 인터넷이 없을 때만 폰에 저장해 둔 화면을 씁니다. 기록과 사진은 여기 저장하지 않습니다.
const C = 'pk-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pk-app') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), mine = u.origin === location.origin, font = u.host === 'cdn.jsdelivr.net';
  if (e.request.method !== 'GET' || !(mine || font)) return;
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); } return r; };
  const first = font || u.pathname.endsWith('/cards.json');
  e.respondWith(first
    ? caches.match(e.request).then(h => h || fetch(e.request).then(keep))
    : fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' })).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./'))));
});
