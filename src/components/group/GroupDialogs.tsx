import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { ChatModelConfig } from '@/lib/group/ai';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import {
  Braces,
  Fingerprint,
  CheckCircle2,
  MessageCircle,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { MemberCelebration } from './MemberCelebration';
import { MemberReactions } from './MemberReactions';
import {
  type EvaluationMode,
  EvaluationSwitch,
  memberEvaluation,
} from './MemberEvaluation';
import { Avatar, EvidenceLink, number } from './shared';
import { MemberConnections } from './MemberConnections';
import { IdentityCard } from './IdentityCard';
import './MemberDialog.css';
import { AuthorWatermark } from './AuthorWatermark';

export function EvidenceDialog({
  ids,
  commentary,
  report,
  onClose,
}: { ids: string[]; commentary?: string; report: GroupReport; onClose: () => void }) {
  const [context, setContext] = useState(false);
  const wanted = new Set(ids);
  const records = report.evidence.filter(
    (e, i) =>
      wanted.has(e.id) ||
      (context &&
        report.evidence
          .slice(Math.max(0, i - 2), i + 3)
          .some(n => wanted.has(n.id))),
  );
  const members = new Map(report.members.map(m => [m.id, m]));
  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="g-dialog evidence-dialog">
        <DialogHeader>
          <DialogTitle>
            <MessageCircle size={19} />
            原文回溯
          </DialogTitle>
          <DialogDescription>
            {report.group.name} · 本报告中的 {ids.length} 条引用
          </DialogDescription>
        </DialogHeader>
        <div className="evidence-toolbar">
          <span>引用来源：{report.period.label}</span>
          <label>
            <input
              type="checkbox"
              checked={context}
              onChange={e => setContext(e.target.checked)}
            />
            显示前后两条上下文
          </label>
        </div>
        <div className="evidence-scroll">
          {commentary && <section className="spotlight-full-comment"><h3>完整评语</h3><p>{commentary}</p></section>}
          {records.map(e => {
            const m = e.memberId ? members.get(e.memberId) : null;
            return (
              <article
                className={`evidence-record ${wanted.has(e.id) ? 'highlighted' : 'context'}`}
                key={e.id}
              >
                <div className="evidence-record-head">
                  {m ? (
                    <Avatar member={m} size="small" />
                  ) : (
                    <span className="event-avatar">
                      <MessageCircle size={13} />
                    </span>
                  )}
                  <strong>{m?.name || '群事件'}</strong>
                  <time>{e.time || '未提供时间'}</time>
                  <span>{wanted.has(e.id) ? '引用原文' : '上下文'}</span>
                </div>
                {e.replyToMemberId && (
                  <div className="evidence-reply">
                    引用回复 {members.get(e.replyToMemberId)?.name || '群友'}
                  </div>
                )}
                <p>{e.text}</p>
                <code>{e.id}</code>
              </article>
            );
          })}
          {!records.length && (
            <div className="g-empty-small">这份报告中没有对应原文。</div>
          )}
        </div>
        <div className="dialog-footnote">
          图片和视频仅展示消息类型；报告不包含原始媒体下载凭据。
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MemberDialog({
  member: m,
  celebrate = false,
  mode,
  onMode,
  report,
  onClose,
  onEvidence,
}: {
  member: GroupMember;
  celebrate?: boolean;
  mode: EvaluationMode;
  onMode: (mode: EvaluationMode) => void;
  report: GroupReport;
  onClose: () => void;
  onEvidence: (ids: string[]) => void;
}) {
  const p = m.profile;
  const [cardOpen, setCardOpen] = useState(false);
  const avatarRef = useRef<HTMLSpanElement>(null);
  const evaluation = memberEvaluation(m, mode);
  const own = report.evidence.filter(e => e.memberId === m.id);
  return (
    <><Dialog
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="g-dialog member-dialog">
        <div className="member-dialog-heading"><DialogHeader>
          <DialogTitle>群友小档案</DialogTitle>
          <DialogDescription>
            仅依据 {report.period.label} 的群聊表达和互动
          </DialogDescription>
        </DialogHeader>
          <button type="button" className="g-secondary-button member-identity-action" onClick={() => setCardOpen(true)}>
            <Fingerprint size={14} />群聊身份证
          </button>
        </div>
        {celebrate && <MemberCelebration key={m.id} />}
        <div className="member-dialog-hero">
          <span className="member-reaction-avatar" ref={avatarRef}>
            <Avatar member={m} size="large" />
          </span>
          <div>
            <h2 title={m.name}>{m.name}</h2>
            <span className="evaluation-label" data-mode={mode} key={mode}>
              {p?.status === 'ready' ? evaluation.label : '当前文本资料不足'}
            </span>
            <EvaluationSwitch mode={mode} onMode={onMode} />
          </div>
          <MemberReactions key={m.id} name={m.name} avatarRef={avatarRef} />
        </div>
        <div className="member-dialog-stats">
          {[
            ['发言', m.stats.messages, '条'],
            ['引用回复', m.stats.replies, '次'],
            ['被回复', m.stats.receivedReplies, '次'],
            ['文本均长', m.stats.averageTextLength, '字'],
          ].map(([label, value, unit]) => (
            <div key={label}>
              <strong>
                {number(Number(value), 1)}
                <small>{unit}</small>
              </strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <section
          className="member-dialog-scroll"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 让键盘用户聚焦正文后使用方向键滚动长档案。
          tabIndex={0}
          aria-label="群友画像与原文内容"
        >
          <div className="member-profile-main">
          {p?.status === 'ready' ? (
            <>
              <section
                className="profile-description evaluation-copy"
                data-mode={mode}
                key={mode}
              >
                <h3>
                  <Sparkles size={16} />
                  {mode === 'roast' ? '本事的毒舌点评' : 'TA 在群里的样子'}{' '}
                  <small>
                    置信度：
                    {p.confidence === 'high'
                      ? '较高'
                      : p.confidence === 'medium'
                        ? '中等'
                        : '较低'}
                  </small>
                </h3>
                <p>{evaluation.description}</p>
                <EvidenceLink
                  ids={evaluation.evidenceIds}
                  onEvidence={onEvidence}
                />
              </section>
              <section className="profile-traits">
                <h3>客观表达特点</h3>
                {p.traits.map(t => (
                  <article key={t.label}>
                    <strong>{t.label}</strong>
                    <p>{t.description}</p>
                    <EvidenceLink ids={t.evidenceIds} onEvidence={onEvidence} />
                  </article>
                ))}
              </section>
              <section className="profile-tags">
                <div>
                  <h3>常聊的兴趣</h3>
                  <div>
                    {p.interests.map((t, i) => (
                      <span className={`color-tag tag-color-${i % 6}`} key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3>交流方式</h3>
                  <div>
                    {p.communicationStyle.map((t, i) => (
                      <span
                        className={`color-tag tag-color-${(i + 2) % 6}`}
                        key={t}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              <section className="profile-community">
                <h3>
                  <UsersIcon />
                  群友眼中的 TA
                </h3>
                <p>{p.communityView || '当前记录中没有足够明确的他人评价。'}</p>
                {p.communityView && (
                  <EvidenceLink
                    ids={p.communityEvidenceIds}
                    onEvidence={onEvidence}
                  />
                )}
              </section>
            </>
          ) : (
            <div className="profile-insufficient">
              <MessageCircle size={27} />
              <h3>再多聊一点，故事就更完整</h3>
              <p>
                当前记录中的文本不足以生成可靠画像，仍可查看 TA
                的发言与互动统计。
              </p>
            </div>
          )}
          </div>
          <aside className="member-profile-side" aria-label="群友互动与最近发言">
          <MemberConnections key={m.id} report={report} memberId={m.id} onEvidence={onEvidence} />
          <section className="profile-recent">
            <h3>
              最近的群聊发言{' '}
              <button
                type="button"
                className="g-text-button"
                onClick={() => onEvidence(own.slice(-20).map(e => e.id))}
                disabled={!own.length}
              >
                回看原文
              </button>
            </h3>
            {own.slice(-4).map(e => (
              <article key={e.id}>
                <span>{e.time?.slice(11) || '无时间'}</span>
                <p>{e.text}</p>
              </article>
            ))}
          </section>
          </aside>
        </section>
        <div className="dialog-footnote">
          <CheckCircle2 size={12} />
          画像反映当前时段的表达风格，证据越充分，分析越具体。
        </div>
        <AuthorWatermark />
      </DialogContent>
    </Dialog>
    {cardOpen && <IdentityCard key={m.id} member={m} report={report} onClose={() => setCardOpen(false)} />}
    </>
  );
}
function UsersIcon() {
  return <MessageCircle size={15} />;
}

export function ModelDialog({
  config,
  onClose,
  onSave,
}: {
  config: ChatModelConfig;
  onClose: () => void;
  onSave: (c: ChatModelConfig) => void;
}) {
  const [draft, setDraft] = useState(config);
  const [error, setError] = useState('');
  function save() {
    try {
      const url = new URL(draft.endpoint);
      if (
        url.protocol !== 'https:' &&
        !(
          url.protocol === 'http:' &&
          ['localhost', '127.0.0.1'].includes(url.hostname)
        )
      )
        throw new Error('请使用 HTTPS 或本机接口地址。');
      if (url.username || url.password)
        throw new Error('接口地址不能包含登录凭据。');
      if (!draft.model.trim()) throw new Error('请填写模型名称。');
      onSave({
        ...draft,
        endpoint: draft.endpoint.trim(),
        model: draft.model.trim(),
        apiKey: draft.apiKey.trim(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : '接口地址无效。');
    }
  }
  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="g-dialog model-dialog">
        <DialogHeader>
          <DialogTitle>
            <Settings2 size={19} />
            AI 模型设置
          </DialogTitle>
          <DialogDescription>
            连接兼容 Chat Completions 的模型，直接解析聊天记录。
          </DialogDescription>
        </DialogHeader>
        <div className="model-fields">
          <label>
            完整接口地址
            <input
              aria-label="模型接口地址"
              placeholder="https://你的服务/v1/chat/completions"
              value={draft.endpoint}
              onChange={e => setDraft({ ...draft, endpoint: e.target.value })}
              autoComplete="off"
            />
          </label>
          <label>
            模型名称
            <input
              aria-label="模型名称"
              placeholder="填写服务提供的 model ID"
              value={draft.model}
              onChange={e => setDraft({ ...draft, model: e.target.value })}
            />
          </label>
          <label>
            API Key <small>如接口需要</small>
            <input
              aria-label="模型 API Key"
              type="password"
              autoComplete="off"
              placeholder="仅在当前页面会话内使用"
              value={draft.apiKey}
              onChange={e => setDraft({ ...draft, apiKey: e.target.value })}
            />
          </label>
        </div>
        <div className="model-note">
          <Sparkles size={16} />
          <p>
            点击“开始 AI
            解析”后，规范化聊天文本会发给你配置的模型。接口需允许网页跨域访问；密钥不会写入报告或浏览器存储。
          </p>
        </div>
        <div className="model-alternative">
          <Braces size={16} />
          <span>
            也可以复制「接口协议」的提示词，用外部 AI 生成 JSON 后直接导入。
          </span>
        </div>
        {error && (
          <div className="g-error" role="alert">
            {error}
          </div>
        )}
        <div className="model-actions">
          <button
            type="button"
            className="g-secondary-button"
            onClick={onClose}
          >
            取消
          </button>
          <button type="button" className="g-primary-button" onClick={save}>
            应用模型配置
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
