import { ArrowUpRight, AudioLines, MessageCircle, MessageSquareText } from 'lucide-react';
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
  report: GroupReport; onMember: (m: GroupMember) => void; onEvidence: (ids: string[]) => void;
}) {
  const entry = spotlightFor(report);
  if (entry.kind === 'showoff') {
    const { member, reason, evidenceIds } = entry;
    return <section className="g-panel group-spotlight sealed-spotlight" aria-label="本群装逼王">
      <div className="seal-grain" aria-hidden="true" />
      <header className="seal-heading">
        <h2 className="seal-imprint"><span>本群装逼王</span></h2>
        <button type="button" className="seal-identity" onClick={() => onMember(member)}
          aria-label={`打开${member.name}的群友小档案`}>
          <CrownedPortrait member={member} /><strong>{member.name}</strong><ArrowUpRight size={13} aria-hidden="true" />
        </button>
      </header>
      <p className="seal-reason">{reason}</p>
      <button type="button" className="seal-source" onClick={() => onEvidence(evidenceIds)}>
        <MessageSquareText size={13} aria-hidden="true" />查看原话<ArrowUpRight size={12} aria-hidden="true" />
      </button>
    </section>;
  }
  const tied = entry.kind === 'talkers' && entry.members.length > 1;
  return (
    <section className="g-panel group-spotlight" aria-label="本群话痨王">
      <header className="spotlight-heading"><h2><AudioLines size={15} aria-hidden="true" />本群话痨王</h2></header>
      {entry.kind === 'talkers' ? <>
        <div className={'spotlight-people' + (tied ? ' is-tied' : '')}>
          {entry.members.map(m => <button type="button" className="spotlight-person" key={m.id}
            aria-label={`打开${m.name}的群友小档案`} onClick={() => onMember(m)}>
            <Avatar member={m} size={tied ? 'small' : 'large'} />
            <strong>{m.name}</strong><ArrowUpRight size={13} aria-hidden="true" />
          </button>)}
        </div>
        <p className="spotlight-count"><b>{number(entry.count)}</b> 条发言 <span>· {tied ? '并列第一' : '本期第一'}</span></p>
      </> : <p className="spotlight-empty"><MessageCircle size={18} />这段时间还没有群友发言。</p>}
    </section>
  );
}
