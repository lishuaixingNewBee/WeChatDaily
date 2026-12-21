import type { GroupReport } from '@/lib/group/reportSchema';
import { recurringPhrases } from '@/lib/group/groupPlay';
import { useMemo, useState } from 'react';
import { Avatar } from './shared';
import './GroupPlay.css';

export function ReportKeywords({ report, onEvidence }: { report: GroupReport; onEvidence: (ids: string[]) => void }) {
  const [mode, setMode] = useState<'words' | 'phrases'>('words');
  const [selected, setSelected] = useState<string | null>(null);
  const phrases = useMemo(() => recurringPhrases(report), [report]);
  const current = phrases.find(p => p.text === selected) || phrases[0];
  return <section className="g-panel report-keywords play-keywords" id="report-keywords">
    <div className="play-keyword-head"><div><h2>{mode === 'words' ? '群聊关键词' : '群聊口头禅查重'}</h2>
      <span>{mode === 'words' ? 'AI 选词 · 次数核对原文' : '重复短句 · 看看谁把它说成了群聊标配'}</span></div>
      <div className="play-connection-tabs">
        <button type="button" aria-pressed={mode === 'words'} onClick={() => setMode('words')}>关键词</button>
        <button type="button" aria-pressed={mode === 'phrases'} onClick={() => setMode('phrases')}>口头禅</button>
      </div>
    </div>
    {mode === 'words' ? <div className="keyword-train-window"><div className="report-keyword-chips">
      {report.hotWords.map((w, i) => <span className="keyword-train-car" key={w.text} style={{ animationDelay: `${i * 60}ms` }}>
        <button type="button" className={`keyword-tag color-tag tag-color-${i % 6}`} onClick={() => onEvidence(w.evidenceIds)}>{w.text}<small>{w.count}</small></button>
      </span>)}
      {!report.hotWords.length && <span>当前报告暂无关键词</span>}
    </div></div> : <div className="play-phrases">
      <div className="play-phrase-chips">{phrases.map(p => <button type="button" key={p.text} aria-pressed={current?.text === p.text}
        onClick={() => setSelected(p.text)}>{p.text}<small>×{p.count}</small></button>)}</div>
      {current ? <div className="play-phrase-detail">
        <strong>{current.speakers.length > 1 ? '这句话，已经成了本群统一话术。' : '这句话，TA 是真爱说。'}</strong>
        <div>{current.speakers.map(s => <span className="play-phrase-speaker" key={s.member.id}><Avatar member={s.member} size="small" />{s.member.name}<small>{s.count} 次</small></span>)}</div>
        <button type="button" className="g-text-button" onClick={() => onEvidence(current.evidenceIds)}>查看这 {current.count} 条原话 →</button>
      </div> : <p className="play-muted">这次还没有重复出现的短句，群友各有各的台词。</p>}
      <p className="play-muted">按标点拆分后完全相同的短句统计，同一条消息只计一次。</p>
    </div>}
  </section>;
}
