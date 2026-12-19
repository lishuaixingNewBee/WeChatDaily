import doubaoExpressions from '@/assets/group/doubao-expressions.webp';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { EvaluationMode } from './MemberEvaluation';
import './EvaluationScene.css';

export type EvaluationSceneChange = {
  from: EvaluationMode;
  to: EvaluationMode;
  sequence: number;
};
const DURATION = 1850;

/** 在页面与档案弹窗之上播放一次昼夜转场，不接管焦点或点击。 */
export function EvaluationScene({
  change,
  onComplete,
}: {
  change: EvaluationSceneChange | null;
  onComplete: () => void;
}) {
  useEffect(() => {
    if (!change) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      onComplete();
      return;
    }
    const timer = setTimeout(onComplete, DURATION);
    const stopIfReduced = () => {
      if (motion.matches) onComplete();
    };
    motion.addEventListener('change', stopIfReduced);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener('change', stopIfReduced);
    };
  }, [change, onComplete]);
  const image = { backgroundImage: `url(${doubaoExpressions})` };
  return (
    <>
      <link rel="preload" as="image" href={doubaoExpressions} />
      {change &&
        createPortal(
          <div
            key={change.sequence}
            className="evaluation-stage"
            data-mode={change.to}
            data-sequence={change.sequence}
            aria-hidden="true"
          >
            <div className="evaluation-scene">
              <div className="evaluation-scene-sky">
                <span className="evaluation-scene-day" />
                <span className="evaluation-scene-night" />
                <span className="evaluation-scene-orbit" />
                <span className="evaluation-scene-stars">✦ · ✧ · ✦</span>
                <span className="evaluation-scene-glow" />
                <span
                  className="evaluation-scene-face evaluation-scene-previous"
                  data-expression={change.from}
                  style={image}
                />
                <span
                  className="evaluation-scene-face evaluation-scene-next"
                  data-expression={change.to}
                  style={image}
                />
                <span className="evaluation-scene-horizon" />
              </div>
              <div className="evaluation-scene-caption">
                <strong>
                  {change.to === 'roast' ? '毒舌评价' : '客观评价'}
                </strong>
                <span>
                  {change.to === 'roast'
                    ? '看穿你的套路，开麦。'
                    : '收起锋芒，有一说一。'}
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
