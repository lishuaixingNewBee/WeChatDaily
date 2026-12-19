import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { durationLabel, getReportSignals } from '@/lib/group/reportSignals';
import { ArrowRight, MessageCircle, Quote, Sparkles } from 'lucide-react';
import { Avatar, EvidenceLink, number } from './shared';

type Props = {
  report: GroupReport;
  onEvidence: (ids: string[]) => void;
};
export function CatchphraseCard({ report, onEvidence }: Props) {
  const { repeated } = getReportSignals(report);
  return (
    <section className="g-panel catchphrase-card">
      <span className="fusion-kicker">
        <Quote size={15} />{' '}
        {report.period.start !== report.period.end ? '本期' : '今日'}口头禅
      </span>
      {repeated ? (
        <>
          <blockquote>“{repeated.text}”</blockquote>
          <div className="catchphrase-footer">
            <span>
              {repeated.people} 位群友 · {repeated.records.length} 条原文接力
            </span>
            <EvidenceLink
              ids={repeated.records.map(e => e.id)}
              onEvidence={onEvidence}
              label="回到现场"
            />
          </div>
        </>
      ) : (
        <p>这份报告中没有三位以上群友重复的长句，去群报看看高光。</p>
      )}
    </section>
  );
}

export function SignalsStrip({ report, onEvidence }: Props) {
  const { repeated, hotWord } = getReportSignals(report);
  const peak = report.stats.peakHour;
  const cards = [
    {
      label: '主场时段',
      value: peak ? `${String(peak.hour).padStart(2, '0')}:00` : '未知',
      detail: peak
        ? `${number(peak.count)} 条，占聊天消息 ${report.stats.totalMessages ? number((peak.count / report.stats.totalMessages) * 100, 1) : 0}%`
        : '记录未提供有效时间',
      ids: report.evidence
        .filter(
          e =>
            e.type !== 'system' &&
            e.time &&
            Number(e.time.slice(11, 13)) === peak?.hour,
        )
        .slice(0, 8)
        .map(e => e.id),
    },
    {
      label: '最长静默',
      value: durationLabel(report.stats.longestSilenceMinutes),
      detail: '相邻聊天消息之间的最长间隔',
      ids: [],
    },
    {
      label: '共同接梗',
      value: repeated ? `${repeated.people} 人` : '暂无接力',
      detail: repeated ? repeated.text : '未发现三人以上重复的长句',
      ids: repeated?.records.map(e => e.id) || [],
    },
    {
      label:
        report.period.start !== report.period.end ? '本期热词' : '今日热词',
      value: hotWord?.text || '暂无热词',
      detail: hotWord
        ? `可读原文中出现 ${hotWord.count} 次`
        : '等待更多可读文本',
      ids: hotWord?.evidenceIds || [],
    },
  ];
  return (
    <div className="signals-grid">
      {cards.map((c, i) => (
        <article className={`g-panel signal-card signal-${i}`} key={c.label}>
          <span className="fusion-kicker">{c.label}</span>
          <strong>{c.value}</strong>
          <p>{c.detail}</p>
          {c.ids.length > 0 && (
            <EvidenceLink
              ids={c.ids}
              onEvidence={onEvidence}
              label="查看依据"
            />
          )}
        </article>
      ))}
    </div>
  );
}

export function AwardsWall({
  report,
  onMember,
  onBoard,
  limit,
}: {
  report: GroupReport;
  onMember: (m: GroupMember) => void;
  onBoard: (id: string) => void;
  limit?: number;
}) {
  const emoji: Record<string, string> = {
    messages: '👑',
    reply: '🪄',
    emoji: '😆',
    share: '🔗',
    night: '🌙',
    morning: '🌤️',
    received: '🔥',
    image: '📷',
    long: '✍️',
  };
  const boards = limit
    ? report.rankings
        .filter(b => ['messages', 'reply', 'emoji', 'share'].includes(b.id))
        .slice(0, limit)
    : report.rankings;
  return (
    <div className="fusion-awards-wall">
      {boards.map(b => {
        const winners = b.entries.filter(e => e.rank === 1);
        return (
          <article
            className={`g-panel fusion-award fusion-award-${b.id}`}
            key={b.id}
          >
            <span className="fusion-award-symbol">{emoji[b.id] || '🏅'}</span>
            <h3>{b.title}</h3>
            <div className="fusion-award-winners">
              {winners.slice(0, 3).map(e => {
                const m = report.members.find(m => m.id === e.memberId);
                return (
                  m && (
                    <button
                      type="button"
                      key={m.id}
                      className="rank-member-motion"
                      data-rank={e.rank}
                      onClick={() => onMember(m)}
                    >
                      <Avatar member={m} size="small" />
                      <span>{m.name}</span>
                    </button>
                  )
                );
              })}
              {winners.length > 3 && <span>等 {winners.length} 位并列</span>}
            </div>
            <strong>
              {winners.length
                ? number(winners[0].value, b.id === 'long' ? 1 : 0)
                : '—'}{' '}
              <small>{b.unit}</small>
            </strong>
            <p>
              {winners.length > 1
                ? `${winners.length} 位群友并列第一`
                : winners.length
                  ? '本时段位居榜首'
                  : '暂无符合口径的记录'}
            </p>
            <button
              type="button"
              className="g-text-button"
              onClick={() => onBoard(b.id)}
            >
              查看榜单 <ArrowRight size={12} />
            </button>
          </article>
        );
      })}
    </div>
  );
}

export function ReportBoundary({ report }: { report: GroupReport }) {
  return (
    <div className="report-boundary">
      <Sparkles size={17} />
      <p>
        AI 观察仅描述 {report.period.label}{' '}
        的聊天表现。图片、语音与视频内容未识别；数字按消息记录统计。
        <span>
          <MessageCircle size={12} /> {number(report.stats.rawMessages)}{' '}
          条原始记录 · {number(report.stats.systemMessages)} 条系统记录单独计算
        </span>
      </p>
    </div>
  );
}
