import type { GroupMember } from '@/lib/group/reportSchema';
import { Flame, ScanFace } from 'lucide-react';
import './EvaluationMotion.css';

export type EvaluationMode = 'objective' | 'roast';

export function EvaluationSwitch({
  mode,
  onMode,
  neutral = false,
}: {
  mode: EvaluationMode;
  onMode: (mode: EvaluationMode) => void;
  neutral?: boolean;
}) {
  return (
    <div className="evaluation-control" data-mode={neutral ? undefined : mode}>
      <div className="evaluation-switch g-tabs" aria-label="评价方式">
        <button
          type="button"
          data-mode="objective"
          aria-pressed={mode === 'objective'}
          className={mode === 'objective' ? 'active' : ''}
          onClick={() => onMode('objective')}
        >
          <ScanFace size={14} />
          客观评价
        </button>
        <button
          type="button"
          data-mode="roast"
          aria-pressed={mode === 'roast'}
          className={mode === 'roast' ? (neutral ? 'active' : 'active roast-active') : ''}
          onClick={() => onMode('roast')}
        >
          <Flame size={14} />
          毒舌评价
        </button>
      </div>
    </div>
  );
}

export function memberEvaluation(member: GroupMember, mode: EvaluationMode) {
  const p = member.profile;
  if (mode === 'roast')
    return (
      p?.roast || {
        label: '本事还没开麦',
        description: '这份报告暂无毒舌评价，可在设置中重新进行 AI 分析。',
        evidenceIds: [],
      }
    );
  return {
    label: p?.label || '',
    description: p?.description || '',
    evidenceIds: p?.evidenceIds || [],
  };
}
