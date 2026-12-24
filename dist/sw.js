/* 构建时填充本地资源列表和版本；仅缓存本站静态文件，不缓存用户 JSON 或接口。 */
const VERSION = 'eb6fe1aab273';
const CACHE = `lidabenshi-static-${VERSION}`;
const ASSETS = ["./assets/GroupCharts-BHjC9ONF.css","./assets/GroupCharts-CYdf5ISt.js","./assets/WorkbenchSettings-B0wkww95.css","./assets/WorkbenchSettings-BsYNE61t.js","./assets/codex-logo-bPU1Loyj.webp","./assets/corgi-DqvA9pGa.webp","./assets/corgi-support-B46YYF-S.webp","./assets/doubao-expressions-CiHb3VcQ.webp","./assets/douyin-follow-BdRCgVja.webp","./assets/index-Cc20559l.css","./assets/index-wSG2Qf-8.js","./assets/paper-grain-BAiu-IMw.webp","./assets/prompt-guide-download-DU9z0Wa0.webp","./assets/prompt-guide-send-CRusH5UG.webp","./assets/prompt-guide-website-mAn4PeAj.webp","./corgi-favicon.ico","./favicon.ico","./index.html","./相亲相爱一家人.json"];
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
