import { ArrowUpRight, ChevronLeft, ChevronRight, MessageCircle, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { spotlightFor } from '@/lib/group/spotlight';
import { Avatar, number } from './shared';
import './OverviewSpotlight.css';
import './SealedSpotlight.css';

function CrownedPortrait({ member }: { member: GroupMember }) {
  return <span className="seal-portrait">
    <Avatar member={member} size="large" />
    <svg className="seal-crown" viewBox="0 0 36 25" aria-hidden="true" focusable="false">
      <path d="M5 8.5 12 12l5.6-9.5L23.4 12 31.5 7l-3.8 13H8.5Z" fill="#e3aa54" stroke="#ffe8a5" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m9 18.6 8.5-13 1 13Zm10.4 0 9.7-9.3-4.5 9.3Z" fill="#ffdc7e" />
      <path d="M8.7 22h18" stroke="#fff0b5" strokeWidth="2.7" strokeLinecap="round" />
      <path d="m17.8 12 2 2.7-2 2.5-2-2.5Z" fill="#9c4935" />
      <g fill="#ffe9a2"><circle cx="4.5" cy="7.6" r="2"/><circle cx="17.6" cy="2.7" r="2"/><circle cx="31.7" cy="6.6" r="2"/></g>
    </svg>
    <i className="seal-glint glint-one" aria-hidden="true" /><i className="seal-glint glint-two" aria-hidden="true" />
  </span>;
}

export function GroupSpotlight({ report, onMember, onEvidence }: {
  report: GroupReport; onMember: (m: GroupMember) => void;
  onEvidence: (ids: string[], commentary?: string) => void;
}) {
  const entry = spotlightFor(report);
  const [index, setIndex] = useState(0);
  const winners = entry.kind === 'showoff' ? [entry.member] : entry.kind === 'talkers' ? entry.members : [];
  const current = index % (winners.length || 1);
  const member = winners[current];
  const title = entry.kind === 'showoff' ? '装逼王' : '话痨王';
  const tied = winners.length > 1;
  return <section className="g-panel group-spotlight sealed-spotlight"
    aria-label={`本群${title}`} data-kind={entry.kind}>
    <div className="seal-grain" aria-hidden="true" />
    {member ? <>
      <h2 className="seal-imprint" aria-label={`本群${title}`}>
        <span className="seal-inscription" aria-hidden="true">本群</span>
        <span className="seal-title" aria-hidden="true">{title}</span>
        <span className="seal-stars" aria-hidden="true">✦</span>
      </h2>
      <div className="seal-body">
        <div className="seal-heading">
          <button type="button" className="seal-identity" onClick={() => onMember(member)}
            aria-label={`打开${member.name}的群友小档案`}>
            <CrownedPortrait member={member} />
            <span className="seal-caption">
              <small>{entry.kind === 'showoff' ? '群聊人物 · 本期焦点' : '群聊人物 · 发言统计'}</small>
              <strong>{member.name}<ArrowUpRight size={12} aria-hidden="true" /></strong>
            </span>
          </button>
          {tied && <div className="seal-pager" aria-label="并列话痨王">
            <button type="button" aria-label="上一位并列话痨王" onClick={() => setIndex((current + winners.length - 1) % winners.length)}><ChevronLeft size={14} /></button>
            <span aria-live="polite">{current + 1}/{winners.length}</span>
            <button type="button" aria-label="下一位并列话痨王" onClick={() => setIndex((current + 1) % winners.length)}><ChevronRight size={14} /></button>
          </div>}
        </div>
        {entry.kind === 'showoff' ? <button type="button" className="seal-source"
          aria-label="查看完整评语与原话" onClick={() => onEvidence(entry.evidenceIds, entry.reason)}>
          <MessageSquareText size={13} aria-hidden="true" />
          <span className="seal-reason">{entry.reason}</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </button> : entry.kind === 'talkers' &&
          <p className="seal-count"><b>{number(entry.count)}</b> 条发言 <span>· {tied ? `${winners.length} 人并列第一` : '本期第一'}</span></p>}
      </div>
    </> : <div className="seal-body seal-empty">
      <h2>本群话痨王</h2><p><MessageCircle size={16} />这段时间还没有群友发言。</p>
    </div>}
  </section>;
}
