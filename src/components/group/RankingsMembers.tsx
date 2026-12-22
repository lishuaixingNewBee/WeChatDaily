import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import {
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar, EvidenceLink, number } from './shared';
import { RankingOverview } from './RankingOverview';
import './RankingMotion.css';
import { AuthorWatermark } from './AuthorWatermark';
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
  const [dealSequence, setDealSequence] = useState(0);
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
      <header className="content-tab-toolbar boards-toolbar">
        <div className="tab-heading">
          <h1>群英榜</h1>
          <span>{report.rankings.length} 类榜单</span>
        </div>
        <div className="g-tabs">
          <button
            type="button"
            aria-pressed={layout === 'all'}
            className={layout === 'all' ? 'active' : ''}
            title="查看全榜，点击重新洗牌"
            onClick={() => {
              setLayout('all');
              setDealSequence(sequence => sequence + 1);
            }}
          >
            <LayoutGrid size={14} />
            全榜概览
          </button>
          <button
            type="button"
            aria-pressed={layout === 'detail'}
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
      </header>
      {layout === 'all' ? (
        <RankingOverview
          key={`${report.reportId}-${dealSequence}`}
          boards={boards}
          badges={BADGES}
          onMember={onMember}
          onDetail={detail}
          searching={!!search}
        />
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
            <AuthorWatermark />
          </section>
        </>
      )}
      <p className="compact-ranking-note">
        榜单来自消息统计，数字可查原文；趣味称号用于群聊互动，同分并列。
      </p>
    </section>
  );
}
