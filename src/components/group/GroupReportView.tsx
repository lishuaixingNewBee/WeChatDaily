import { hasDailyAnalysis } from '@/lib/group/reportDates';
import type { GroupReport } from '@/lib/group/reportSchema';
import { evidenceQuote } from '@/lib/group/reportSignals';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  List,
  Quote,
  Sparkles,
} from 'lucide-react';
import type { ReportViewProps } from './OverviewDashboard';
import { CatchphraseCard, ReportBoundary } from './ReportWidgets';
import './ReportEntrance.css';
import {
  AIStamp,
  Avatar,
  EvidenceLink,
  SectionTitle,
  resolveMembers,
} from './shared';

const SECTIONS = [
  ['report-summary', '01', '三句话，读懂今天'],
  ['report-topics', '02', '话题脉络'],
  ['report-moments', '03', '高光时间线'],
  ['report-tasks', '04', '群里约好的事'],
];
export function ReportQuote({
  report,
  ids,
}: { report: GroupReport; ids: string[] }) {
  const e = evidenceQuote(report, ids);
  if (!e) return null;
  const m = report.members.find(m => m.id === e.memberId);
  return (
    <blockquote className="report-original-quote">
      <Quote size={15} />
      <p>
        “{e.text.length > 130 ? `${e.text.slice(0, 130)}…` : e.text}”
        <cite>
          {m?.name || '群友'} {e.time && `· ${e.time.slice(11, 16)}`}
        </cite>
      </p>
    </blockquote>
  );
}
export function GroupReportView({
  report,
  onMember,
  onEvidence,
  onNavigate,
  onCopy,
}: ReportViewProps & { onCopy: () => void }) {
  const range = !!(
    report.period.start &&
    report.period.end &&
    report.period.start !== report.period.end
  );
  const jump = (id: string) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <>
      <div className="fusion-page-heading">
        <div>
          <span className="fusion-kicker">
            AI GROUP REPORT · {report.period.label}
          </span>
          <h1>{range ? '这几天' : '今天'}的群聊，值得翻一翻</h1>
          <p>先看结论，再跟着原话回到现场。</p>
        </div>
        <button type="button" className="g-secondary-button" onClick={onCopy}>
          <Copy size={14} /> 复制群报
        </button>
      </div>
      <section className="g-panel report-keywords" id="report-keywords">
        <div>
          <h2>{range ? '本期' : '今天的'}关键词</h2>
          <span>AI 选词 · 次数核对原文</span>
        </div>
        <div className="keyword-train-window">
          <div className="report-keyword-chips">
            {report.hotWords.map((w, i) => (
              <span
                className="keyword-train-car"
                key={`${report.reportId}-${report.period.label}-${w.text}`}
                style={{ animationDelay: `${i * Math.min(90, 700 / Math.max(1, report.hotWords.length - 1))}ms` }}
              >
                <button
                  type="button"
                  className={`keyword-tag color-tag tag-color-${i % 6}`}
                  onClick={() => onEvidence(w.evidenceIds)}
                >
                  {w.text}
                  <small>{w.count}</small>
                </button>
              </span>
            ))}
            {!report.hotWords.length && <span>当前报告暂无关键词</span>}
          </div>
        </div>
      </section>
      <div className="report-reading-layout">
        <aside className="report-reading-aside">
          <section className="g-panel report-toc">
            <span className="fusion-kicker">
              <List size={15} /> 这份群报
            </span>
            {SECTIONS.filter(
              ([id]) => id !== 'report-tasks' || report.tasks.length,
            ).map(([id, no, label]) => (
              <button type="button" key={id} onClick={() => jump(id)}>
                <small>{no}</small>
                {range ? label.replace('今天', '本期') : label}
                <ArrowRight size={12} />
              </button>
            ))}
          </section>
          <CatchphraseCard report={report} onEvidence={onEvidence} />
          <section className="g-panel report-method-card">
            <Sparkles size={20} />
            <h3>每个判断，都有来处</h3>
            <p>
              AI 读语义，程序算数字。点击原文依据，查看发言人、时间与上下文。
            </p>
            <button
              type="button"
              className="g-text-button"
              onClick={() => onNavigate('members')}
            >
              认识{range ? '本期' : '今天的'}群友 <ArrowRight size={12} />
            </button>
          </section>
        </aside>
        <div className="report-reading-main">
          <section className="g-panel report-lead" id="report-summary">
            <div className="overview-story-top">
              <span className="fusion-kicker">01 · THE ONE-LINER</span>
              <AIStamp
                model={report.analysis.model}
                available={hasDailyAnalysis(report)}
              />
            </div>
            <h2>{report.summary.headline}</h2>
            <p>{report.summary.overview}</p>
            <span className="report-mood">
              <Sparkles size={13} /> {report.summary.mood || '待分析'}
            </span>
            <div className="report-takeaways">
              {report.summary.keyTakeaways.map((t, i) => (
                <article key={t.title}>
                  <span>0{i + 1}</span>
                  <div>
                    <h3>{t.title}</h3>
                    <p>{t.content}</p>
                    <EvidenceLink ids={t.evidenceIds} onEvidence={onEvidence} />
                  </div>
                </article>
              ))}
            </div>
          </section>
          <div id="report-topics" className="report-anchor">
            <SectionTitle
              title="02 · 话题脉络"
              text={`${report.topics.length} 个话题，${report.topics.length} 种打开方式`}
            />
          </div>
          <div className="report-topics-grid">
            {report.topics.map((t, i) => (
              <article className="g-panel report-topic" key={t.id}>
                <div className="topic-full-top">
                  <span className={`topic-index tone-${i % 3}`}>0{i + 1}</span>
                  <h3>{t.title}</h3>
                </div>
                <p>{t.summary}</p>
                <ReportQuote report={report} ids={t.evidenceIds} />
                <div className="report-topic-foot">
                  <div className="topic-members">
                    {resolveMembers(report, t.memberIds)
                      .slice(0, 3)
                      .map(m => (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => onMember(m)}
                        >
                          <Avatar member={m} size="small" />
                        </button>
                      ))}
                  </div>
                  <EvidenceLink
                    ids={t.evidenceIds}
                    onEvidence={onEvidence}
                    label="回查原话"
                  />
                </div>
              </article>
            ))}
          </div>
          <div id="report-moments" className="report-anchor">
            <SectionTitle
              title="03 · 高光时间线"
              text="值得再看一遍的金句与片段"
            />
          </div>
          <section className="g-panel report-timeline">
            {report.moments.map((m, i) => {
              const e = evidenceQuote(report, m.evidenceIds);
              return (
                <article key={m.id}>
                  <div className="timeline-marker">
                    <span />
                    {e?.time ? (
                      <time>{e.time.slice(11, 16)}</time>
                    ) : (
                      <small>片段 {i + 1}</small>
                    )}
                  </div>
                  <div className="timeline-body">
                    <span className="fusion-kicker">
                      {m.kind === 'quote'
                        ? range
                          ? '本期金句'
                          : '今日金句'
                        : m.kind === 'decision'
                          ? '讨论决定'
                          : '群聊片段'}
                    </span>
                    <h3>{m.title}</h3>
                    <p>{m.description}</p>
                    <ReportQuote report={report} ids={m.evidenceIds} />
                    <EvidenceLink ids={m.evidenceIds} onEvidence={onEvidence} />
                  </div>
                </article>
              );
            })}
            {!report.moments.length && (
              <p className="g-empty-small">当前报告暂无高光片段。</p>
            )}
          </section>
          {report.tasks.length > 0 && (
            <div id="report-tasks" className="report-anchor">
              <SectionTitle
                title="04 · 群里约好的事"
                text="区分提议与明确约定"
              />
              <div className="report-task-list">
                {report.tasks.map(t => (
                  <article className="g-panel" key={t.id}>
                    <CheckCircle2 size={19} />
                    <div>
                      <h3>
                        {t.title}{' '}
                        <small>
                          {t.status === 'confirmed' ? '已明确' : '提议中'}
                        </small>
                      </h3>
                      <p>{t.description}</p>
                      <EvidenceLink
                        ids={t.evidenceIds}
                        onEvidence={onEvidence}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <ReportBoundary report={report} />
    </>
  );
}
