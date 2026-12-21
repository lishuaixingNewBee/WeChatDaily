import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { buildNetworkInsights } from '@/lib/group/networkInsights';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ReportQuote } from './GroupReportView';
import { MemberDirectory } from './MemberDirectory';
import {
  type EvaluationMode,
  EvaluationSwitch,
  memberEvaluation,
} from './MemberEvaluation';
import { AIStamp, SectionTitle } from './shared';
import { NetworkMemberAvatar } from './NetworkBubble';
type Props = {
  report: GroupReport;
  onMember: (m: GroupMember) => void;
  onEvidence: (ids: string[]) => void;
  mode: EvaluationMode;
  onMode: (mode: EvaluationMode) => void;
  onManageAvatars: () => void;
};
export function MembersView({
  report,
  onMember,
  mode,
  onMode,
  onManageAvatars,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('featured');
  const insights = useMemo(() => buildNetworkInsights(report), [report]);
  const members = useMemo(
    () =>
      report.members
        .filter(
          m =>
            m.name.toLowerCase().includes(search.toLowerCase()) &&
            (filter === 'insufficient'
              ? !m.profile || m.profile.status === 'insufficient'
              : m.profile?.status === 'ready'),
        )
        .sort(
          (a, b) =>
            (filter === 'featured'
              ? (b.profile?.traits.length || 0) -
                (a.profile?.traits.length || 0)
              : 0) || b.stats.messages - a.stats.messages,
        ),
    [report, search, filter],
  );
  const ready = report.members.filter(
    m => m.profile?.status === 'ready',
  ).length;
  return (
    <>
      <SectionTitle
        title="群里的他们，今天是什么角色？"
        text={`${ready} 位群友已有画像 · 依据当天原话，点击打开完整档案`}
        action={
          <button
            type="button"
            className="g-secondary-button"
            onClick={onManageAvatars}
          >
            管理成员信息
          </button>
        }
      />
      <div className="member-controls">
        <div className="members-toolbar">
          <div className="g-tabs">
            {[
              ['featured', '精选画像'],
              ['ready', '全部画像'],
              ['insufficient', '资料较少'],
            ].map(([id, title]) => (
              <button
                type="button"
                key={id}
                className={filter === id ? 'active' : ''}
                onClick={() => setFilter(id)}
              >
                {title}
                {id === 'ready' && <span>{ready}</span>}
              </button>
            ))}
          </div>
          <label className="g-search">
            <Search size={14} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="搜索成员画像"
              placeholder="搜索群友昵称…"
            />
          </label>
        </div>
        <div className="member-evaluation-toolbar">
          <EvaluationSwitch mode={mode} onMode={onMode} />
        </div>
      </div>
      <div className="member-grid">
        {(filter === 'featured' && !search ? members.slice(0, 6) : members).map(
          m => {
            const evaluation = memberEvaluation(m, mode);
            return (
              <article
                className={`g-panel member-card ${mode === 'roast' ? 'roast-card' : ''}`}
                key={m.id}
              >
                <div className="member-card-head">
                  <NetworkMemberAvatar member={m} labels={insights.memberLabels.get(m.id) || []} onClick={() => onMember(m)} />
                  <div>
                    <h3>{m.name}</h3>
                    <span>
                      {m.stats.messages} 条发言 · {m.stats.textMessages} 条文本
                    </span>
                  </div>
                  <button
                    type="button"
                    className="g-icon-button"
                    aria-label={`查看${m.name}的画像`}
                    onClick={() => onMember(m)}
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
                {m.profile?.status === 'ready' ? (
                  <>
                    <div
                      className="evaluation-copy"
                      data-mode={mode}
                      key={`${m.id}-${mode}`}
                    >
                      <span className="personality-label">
                        <Sparkles size={12} />
                        {evaluation.label}
                      </span>
                      <p className="member-description" key={`${m.id}-${mode}`}>
                        {evaluation.description}
                      </p>
                      {mode === 'objective' && (
                        <div className="member-traits">
                          {m.profile.traits.slice(0, 3).map((t, i) => (
                            <span
                              className={`color-tag tag-color-${i % 6}`}
                              key={t.label}
                            >
                              {t.label}
                            </span>
                          ))}
                        </div>
                      )}
                      <ReportQuote
                        report={report}
                        ids={evaluation.evidenceIds}
                      />
                    </div>
                    <div className="member-card-metrics">
                      <span>
                        <strong>{m.stats.messages}</strong>发言
                      </span>
                      <span>
                        <strong>{m.stats.replies}</strong>引用回复
                      </span>
                      <span>
                        <strong>{m.stats.emojiMessages}</strong>表情
                      </span>
                    </div>
                    <div className="member-card-bottom">
                      <button type="button" onClick={() => onMember(m)}>
                        打开完整档案 <ArrowRight size={12} />
                      </button>
                      <span>{evaluation.evidenceIds.length} 条原文依据</span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="personality-label insufficient">
                      今天的故事还不够多
                    </span>
                    <p className="member-description" key={`${m.id}-${mode}`}>
                      当前文本较少，暂不形成性格判断。发言和互动统计仍可查看。
                    </p>
                    <div className="member-card-bottom">
                      <button type="button" onClick={() => onMember(m)}>
                        看看 TA 的发言 <ArrowRight size={12} />
                      </button>
                      <span>待更多文本</span>
                    </div>
                  </>
                )}
              </article>
            );
          },
        )}
      </div>
      <MemberDirectory report={report} search={search} onMember={onMember} />
      {!members.length && <div className="g-empty-small">没有匹配的群友</div>}
    </>
  );
}
