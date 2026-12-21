import { monitorServiceWorkerUpdates } from '@/lib/group/serviceWorkerUpdates';
import { useEffect, useRef, useState } from 'react';

export function useServiceWorker(enabled = true) {
  const [available, setAvailable] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const monitor = useRef<ReturnType<typeof monitorServiceWorkerUpdates> | null>(null);
  useEffect(() => {
    if (!enabled) return;
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    const base = new URL('./', window.location.href);
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    const check = () => {
      if (document.visibilityState === 'visible' && navigator.onLine)
        void registration?.update().catch(() => {});
    };
    // 路径相对站点目录，支持部署在 GitHub Pages 等子目录。
    void navigator.serviceWorker
      .register(new URL('sw.js', base), { scope: base.pathname, updateViaCache: 'none' })
      .then(value => {
        if (disposed) return;
        registration = value;
        monitor.current = monitorServiceWorkerUpdates(value, navigator.serviceWorker, {
          onAvailable: () => { setAvailable(true); setError(''); },
          onRefreshing: () => { setRefreshing(true); setError(''); },
          onReload: () => window.location.reload(),
          onError: () => { setRefreshing(false); setError('更新暂时未完成，请重试。'); },
        });
        check();
      })
      .catch(() => {
        /* 离线缓存不可用时继续使用普通网页。 */
      });
    const interval = window.setInterval(check, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('online', check);
      monitor.current?.stop();
      monitor.current = null;
    };
  }, [enabled]);
  return {
    available: enabled && available,
    refreshing,
    error,
    refresh: () => monitor.current?.applyUpdate(),
    dismiss: () => { setAvailable(false); setError(''); },
  };
}
