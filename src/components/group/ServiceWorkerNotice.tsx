import { Loader2, RefreshCw } from 'lucide-react';
import './ServiceWorkerNotice.css';

export function ServiceWorkerNotice({ refreshing, error, onRefresh, onLater }: {
  refreshing: boolean;
  error: string;
  onRefresh: () => void;
  onLater: () => void;
}) {
  return <aside className="service-worker-notice" aria-label="网页更新">
    <div className="service-worker-notice-copy" role="status" aria-live="polite">
      <RefreshCw size={17} aria-hidden="true" />
      <div><strong>有新版本可用</strong><p>{error || '刷新即可体验最新功能'}</p></div>
    </div>
    <div className="service-worker-notice-actions">
      <button type="button" onClick={onLater} disabled={refreshing}>稍后</button>
      <button type="button" className="g-primary-button" onClick={onRefresh} disabled={refreshing}>
        {refreshing && <Loader2 size={13} className="spin" aria-hidden="true" />}
        {refreshing ? '正在更新…' : '立即刷新'}
      </button>
    </div>
  </aside>;
}
