const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function main() {
  const listeners = {};
  const stores = new Map([
    ['lidabenshi-static-old', new Map()],
    ['another-app', new Map()],
  ]);
  const origin = 'https://example.test/app/';
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name),
    open: async name => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        addAll: async urls => {
          for (const url of urls) store.set(url, `cached:${url}`);
        },
        match: async request =>
          store.get(typeof request === 'string' ? request : request.url),
      };
    },
  };
  let claimed = false;
  let skipped = 0;
  const script = fs
    .readFileSync('public/sw.js', 'utf8')
    .replace('__BUILD_VERSION__', 'test')
    .replace(
      '__PRECACHE_ASSETS__',
      JSON.stringify(['./index.html', './assets/app.js']),
    );
  vm.runInNewContext(script, {
    URL,
    caches,
    fetch: async () => {
      throw new Error('offline');
    },
    self: {
      registration: { scope: origin },
      addEventListener: (name, callback) => {
        listeners[name] = callback;
      },
      skipWaiting: async () => { skipped++; },
      clients: {
        claim: async () => {
          claimed = true;
        },
      },
    },
  });
  const lifecycle = async name => {
    let pending;
    listeners[name]({
      waitUntil: promise => {
        pending = promise;
      },
    });
    await pending;
  };
  await lifecycle('install');
  assert.equal(skipped, 0, '安装后等待用户选择，不提前启用新版');
  listeners.message({ data: { type: 'IGNORED' }, waitUntil: () => assert.fail('无关消息') });
  let requested;
  listeners.message({ data: { type: 'SKIP_WAITING' }, waitUntil: value => { requested = value; } });
  await requested;
  assert.equal(skipped, 1, '点击刷新后启用新版');
  await lifecycle('activate');
  assert(claimed);
  assert(!stores.has('lidabenshi-static-old'));
  assert(stores.has('another-app'));
  async function request(url, mode = 'cors', method = 'GET') {
    let response;
    listeners.fetch({
      request: { url, mode, method },
      respondWith: promise => {
        response = promise;
      },
    });
    return response;
  }
  assert.equal(
    await request(`${origin}#/members`, 'navigate'),
    `cached:${origin}index.html`,
  );
  assert.equal(
    await request(`${origin}assets/app.js`),
    `cached:${origin}assets/app.js`,
  );
  assert.equal(await request('https://third-party.test/avatar.jpg'), undefined);
  assert.equal(await request(`${origin}api/model`), undefined);
  assert.equal(await request(`${origin}uploaded.json`), undefined);
  assert.equal(
    await request(`${origin}assets/app.js`, 'cors', 'POST'),
    undefined,
  );
  console.log(
    'Service Worker 验证通过：离线导航回退、静态资源命中、子目录支持、旧缓存清理与请求边界。',
  );
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
