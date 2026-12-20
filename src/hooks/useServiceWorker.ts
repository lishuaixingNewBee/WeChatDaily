import { useEffect } from 'react';

export function useServiceWorker(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    const base = new URL('./', window.location.href);
    // 路径相对站点目录，支持部署在 GitHub Pages 等子目录。
    void navigator.serviceWorker
      .register(new URL('sw.js', base), { scope: base.pathname })
      .catch(() => {
        /* 离线缓存不可用时继续使用普通网页。 */
      });
  }, [enabled]);
}
