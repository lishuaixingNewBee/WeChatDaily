type UpdateCallbacks = {
  onAvailable: () => void;
  onRefreshing: () => void;
  onReload: () => void;
  onError: () => void;
};

export function monitorServiceWorkerUpdates(
  registration: ServiceWorkerRegistration,
  container: ServiceWorkerContainer,
  callbacks: UpdateCallbacks,
) {
  let disposed = false;
  let hadController = !!container.controller;
  let requested = false;
  let candidate: ServiceWorker | null = null;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const reported = new Set<ServiceWorker>();
  const workers = new Map<ServiceWorker, () => void>();
  const clearTimer = () => { clearTimeout(timeout); timeout = undefined; };
  const fail = () => {
    clearTimer();
    requested = false;
    if (!disposed) callbacks.onError();
  };
  const announce = (worker: ServiceWorker) => {
    if (disposed || reported.has(worker)) return;
    reported.add(worker);
    callbacks.onAvailable();
  };
  const watch = (worker: ServiceWorker | null) => {
    if (!worker || workers.has(worker)) return;
    const changed = () => {
      if (disposed) return;
      if (worker.state === 'installed' && container.controller) {
        candidate = worker;
        announce(worker);
      }
      if (worker.state === 'redundant' && requested && candidate === worker) fail();
    };
    workers.set(worker, changed);
    worker.addEventListener('statechange', changed);
    changed();
  };
  const found = () => watch(registration.installing);
  const controllerChanged = () => {
    if (disposed || !container.controller) return;
    // 首次安装只启用离线缓存；其他标签页激活新版时仍由本页用户决定刷新。
    if (!hadController) { hadController = true; return; }
    candidate = null;
    if (requested) {
      clearTimer();
      callbacks.onReload();
    } else announce(container.controller);
  };
  registration.addEventListener('updatefound', found);
  container.addEventListener('controllerchange', controllerChanged);
  watch(registration.waiting);
  watch(registration.installing);

  return {
    applyUpdate() {
      if (disposed || requested) return;
      requested = true;
      callbacks.onRefreshing();
      const waiting = registration.waiting || candidate;
      if (!waiting || waiting.state === 'activated') {
        callbacks.onReload();
        return;
      }
      if (waiting.state !== 'installed') { fail(); return; }
      timeout = setTimeout(fail, 15000);
      try { waiting.postMessage({ type: 'SKIP_WAITING' }); }
      catch { fail(); }
    },
    stop() {
      disposed = true;
      clearTimer();
      registration.removeEventListener('updatefound', found);
      container.removeEventListener('controllerchange', controllerChanged);
      workers.forEach((listener, worker) => worker.removeEventListener('statechange', listener));
    },
  };
}
