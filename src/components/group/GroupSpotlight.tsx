import { ArrowUpRight, AudioLines, MessageCircle, Quote } from 'lucide-react';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { spotlightFor } from '@/lib/group/spotlight';
import { Avatar, number } from './shared';
import './OverviewSpotlight.css';

export function GroupSpotlight({ report, onMember, onEvidence }: {
  report: GroupReport; onMember: (m: GroupMember) => void; onEvidence: (ids: string[]) => void;
}) {
  const entry = spotlightFor(report);
  const isShowoff = entry.kind === 'showoff';
  const title = isShowoff ? '本群装逼王' : '本群话痨王';
  const members = isShowoff ? [entry.member] : entry.kind === 'talkers' ? entry.members : [];
  const tied = members.length > 1;
  return (
    <section className="g-panel group-spotlight" aria-label={title}>
      <header className="spotlight-heading">
        <h2>{isShowoff ? <Quote size={15} /> : <AudioLines size={15} />}{title}</h2>
        {isShowoff && <button className="spotlight-source" type="button" onClick={() => onEvidence(entry.evidenceIds)}>
          查看原话 <ArrowUpRight size={13} aria-hidden="true" />
        </button>}
      </header>
      {members.length > 0 ? <>
        <div className={'spotlight-people' + (tied ? ' is-tied' : '')}>
          {members.map(m => <button type="button" className="spotlight-person" key={m.id}
            aria-label={`打开${m.name}的群友小档案`} onClick={() => onMember(m)}>
            <Avatar member={m} size={tied ? 'small' : 'large'} />
            <strong>{m.name}</strong><ArrowUpRight size={13} aria-hidden="true" />
          </button>)}
        </div>
        {isShowoff ? <p className="spotlight-reason">{entry.reason}</p>
          : entry.kind === 'talkers' && <p className="spotlight-count">
            <b>{number(entry.count)}</b> 条发言 <span>· {tied ? '并列第一' : '本期第一'}</span>
          </p>}
      </> : <p className="spotlight-empty"><MessageCircle size={18} />这段时间还没有群友发言。</p>}
    </section>
  );
}
