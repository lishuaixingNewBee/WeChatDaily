import corgi from '@/assets/group/corgi.webp';
import { useSkin } from '@/hooks/useSkin';
import { parseReportText } from '@/lib/group/reportImport';
import type { GroupReport } from '@/lib/group/reportSchema';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import GroupAssistant from './GroupAssistant';
import './PanelOrbit.css';
import './ComicTheme.css';

export default function GroupApp() {
  const { skin, setSkin } = useSkin();
  const [report, setReport] = useState<GroupReport | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 8000);
    const timeout = setTimeout(() => {
      setError('加载时间较长，请检查网络后重新加载。');
      controller.abort();
    }, 30000);
    const url = new URL('./大明王朝1566.json', window.location.href);
    void fetch(url, { signal: controller.signal })
      .then(async response => {
        if (!response.ok)
          throw new Error('示例文件加载失败，请确认部署了完整 dist 目录。');
        const value = parseReportText(await response.text());
        if (!controller.signal.aborted) setReport(value);
      })
      .catch(e => {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : '示例加载失败。');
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
  }, [attempt]);
  if (report)
    return (
      <GroupAssistant initialReport={report} skin={skin} onSkin={setSkin} />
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
            {slow ? '网络有点慢，正在读取示例群报…' : '正在读取示例群报…'}
          </output>
        )}
      </section>
    </div>
  );
}
