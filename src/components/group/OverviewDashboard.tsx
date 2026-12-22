import { hasDailyAnalysis } from '@/lib/group/reportDates';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { OverviewMetrics } from './OverviewMetrics';
import { GroupSpotlight } from './GroupSpotlight';
import { GroupAvatarControl } from './GroupAvatarControl';
import { GroupNameTyping } from './GroupNameTyping';
import { ReportDateBadge } from './ReportDateBadge';
import {
  AwardsWall,
  CatchphraseCard,
  ReportBoundary,
  SignalsStrip,
} from './ReportWidgets';
import {
  AIStamp,
  Avatar,
  EvidenceLink,
  SectionTitle,
  resolveMembers,
} from './shared';
import './GroupArchive.css';
import { QuoteQuiz } from './QuoteQuiz';
import { AuthorWatermark } from './AuthorWatermark';

export type ReportViewProps = {
  report: GroupReport;
  onMember: (m: GroupMember) => void;
  onEvidence: (ids: string[], commentary?: string) => void;
  onNavigate: (id: string) => void;
  onGroupAvatar: (value: string) => void;
  onToast: (text: string) => void;
};
export function OverviewDashboard({
  report,
  onMember,
  onEvidence,
  onNavigate,
  onGroupAvatar,
  onToast,
  animateName = true,
}: ReportViewProps & { animateName?: boolean }) {
  const range = !!(
    report.period.start &&
    report.period.end &&
    report.period.start !== report.period.end
  );
  const scope = range ? '本期' : '今日';
  return (
    <>
      <div className="overview-intro overview-spotlight-row">
        <section className="g-panel archive-header">
          <GroupAvatarControl
            avatar={report.group.avatar}
            onUpload={onGroupAvatar}
            onToast={onToast}
          />
          <div>
            <span className="fusion-kicker">
              <CalendarDays size={13} /> 群聊档案
            </span>
            <GroupNameTyping key={report.group.name} name={report.group.name} animate={animateName} />
            <p>
              {range ? '这些天群里聊啥了？' : '今天群里聊啥了？'} ·{' '}
              {report.stats.activeMembers} 位群友发言
            </p>
          </div>
          <button
            type="button"
            className="g-secondary-button"
            onClick={() => onNavigate('import')}
          >
            切换群聊 <ArrowUpRight size={13} />
          </button>
          <ReportDateBadge period={report.period} />
        </section>
        <GroupSpotlight key={report.reportId + report.period.label} report={report} onMember={onMember} onEvidence={onEvidence} />
        <OverviewMetrics report={report} animate={animateName} />
      </div>
      <div className="overview-story-grid">
        <section className="g-panel overview-story">
          <div className="overview-story-top">
            <span className="fusion-kicker">
              <Sparkles size={15} /> 本事的{scope}总结
            </span>
            <AIStamp
              model={report.analysis.model}
              available={hasDailyAnalysis(report)}
            />
          </div>
          <h2>{report.summary.headline}</h2>
          <p>{report.summary.overview}</p>
          {report.summary.mood && <div className="story-mood"><span>群聊氛围</span>{report.summary.mood}</div>}
          <div className="overview-story-foot">
            <span>
              {report.topics.length} 个话题 <i /> {report.moments.length} 个高光
            </span>
            <button
              type="button"
              className="g-primary-button"
              onClick={() => onNavigate('report')}
            >
              <BookOpen size={15} /> 翻开{scope}群报 <ArrowRight size={14} />
            </button>
          </div>
          <AuthorWatermark />
        </section>
        <div className="overview-story-side">
          <CatchphraseCard report={report} onEvidence={onEvidence} />
          <QuoteQuiz key={`${report.reportId}-${report.period.label}`} report={report} />
        </div>
      </div>
      <SectionTitle
        title={`${range ? '这些天' : '今天'}，群聊围着这些事转`}
        text="挑一个话题，回到聊天现场"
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
          <article
            className="g-panel topic-preview fusion-topic-preview"
            key={t.id}
          >
            <span className={`topic-index tone-${i}`}>0{i + 1}</span>
            <h3>{t.title}</h3>
            <p>{t.summary}</p>
            <div className="topic-preview-bottom">
              <div className="avatar-stack">
                {resolveMembers(report, t.memberIds)
                  .slice(0, 3)
                  .map(m => (
                    <Avatar key={m.id} member={m} size="small" />
                  ))}
                <span>{t.memberIds.length} 位引用群友</span>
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
      <SectionTitle
        title={`四个信号，读懂${range ? '本期' : '今天'}`}
        text="AI 提炼主题，程序核对数字"
      />
      <SignalsStrip report={report} onEvidence={onEvidence} />
      <SectionTitle
        title={`${scope}群聊勋章`}
        text="看看谁接住了这份热闹"
        action={
          <button
            type="button"
            className="g-text-button"
            onClick={() => onNavigate('rankings')}
          >
            完整群英榜 <ArrowRight size={13} />
          </button>
        }
      />
      <AwardsWall
        report={report}
        onMember={onMember}
        onBoard={id => onNavigate(`rankings:${id}`)}
        limit={4}
      />
      <ReportBoundary report={report} />
    </>
  );
}
