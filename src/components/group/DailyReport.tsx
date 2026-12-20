import corgi from '@/assets/group/corgi.webp';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  Lightbulb,
  MessageCircle,
  Quote,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  AIStamp,
  Avatar,
  EvidenceLink,
  SectionTitle,
  number,
  resolveMembers,
} from './shared';
import { AnimatedCount } from './AnimatedCount';

type Props = {
  report: GroupReport;
  onEvidence: (ids: string[]) => void;
  onMember: (m: GroupMember) => void;
  onNavigate: (v: string) => void;
};
export function GroupHero({
  report,
  onImport,
}: { report: GroupReport; onImport: () => void }) {
  return (
    <section className="g-hero">
      <div className="g-hero-content">
        <span className="hero-kicker">
          <span /> YOUR GROUP, YOUR STORY
        </span>
        <h1>
          群里的热闹，
          <br />
          都值得被记住<span>。</span>
        </h1>
        <p>
          聊了什么、谁最有梗、哪些事别忘了。
          <br className="mobile-only" />让 AI 帮你把群聊捋清楚。
        </p>
        <div className="hero-group">
          <img
            src={report.group.avatar || corgi}
            alt={`${report.group.name}群头像`}
          />
          <div>
            <strong>{report.group.name}</strong>
            <span>
              {report.period.label} <i />
              {report.stats.activeMembers} 位群友发言
            </span>
          </div>
          <button type="button" onClick={onImport}>
            切换群聊 <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
      <div className="g-hero-illustration" aria-hidden="true">
        <span className="hero-orbit orbit-a" />
        <span className="hero-orbit orbit-b" />
        <span className="hero-spark spark-a">✦</span>
        <span className="hero-spark spark-b">✧</span>
        <div className="hero-chat bubble-a">
          <span>今天群里聊啥了？</span>
          <MessageCircle size={14} />
        </div>
        <img src={corgi} alt="" />
        <div className="hero-chat bubble-b">
          <CheckCircle2 size={14} />
          本事不大，理群一把好手
        </div>
      </div>
    </section>
  );
}
export function OverviewMetrics({ report, animate = false }: { report: GroupReport; animate?: boolean }) {
  const cards = [
    {
      title: '聊天消息',
      value: <AnimatedCount value={report.stats.totalMessages} animate={animate} />,
      unit: '条',
      text: `已排除 ${report.stats.systemMessages} 条系统消息`,
      icon: MessageCircle,
      color: 'peach',
    },
    {
      title: '发言群友',
      value: <AnimatedCount value={report.stats.activeMembers} animate={animate} />,
      unit: '位',
      text:
        report.group.memberCount === null
          ? '当前记录中至少发言一次'
          : `群内共 ${report.group.memberCount} 位成员`,
      icon: Users,
      color: 'sage',
    },
    {
      title: '最热闹时段',
      value: report.stats.peakHour
        ? `${String(report.stats.peakHour.hour).padStart(2, '0')}:00`
        : '—',
      unit: '',
      text: report.stats.peakHour
        ? `这个小时聊了 ${report.stats.peakHour.count} 条`
        : '记录未提供可用时间',
      icon: Flame,
      color: 'lilac',
    },
    {
      title: '群聊氛围',
      value: report.summary.mood || '待分析',
      unit: '',
      text: 'AI 根据当前时段提炼',
      icon: Sparkles,
      color: 'sand',
    },
  ];
  return (
    <div className="g-metrics">
      {cards.map(c => (
        <article key={`${report.reportId}:${report.period.start}:${report.period.end}:${c.title}`}>
          <div>
            <span>{c.title}</span>
            <span className={`g-metric-icon ${c.color}`}>
              <c.icon size={17} />
            </span>
          </div>
          <strong className={c.title === '群聊氛围' ? 'mood-value' : ''}>
            {c.value}
            <small>{c.unit}</small>
          </strong>
          <p>{c.text}</p>
        </article>
      ))}
    </div>
  );
}
export function DailyReport({
  report,
  onEvidence,
  onMember,
  onNavigate,
}: Props) {
  const leaderBoard =
    report.rankings.find(b => b.id === 'messages') || report.rankings[0];
  return (
    <>
      <OverviewMetrics report={report} />
      <div className="daily-columns">
        <section className="g-panel daily-summary">
          <div className="panel-top">
            <span className="panel-icon sage">
              <Sparkles size={18} />
            </span>
            <div>
              <h2>今日群聊速读</h2>
              <span>没空爬楼？先看这里</span>
            </div>
            <AIStamp model={report.analysis.model} />
          </div>
          <h3>{report.summary.headline}</h3>
          <p className="summary-overview">{report.summary.overview}</p>
          <div className="takeaways">
            {report.summary.keyTakeaways.map((t, i) => (
              <div key={t.title}>
                <span className="takeaway-index">0{i + 1}</span>
                <div>
                  <strong>{t.title}</strong>
                  <p>{t.content}</p>
                  <EvidenceLink ids={t.evidenceIds} onEvidence={onEvidence} />
                </div>
              </div>
            ))}
          </div>
          <div className="panel-footer">
            <span>
              <CheckCircle2 size={12} />
              每个发现，都有原文可查
            </span>
            <button type="button" onClick={() => onNavigate('topics')}>
              展开全部话题 <ArrowRight size={13} />
            </button>
          </div>
        </section>
        <div className="daily-right">
          <section className="g-panel compact-ranking">
            <div className="panel-top">
              <span className="panel-icon sand">
                <Trophy size={18} />
              </span>
              <div>
                <h2>今日话痨榜</h2>
                <span>谁是群里的活力担当</span>
              </div>
              <button
                type="button"
                className="g-icon-button"
                aria-label="查看所有排行榜"
                onClick={() => onNavigate('rankings')}
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
            <div className="compact-rank-list">
              {leaderBoard?.entries.slice(0, 5).map(e => {
                const m = report.members.find(m => m.id === e.memberId);
                return (
                  m && (
                    <button
                      type="button"
                      key={e.memberId}
                      onClick={() => onMember(m)}
                    >
                      <span className={`rank-number rank-${e.rank}`}>
                        {String(e.rank).padStart(2, '0')}
                      </span>
                      <Avatar member={m} />
                      <span className="rank-name">{m.name}</span>
                      <strong>
                        {number(e.value)}
                        <small>{leaderBoard.unit}</small>
                      </strong>
                    </button>
                  )
                );
              })}
            </div>
            <button
              type="button"
              className="full-width-link"
              onClick={() => onNavigate('rankings')}
            >
              看看表情、接话与深夜榜 <ArrowRight size={13} />
            </button>
          </section>
          <section className="daily-note">
            <span className="g-note-icon">
              <Lightbulb size={18} />
            </span>
            <div>
              <strong>本事的分析小贴士</strong>
              <p>
                “性格”在这里指群聊中的表达风格。只有一天的记录，就认真讲这一天的故事。
              </p>
              <button type="button" onClick={() => onNavigate('members')}>
                认识今天的群友 <ArrowUpRight size={12} />
              </button>
            </div>
          </section>
        </div>
      </div>
      <SectionTitle
        title="大家都在聊什么"
        text="AI 提炼的主要话题"
        action={
          <button
            type="button"
            className="g-text-button"
            onClick={() => onNavigate('topics')}
          >
            全部话题 <ArrowRight size={13} />
          </button>
        }
      />
      <div className="topic-preview-grid">
        {report.topics.slice(0, 3).map((t, i) => (
          <article className="g-panel topic-preview" key={t.id}>
            <div>
              <span className={`topic-index tone-${i}`}>0{i + 1}</span>
              <span className="topic-label">{t.keywords[0] || '今日话题'}</span>
            </div>
            <h3>{t.title}</h3>
            <p>{t.summary}</p>
            <div className="topic-preview-bottom">
              <div className="avatar-stack">
                {resolveMembers(report, t.memberIds)
                  .slice(0, 4)
                  .map(m => (
                    <Avatar key={m.id} member={m} size="small" />
                  ))}
                <span>{t.memberIds.length} 位参与</span>
              </div>
              <EvidenceLink
                ids={t.evidenceIds}
                onEvidence={onEvidence}
                label="看原文"
              />
            </div>
          </article>
        ))}
      </div>
      {report.tasks.length > 0 && (
        <>
          <SectionTitle title="群里约好的事" text="只记录有原文依据的行动" />
          <div className="task-list">
            {report.tasks.map(t => (
              <article key={t.id}>
                <span className="task-check">
                  <CheckCircle2 size={18} />
                </span>
                <div>
                  <h3>
                    {t.title}
                    <small>
                      {t.status === 'confirmed' ? '已明确' : '提议中'}
                    </small>
                  </h3>
                  <p>{t.description}</p>
                  <EvidenceLink ids={t.evidenceIds} onEvidence={onEvidence} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
export function TopicsView({ report, onEvidence, onMember }: Props) {
  return (
    <>
      <SectionTitle
        title="热聊话题"
        text={`${report.topics.length} 个话题，带你快速跟上群里的节奏`}
        action={<AIStamp model={report.analysis.model} />}
      />
      <div className="topics-full-grid">
        {report.topics.map((t, i) => (
          <article className="g-panel topic-full" key={t.id}>
            <div className="topic-full-top">
              <span className={`topic-index tone-${i % 3}`}>0{i + 1}</span>
              <h3>{t.title}</h3>
            </div>
            <p>{t.summary}</p>
            <div className="topic-keywords">
              {t.keywords.map(k => (
                <span key={k}>#{k}</span>
              ))}
            </div>
            <div className="topic-members">
              {resolveMembers(report, t.memberIds)
                .slice(0, 6)
                .map(m => (
                  <button type="button" key={m.id} onClick={() => onMember(m)}>
                    <Avatar member={m} size="small" />
                    <span>{m.name}</span>
                  </button>
                ))}
            </div>
            <EvidenceLink ids={t.evidenceIds} onEvidence={onEvidence} />
          </article>
        ))}
      </div>
      <SectionTitle
        title="群聊高光时刻"
        text="金句、片段和那些值得记住的小事"
      />
      <div className="moments-grid">
        {report.moments.map(m => (
          <article className="g-panel moment-card" key={m.id}>
            <span className="moment-icon">
              <Quote size={21} />
            </span>
            <span className="moment-kind">
              {m.kind === 'quote'
                ? '今日金句'
                : m.kind === 'decision'
                  ? '讨论决定'
                  : '群聊片段'}
            </span>
            <h3>{m.title}</h3>
            <p>{m.description}</p>
            <EvidenceLink ids={m.evidenceIds} onEvidence={onEvidence} />
          </article>
        ))}
      </div>
      <SectionTitle title="今日群聊热词" text="AI 选词，出现次数由原文核对" />
      <div className="g-panel word-cloud">
        {report.hotWords.map((w, i) => (
          <button
            type="button"
            key={w.text}
            className={`word-tone-${i % 4}`}
            style={{
              fontSize: `${Math.min(30, 14 + Math.sqrt(w.count) * 2)}px`,
            }}
            onClick={() => onEvidence(w.evidenceIds)}
          >
            {w.text}
            <small>{w.count}</small>
          </button>
        ))}
      </div>
    </>
  );
}
