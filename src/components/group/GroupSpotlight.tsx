import { useState } from 'react';
import { Award, ChevronRight, Crown, Trophy } from 'lucide-react';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { spotlightFor } from '@/lib/group/spotlight';
import { Avatar, EvidenceLink, number } from './shared';
import './OverviewSpotlight.css';

export function GroupSpotlight({ report, onMember, onEvidence }: {
  report: GroupReport; onMember: (m: GroupMember) => void; onEvidence: (ids: string[]) => void;
}) {
  const [showSpecial, setShowSpecial] = useState(false);
  const [tie, setTie] = useState(0);
  const { leaders, special } = spotlightFor(report);
  const featured = showSpecial ? special : null;
  const idx = leaders.length ? tie % leaders.length : 0;
  const leader = leaders[idx];
  const member = featured?.member ?? leader?.member;
  return <section className="g-panel spotlight-award" aria-label="群聊颁奖台">
    <div className="spotlight-top">
      <span><Trophy size={14} aria-hidden="true" /> 群聊颁奖台</span>
      {special && <button type="button" className="spotlight-switch" aria-pressed={!!featured}
        onClick={() => setShowSpecial(!featured)}>{featured ? '返回话痨王' : 'AI 特别奖'} <ChevronRight size={13} /></button>}
    </div>
    <div className="spotlight-winner" aria-live="polite">
      {member ? <button className="spotlight-portrait" type="button" aria-label={`打开${member.name}的群友小档案`}
        onClick={() => onMember(member)}><Avatar member={member} size="large" /><Crown size={17} aria-hidden="true" /></button>
        : <Award className="spotlight-empty-icon" aria-hidden="true" />}
      <div><h2>{featured ? '本群最装 B 的人' : '本群话痨王'}</h2>
      {member ? <button className="spotlight-name" type="button" onClick={() => onMember(member)}>{member.name}<ChevronRight size={14} /></button>
        : <span>本期奖项空缺</span>}</div>
    </div>
    {featured ? <><p>{featured.reason}</p><EvidenceLink ids={featured.evidenceIds} onEvidence={onEvidence} label="看获奖原话" /></>
      : leader ? <div className="spotlight-result"><p>发言 <b>{number(leader.count)}</b> 条 · {leaders.length > 1 ? '并列第一' : '本期第一'}</p>
        {leaders.length > 1 && <button type="button" onClick={() => setTie(idx + 1)} aria-label="下一位并列话痨王">{idx + 1}/{leaders.length} <ChevronRight size={12} /></button>}</div>
      : <p>当前记录里还没有可计入个人发言的消息。</p>}
  </section>;
}
