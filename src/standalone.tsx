import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import GroupAssistant from '@/components/group/GroupAssistant';
import { useSkin } from '@/hooks/useSkin';
import { parseReportText } from '@/lib/group/reportImport';
import './routes/index.css';
import './routes/group-assistant.css';
import './routes/ios-glass.css';
import './routes/fusion.css';
import './routes/polish.css';
import './components/group/ImportExperience.css';
import './components/group/PanelOrbit.css';
import './components/group/ComicTheme.css';

function StandaloneReport() {
  const { skin, setSkin } = useSkin();
  const [result] = React.useState(() => {
    try {
      const data = document.getElementById('wechat-report-data')?.textContent;
      if (!data) throw new Error('报告缺少内嵌数据，请重新运行生成脚本。');
      return { report: parseReportText(data), error: null };
    } catch (error) {
      return { report: null, error: error instanceof Error ? error.message : '报告数据无效。' };
    }
  });
  if (!result.report) return <main className="demo-loading group-app"><section className="g-panel"><h1>报告数据校验失败</h1><p role="alert">{result.error}</p></section></main>;
  return <GroupAssistant initialReport={result.report} skin={skin} onSkin={setSkin} embedded />;
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HashRouter><StandaloneReport /></HashRouter></React.StrictMode>,
);
