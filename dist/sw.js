/* 构建时填充本地资源列表和版本；仅缓存本站静态文件，不缓存用户 JSON 或接口。 */
const VERSION = '05437030694e';
const CACHE = `lidabenshi-static-${VERSION}`;
const ASSETS = ["./assets/GroupCharts-BHjC9ONF.css","./assets/GroupCharts-DI7TZWMe.js","./assets/WorkbenchSettings-BgHc3ANl.css","./assets/WorkbenchSettings-DsTixR6u.js","./assets/codex-logo-bPU1Loyj.webp","./assets/corgi-DqvA9pGa.webp","./assets/corgi-support-B46YYF-S.webp","./assets/doubao-expressions-CiHb3VcQ.webp","./assets/douyin-follow-BdRCgVja.webp","./assets/index-B74724gx.js","./assets/index-CvxPYDxZ.css","./assets/prompt-guide-download-DU9z0Wa0.webp","./assets/prompt-guide-send-BgDfPxXp.webp","./assets/prompt-guide-website-DflghnSP.webp","./corgi-favicon.ico","./favicon.ico","./index.html","./大明王朝1566.json"];
const BASE = new URL('./', self.registration.scope);
const assetUrls = new Set(ASSETS.map(path => new URL(path, BASE).href));
const home = new URL('index.html', BASE).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...assetUrls])));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('lidabenshi-static-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin) return;
  if (request.mode === 'navigate' && url.pathname.startsWith(BASE.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(home)));
    return;
  }
  if (assetUrls.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
