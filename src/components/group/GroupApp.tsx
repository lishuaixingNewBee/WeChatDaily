import corgi from '@/assets/group/corgi.webp';
import { useSkin } from '@/hooks/useSkin';
import { parseReportText } from '@/lib/group/reportImport';
import type { GroupReport } from '@/lib/group/reportSchema';
import { sharedReportFile, sharedReportKey, sharedReportPage } from '@/lib/group/sharedReport';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import GroupAssistant from './GroupAssistant';
import { SharedReportGate } from './SharedReportGate';
import './PanelOrbit.css';
import './ComicTheme.css';

function exitSharedReport() {
  const url = sharedReportPage(new URL(window.location.href), null);
  window.history.replaceState(window.history.state, '', url);
  window.location.reload();
}

export default function GroupApp() {
  const { skin, setSkin } = useSkin();
  const [reportKey] = useState(() => sharedReportKey(new URL(window.location.href)));
  const [unlocked, setUnlocked] = useState(false);
  const shared = reportKey !== null;
  const locked = shared && !unlocked;
  const [report, setReport] = useState<GroupReport | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const sharedFile = reportKey === null ? null : sharedReportFile(reportKey);
    if (shared && !sharedFile) {
      exitSharedReport();
      return;
    }
    if (locked) return;
    const controller = new AbortController();
    setError('');
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 8000);
    const timeout = setTimeout(() => {
      controller.abort();
      if (shared) exitSharedReport();
      else setError('加载时间较长，请检查网络后重新加载。');
    }, 30000);
    const url = sharedFile ?? new URL('./相亲相爱一家人.json', window.location.href);
    void fetch(url, {
      signal: controller.signal,
      ...(shared ? { credentials: 'omit', cache: 'no-store' } : {}),
    })
      .then(async response => {
        if (!response.ok)
          throw new Error('示例文件加载失败，请确认部署了完整 dist 目录。');
        const value = parseReportText(await response.text());
        if (controller.signal.aborted) return;
        if (reportKey !== null) {
          const link = sharedReportPage(new URL(window.location.href), reportKey);
          if (link.href !== window.location.href)
            window.history.replaceState(window.history.state, '', link);
        }
        setReport(value);
      })
      .catch(e => {
        if (controller.signal.aborted) return;
        if (shared) exitSharedReport();
        else setError(e instanceof Error ? e.message : '示例加载失败。');
      })
      .finally(() => {
        clearTimeout(slowTimer);
        clearTimeout(timeout);
      });
    return () => {
      controller.abort();
      clearTimeout(slowTimer);
      clearTimeout(timeout);
    };
  }, [attempt, locked, reportKey, shared]);
  if (locked) return <div className="group-app">
    <SharedReportGate onUnlock={() => setUnlocked(true)} onExit={exitSharedReport} />
  </div>;
  if (report)
    return (
      <GroupAssistant initialReport={report} skin={skin} onSkin={setSkin}
        onExitShared={shared ? exitSharedReport : undefined} />
    );
  return (
    <div className="demo-loading group-app">
      <section className="g-panel">
        <img src={corgi} alt="本事柯基" />
        <h1>今天群里聊啥了？</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button
              type="button"
              className="g-primary-button"
              onClick={() => setAttempt(n => n + 1)}
            >
              重新加载
            </button>
          </>
        ) : (
          <output>
            <Loader2 size={16} className="spin" />{' '}
            {slow ? '网络有点慢，' : ''}正在读取{shared ? '分享' : '示例'}群报…
          </output>
        )}
      </section>
    </div>
  );
}
