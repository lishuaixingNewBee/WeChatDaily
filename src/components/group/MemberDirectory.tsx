import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Avatar, number } from './shared';

export function MemberDirectory({
  report,
  search,
  onMember,
}: {
  report: GroupReport;
  search: string;
  onMember: (m: GroupMember) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const members = report.members
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.stats.messages - a.stats.messages);
  const visible = expanded || search ? members : members.slice(0, 12);
  const max = Math.max(1, ...report.members.map(m => m.stats.messages));
  return (
    <section className="g-panel member-directory">
      <div className="g-table-top">
        <div>
          <h2>全部发言群友</h2>
          <span>
            {search
              ? `找到 ${members.length} 位群友`
              : `显示 ${visible.length} / ${members.length} 位 · 数据可核对`}
          </span>
        </div>
      </div>
      <div className="member-directory-grid">
        {visible.map(m => (
          <button
            type="button"
            className="member-directory-row"
            key={m.id}
            onClick={() => onMember(m)}
          >
            <Avatar member={m} />
            <div>
              <strong>{m.name}</strong>
              <span>
                {number(m.stats.messages)} 条发言{' '}
                <i>
                  <em style={{ width: `${(m.stats.messages / max) * 100}%` }} />
                </i>
              </span>
            </div>
            <small>
              {m.stats.replies}
              <span>引用</span>
            </small>
            <ArrowUpRight size={13} />
          </button>
        ))}
      </div>
      {!members.length && <p className="g-empty-small">没有找到匹配的群友。</p>}
      {!search && members.length > 12 && (
        <button
          type="button"
          className="full-width-link directory-expand"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '收起名单' : `展开全部 ${members.length} 位`}
          <ChevronDown size={14} className={expanded ? 'rotated' : ''} />
        </button>
      )}
    </section>
  );
}
