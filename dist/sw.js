/* 构建时填充本地资源列表和版本；仅缓存本站静态文件，不缓存用户 JSON 或接口。 */
const VERSION = '172103ad0f48';
const CACHE = `lidabenshi-static-${VERSION}`;
const ASSETS = ["./assets/GroupCharts-D9Cz_bJE.css","./assets/GroupCharts-gQptRlmK.js","./assets/WorkbenchSettings-B0wkww95.css","./assets/WorkbenchSettings-BV-t53vY.js","./assets/corgi-DTQuv1CH.webp","./assets/corgi-support-BTf48NE-.webp","./assets/doubao-expressions-D0zMUenQ.webp","./assets/douyin-follow-CSKE_sA1.webp","./assets/groupPhotoBackdrop-BQDYluHO.webp","./assets/html2canvas.esm-QH1iLAAe.js","./assets/imageExportFooter-BXytdmnp.js","./assets/index-BO98csjZ.css","./assets/index-bv8N5akP.js","./assets/prompt-guide-download-CVphiN5M.webp","./assets/prompt-guide-send-ClZ1-E8K.webp","./assets/prompt-guide-website-BLmokIHI.webp","./corgi-favicon.ico","./favicon.ico","./index.html","./相亲相爱一家人.json"];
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
