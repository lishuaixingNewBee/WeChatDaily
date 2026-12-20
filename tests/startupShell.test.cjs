const assert = require('node:assert/strict');
const vm = require('node:vm');
const { withStartupShell } = require('../scripts/startupShell.cjs');
const source =
  '<html><head><link rel="stylesheet" href="./app.css"></head><body><div id="root"></div></body></html>';
const html = withStartupShell(source);
assert(html.includes('id="startup-splash"'));
assert(html.includes('data:image/webp;base64,'));
assert(html.includes('media="print"'));
assert.equal(withStartupShell(html), html);
assert.equal(withStartupShell(html.replace('localStorage.getItem', 'sessionStorage.getItem')), html, '旧启动页改用持久保存的皮肤');
const bootstrap = html.match(
  /<script id="skin-bootstrap">([\s\S]*?)<\/script>/,
)[1];
for (const preference of [null, 'comic', 'glass', 'unknown', 'blocked']) {
  const classes = new Set();
  const root = {
    dataset: {},
    classList: {
      toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)),
    },
  };
  vm.runInNewContext(bootstrap, {
    localStorage: {
      getItem: key => {
        assert.equal(key, 'lidabenshi-skin');
        if (preference === 'blocked') throw new Error('disabled');
        return preference;
      },
    },
    document: { documentElement: root },
    get sessionStorage() { throw new Error('皮肤不应访问 sessionStorage'); },
  });
  assert.equal(root.dataset.skin, preference === 'comic' ? 'comic' : 'glass');
  assert.equal(classes.has('comic-theme'), preference === 'comic');
}
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const status = { textContent: '' };
const retry = { hidden: true };
const events = {};
const timers = new Map();
let exists = true;
let observed;
let disconnected = false;
vm.runInNewContext(script, {
  document: {
    getElementById: id =>
      id === 'startup-status'
        ? status
        : id === 'startup-retry'
          ? retry
          : id === 'startup-splash'
            ? exists
              ? {}
              : null
            : {},
  },
  window: {
    addEventListener: (name, callback) => {
      events[name] = callback;
    },
    removeEventListener: name => {
      delete events[name];
    },
  },
  setTimeout: (callback, ms) => {
    timers.set(ms, callback);
    return ms;
  },
  clearTimeout: id => {
    timers.delete(id);
  },
  MutationObserver: class {
    constructor(callback) {
      observed = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  },
});
assert.equal(retry.hidden, true);
timers.get(10000)();
assert(status.textContent.includes('网络有点慢'));
assert.equal(retry.hidden, false);
timers.get(30000)();
assert(status.textContent.includes('加载时间较长'));
events.error({ target: { tagName: 'SCRIPT' } });
assert(status.textContent.includes('没加载成功'));
exists = false;
observed();
assert.equal(timers.size, 0);
assert(disconnected);
assert(!events.error);
console.log(
  'HTML 启动页验证通过：无需外部样式或图片、慢网提示、失败重试、React 接管后清理。',
);
