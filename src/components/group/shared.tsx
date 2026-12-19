import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { ArrowUpRight, MessageCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';

export const number = (value: number, digits = 0) =>
  value.toLocaleString('zh-CN', { maximumFractionDigits: digits });
export function Avatar({
  member,
  size = 'medium',
}: {
  member: Pick<GroupMember, 'id' | 'name' | 'avatar'>;
  size?: 'small' | 'medium' | 'large';
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const colors = ['peach', 'sage', 'lilac', 'sand', 'rose', 'blue'];
  const color =
    colors[Number(member.id.replace(/\D/g, '')) % colors.length] || 'sage';
  return (
    <span className={`member-avatar ${size} ${color}`}>
      {member.avatar && failedSource !== member.avatar ? (
        <img
          src={member.avatar}
          alt={member.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSource(member.avatar)}
        />
      ) : (
        <span>{[...member.name][0]}</span>
      )}
    </span>
  );
}
export function EvidenceLink({
  ids,
  onEvidence,
  label,
}: { ids: string[]; onEvidence: (ids: string[]) => void; label?: string }) {
  return ids.length ? (
    <button
      type="button"
      className="evidence-link"
      onClick={() => onEvidence(ids)}
    >
      <MessageCircle size={12} />
      {label || `${ids.length} 条原文依据`}
      <ArrowUpRight size={11} />
    </button>
  ) : (
    <span className="no-evidence">暂无原文引用</span>
  );
}
export function SectionTitle({
  title,
  text,
  action,
}: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="g-section-title">
      <div>
        <h2>{title}</h2>
        {text && <span>{text}</span>}
      </div>
      {action}
    </div>
  );
}
export function AIStamp({
  model,
  available = true,
}: { model?: string; available?: boolean }) {
  return (
    <span
      className="ai-stamp"
      title={available && model ? `分析模型：${model}` : undefined}
    >
      <Sparkles size={11} />
      {available ? 'AI 解析' : '消息统计'}
    </span>
  );
}
export function resolveMembers(report: GroupReport, ids: string[]) {
  return ids.flatMap(id => {
    const m = report.members.find(m => m.id === id);
    return m ? [m] : [];
  });
}
