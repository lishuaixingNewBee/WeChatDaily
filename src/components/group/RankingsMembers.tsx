import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List,
  Search,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar, EvidenceLink, number } from './shared';
import './RankingMotion.css';
const BADGES: Record<string, string> = {
  messages: '👑',
  emoji: '😆',
  share: '🔗',
  night: '🌙',
  morning: '🌤️',
  reply: '💬',
  received: '🔥',
  image: '📷',
  long: '✍️',
};
type Props = {
  report: GroupReport;
  onMember: (m: GroupMember) => void;
  onEvidence: (ids: string[]) => void;
  initialBoard?: string;
};
export function RankingsView({
  report,
  onMember,
  onEvidence,
  initialBoard,
}: Props) {
  const [boardId, setBoardId] = useState(
    initialBoard || report.rankings[0]?.id || '',
  );
  const [layout, setLayout] = useState(
    initialBoard && initialBoard !== 'all' ? 'detail' : 'all',
  );
  const [search, setSearch] = useState('');
  const members = useMemo(
    () => new Map(report.members.map(m => [m.id, m])),
    [report],
  );
  const boards = report.rankings.map(b => ({
    ...b,
    entries: b.entries.flatMap(e => {
      const member = members.get(e.memberId);
      return member?.name.toLowerCase().includes(search.toLowerCase())
        ? [{ ...e, member }]
        : [];
    }),
  }));
  const board = boards.find(b => b.id === boardId) || boards[0];
  function detail(id: string) {
    setBoardId(id);
    setLayout('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return (
    <section className="rankings-dense">
      <div className="rankings-dense-heading">
        <div>
          <h1>群英榜</h1>
          <p>
            {report.period.label} · {report.rankings.length} 类榜单 ·
            点击群友看档案
          </p>
        </div>
        <div className="g-tabs">
          <button
            type="button"
            className={layout === 'all' ? 'active' : ''}
            onClick={() => setLayout('all')}
          >
            <LayoutGrid size={14} />
            全榜概览
          </button>
          <button
            type="button"
            className={layout === 'detail' ? 'active' : ''}
            onClick={() => setLayout('detail')}
          >
            <List size={14} />
            单榜详情
          </button>
        </div>
        <label className="g-search">
          <Search size={14} />
          <input
            aria-label="搜索上榜群友"
            placeholder="搜索群友…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>
      </div>
      {layout === 'all' ? (
        <div className="rankings-board-grid">
          {boards.map(b => (
            <article
              className="g-panel compact-board"
              key={b.id}
              data-board-card={b.id}
            >
              <div className="compact-board-header">
                <span>{BADGES[b.id] || '🏅'}</span>
                <h2>{b.title}</h2>
                <span className="compact-board-count">
                  {b.entries.length} 人
                </span>
                <button
                  type="button"
                  className="g-icon-button"
                  aria-label={`展开${b.title}`}
                  title={b.description}
                  onClick={() => detail(b.id)}
                >
                  <ArrowUpRight size={14} />
                </button>
              </div>
              <ol className="compact-ranking-list">
                {b.entries.slice(0, 6).map(e => (
                  <li key={e.memberId}>
                    <span className={`compact-rank rank-${e.rank}`}>
                      {e.rank}
                    </span>
                    <button
                      type="button"
                      className="compact-ranking-person rank-member-motion"
                      data-rank={e.rank}
                      onClick={() => onMember(e.member)}
                      title={e.member.name}
                    >
                      <Avatar member={e.member} size="small" />
                      <span>{e.member.name}</span>
                    </button>
                    <strong>
                      {number(e.value, b.id === 'long' ? 1 : 0)}
                      <small>{b.unit}</small>
                    </strong>
                  </li>
                ))}
              </ol>
              {!b.entries.length && (
                <div className="compact-board-empty">
                  <Trophy size={17} />
                  {search ? '没有匹配的群友' : '暂无符合口径的记录'}
                </div>
              )}
              <button
                type="button"
                className="compact-board-more"
                onClick={() => detail(b.id)}
              >
                查看完整榜单与原文 <ArrowRight size={12} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <>
          <div className="ranking-categories" aria-label="选择排行榜">
            {report.rankings.map(b => (
              <button
                type="button"
                key={b.id}
                data-board={b.id}
                className={board?.id === b.id ? 'active' : ''}
                onClick={() => setBoardId(b.id)}
              >
                <span>{BADGES[b.id] || '🏅'}</span>
                {b.title}
              </button>
            ))}
          </div>
          <section className="g-panel compact-detail-board">
            <div className="g-table-top">
              <div>
                <h2>{board?.title || '暂无榜单'}</h2>
                <span>{board?.description}</span>
              </div>
              <span>{board?.entries.length || 0} 位群友 · 同分并列</span>
            </div>
            <div className="ranking-table-wrap">
              <table className="ranking-table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>群友</th>
                    <th>表现</th>
                    <th>{board?.unit || '数值'}</th>
                    <th>原文</th>
                  </tr>
                </thead>
                <tbody>
                  {board?.entries.map(e => (
                    // 行内保留原生按钮供键盘操作；整行点击扩大鼠标与触屏区域。
                    <tr
                      key={e.memberId}
                      className="rank-detail-row"
                      data-rank={e.rank}
                      data-member-id={e.memberId}
                      title={`点击查看${e.member.name}的群友档案`}
                      onClick={event => {
                        if ((event.target as HTMLElement).closest('button, a'))
                          return;
                        onMember(e.member);
                      }}
                    >
                      <td>
                        <span className={`table-rank rank-${e.rank}`}>
                          {e.rank}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="table-member rank-member-motion"
                          data-rank={e.rank}
                          aria-label={`查看${e.member.name}的群友档案`}
                          onClick={() => onMember(e.member)}
                        >
                          <Avatar member={e.member} size="small" />
                          <span>{e.member.name}</span>
                        </button>
                      </td>
                      <td>
                        <div className="ranking-progress">
                          <span
                            style={{
                              width: `${(e.value / (board.entries[0]?.value || 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <strong>
                          {number(e.value, board.id === 'long' ? 1 : 0)}
                        </strong>
                      </td>
                      <td>
                        <EvidenceLink
                          ids={e.evidenceIds}
                          onEvidence={onEvidence}
                          label="查看"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!board?.entries.length && (
              <div className="compact-board-empty">暂无符合口径的群友</div>
            )}
          </section>
        </>
      )}
      <p className="compact-ranking-note">
        榜单来自消息统计，数字可查原文；趣味称号用于群聊互动，同分并列。
      </p>
    </section>
  );
}
