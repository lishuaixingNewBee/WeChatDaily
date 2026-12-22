import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { buildNetworkInsights } from '@/lib/group/networkInsights';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ReportQuote } from './GroupReportView';
import { MemberDirectory } from './MemberDirectory';
import {
  type EvaluationMode,
  EvaluationSwitch,
  memberEvaluation,
} from './MemberEvaluation';
import { SectionTitle } from './shared';
import { NetworkMemberAvatar } from './NetworkBubble';
import './MembersView.css';
import { AuthorWatermark } from './AuthorWatermark';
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
  const [expanded, setExpanded] = useState(false);
  const insights = useMemo(() => buildNetworkInsights(report), [report]);
  const profiles = useMemo(
    () =>
      report.members
        .filter(
          m => m.profile?.status === 'ready' && !!m.profile.description.trim(),
        )
        .sort(
          (a, b) =>
            (b.profile?.traits.length || 0) - (a.profile?.traits.length || 0) ||
            b.stats.messages - a.stats.messages,
        ),
    [report],
  );
  const members = profiles.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  const visible = expanded || search ? members : members.slice(0, 6);
  const ready = profiles.length;
  return (
    <>
      <SectionTitle
        title="群里的他们，今天是什么角色？"
        text={ready ? `${ready} 位群友已有画像 · 点击打开完整档案` : '群友的发言和互动，都能在下方查看'}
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
          <span className="member-list-count">{search ? `找到 ${members.length} 位有画像的群友` : `成员画像 · ${ready} 位`}</span>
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
        {!!ready && <div className="member-evaluation-toolbar">
          <EvaluationSwitch mode={mode} onMode={onMode} />
        </div>}
      </div>
      {!!visible.length && <div className="member-grid">
        {visible.map(
          m => {
            const evaluation = memberEvaluation(m, mode);
            return (
              <article
                className={`g-panel member-card ${mode === 'roast' ? 'roast-card' : ''}`}
                key={m.id}
                onClick={event => {
                  if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node) || (event.target as Element).closest(
                    'button, a, input, select, textarea, [role="button"], [role="link"]',
                  )) return;
                  const selection = window.getSelection();
                  if (selection?.toString() && event.currentTarget.contains(selection.anchorNode)) return;
                  onMember(m);
                }}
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
                ) : null}
                <AuthorWatermark />
              </article>
            );
          },
        )}
      </div>}
      {!search && members.length > 6 && <button type="button" className="full-width-link member-profiles-expand"
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? '收起更多画像' : `展开更多画像 · 还有 ${members.length - 6} 位`}
        <ChevronDown size={14} className={expanded ? 'rotated' : ''} />
      </button>}
      {!!search && !members.length && report.members.some(m => m.name.toLowerCase().includes(search.toLowerCase())) &&
        <p className="member-list-note">匹配的群友暂无画像，可在下方查看发言和互动。</p>}
      <MemberDirectory report={report} search={search} onMember={onMember} />
    </>
  );
}
