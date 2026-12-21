const assert = require('node:assert/strict');
const { monitorServiceWorkerUpdates } = require('../.cache/group-schema/serviceWorkerUpdates.js');

class Worker extends EventTarget {
  constructor(state) { super(); this.state = state; this.messages = []; }
  change(state) { this.state = state; this.dispatchEvent(new Event('statechange')); }
  postMessage(value) { this.messages.push(value); }
}
function setup(controlled = true) {
  const registration = new EventTarget();
  const container = new EventTarget();
  container.controller = controlled ? new Worker('activated') : null;
  const calls = { available: 0, refreshing: 0, reload: 0, error: 0 };
  const callbacks = Object.fromEntries(Object.keys(calls).map(key => [
    `on${key[0].toUpperCase()}${key.slice(1)}`, () => { calls[key]++; },
  ]));
  return { registration, container, calls, callbacks };
}
function found(env, state = 'installing') {
  const worker = new Worker(state);
  env.registration.installing = worker;
  env.registration.dispatchEvent(new Event('updatefound'));
  return worker;
}
function activate(env, worker) {
  env.registration.waiting = null;
  worker.change('activated');
  env.container.controller = worker;
  env.container.dispatchEvent(new Event('controllerchange'));
}

// 首次安装不误提示，也不刷新。
{
  const env = setup(false), monitor = monitorServiceWorkerUpdates(env.registration, env.container, env.callbacks);
  const worker = found(env); worker.change('installed'); activate(env, worker);
  assert.deepEqual(env.calls, { available: 0, refreshing: 0, reload: 0, error: 0 });
  monitor.stop();
}
// 更新准备完毕才提示；用户点击之前不发激活消息、不刷新。
{
  const env = setup(), monitor = monitorServiceWorkerUpdates(env.registration, env.container, env.callbacks);
  const worker = found(env);
  assert.equal(env.calls.available, 0);
  env.registration.waiting = worker; worker.change('installed'); worker.change('installed');
  assert.equal(env.calls.available, 1);
  assert.equal(worker.messages.length, 0);
  assert.equal(env.calls.reload, 0);
  monitor.applyUpdate(); monitor.applyUpdate();
  assert.deepEqual(worker.messages, [{ type: 'SKIP_WAITING' }]);
  assert.equal(env.calls.refreshing, 1);
  assert.equal(env.calls.reload, 0);
  activate(env, worker);
  assert.equal(env.calls.reload, 1);
  monitor.stop();
}
// 页面重新打开时已有 waiting worker，立即展示更新入口。
{
  const env = setup(); env.registration.waiting = new Worker('installed');
  const monitor = monitorServiceWorkerUpdates(env.registration, env.container, env.callbacks);
  assert.equal(env.calls.available, 1);
  monitor.stop();
  env.container.dispatchEvent(new Event('controllerchange'));
  env.registration.waiting.change('installed');
  monitor.applyUpdate();
  assert.equal(env.calls.available, 1); assert.equal(env.calls.refreshing, 0);
}
// 其他标签页激活新版，本页只提示；点击之后才刷新。
{
  const env = setup(), monitor = monitorServiceWorkerUpdates(env.registration, env.container, env.callbacks);
  activate(env, new Worker('activated'));
  assert.equal(env.calls.available, 1); assert.equal(env.calls.reload, 0);
  monitor.applyUpdate(); assert.equal(env.calls.reload, 1);
  monitor.stop();
}
// 消息发送失败与 worker 作废能够恢复重试按钮。
{
  const env = setup(), worker = new Worker('installed'); env.registration.waiting = worker;
  worker.postMessage = () => { throw new Error('closed'); };
  const monitor = monitorServiceWorkerUpdates(env.registration, env.container, env.callbacks);
  monitor.applyUpdate(); assert.equal(env.calls.error, 1); assert.equal(env.calls.reload, 0);
  worker.postMessage = Worker.prototype.postMessage;
  monitor.applyUpdate(); assert.equal(worker.messages.length, 1);
  worker.change('redundant'); assert.equal(env.calls.error, 2);
  monitor.stop();
}
console.log('Service Worker 更新检查通过：首次安装、等待提示、点击激活、已等待版本、多标签页更新、清理及失败重试。');
