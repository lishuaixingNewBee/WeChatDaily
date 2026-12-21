import type { GroupReport } from '@/lib/group/reportSchema';
import { CONNECTION_MODES, connectionRows, type ConnectionMode } from '@/lib/group/groupPlay';
import { useMemo, useState } from 'react';
import { Avatar } from './shared';
import './GroupPlay.css';

export function ConnectionTabs({ mode, onMode }: { mode: ConnectionMode; onMode: (mode: ConnectionMode) => void }) {
  return <div className="play-connection-tabs" aria-label="互动方向">
    {CONNECTION_MODES.map(([id, title]) => <button type="button" key={id} aria-pressed={mode === id}
      onClick={() => onMode(id)}>{title}</button>)}
  </div>;
}
export function MemberConnections({ report, memberId, onEvidence, mode: controlledMode, onMode, hideTabs = false }: {
  report: GroupReport; memberId: string; onEvidence: (ids: string[]) => void;
  mode?: ConnectionMode; onMode?: (mode: ConnectionMode) => void; hideTabs?: boolean;
}) {
  const [localMode, setLocalMode] = useState<ConnectionMode>('outgoing');
  const mode = controlledMode || localMode;
  const rows = useMemo(() => connectionRows(report, memberId, mode), [report, memberId, mode]);
  return <section className="play-connections">
    <h3>TA 的接话圈</h3>
    {!hideTabs && <ConnectionTabs mode={mode} onMode={onMode || setLocalMode} />}
    <div className="play-connection-list">
      {rows.slice(0, 5).map((row, i) => <div className="play-connection-row" key={row.member.id}>
        <span className="play-connection-rank">{i + 1}</span><Avatar member={row.member} size="small" />
        <div><strong>{row.member.name}</strong><small>{mode === 'mutual' ? `TA → 对方 ${row.sent} 次 · 对方 → TA ${row.received} 次` : `${row.count} 次明确引用回复`}</small></div>
        <button type="button" className="g-text-button" disabled={!row.evidenceIds.length}
          onClick={() => onEvidence(row.evidenceIds)}>看原话</button>
      </div>)}
      {!rows.length && <p className="play-muted">{mode === 'mutual' ? '这次还没有双方都引用回复的记录。' : '这次还没有这个方向的引用回复。'}</p>}
    </div>
    <p className="play-muted">按本次明确引用统计，双向按双方较少的一侧排序。</p>
  </section>;
}
