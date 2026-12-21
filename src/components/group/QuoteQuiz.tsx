import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { GroupReport } from '@/lib/group/reportSchema';
import { buildQuiz, quizCandidates } from '@/lib/group/groupPlay';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from './shared';
import './GroupPlay.css';

export function QuoteQuiz({ report }: { report: GroupReport }) {
  const [open, setOpen] = useState(false);
  const available = useMemo(() => report.members.length >= 2 && quizCandidates(report).length > 0, [report]);
  if (!available) return null;
  return <>
    <button type="button" className="g-panel play-quiz-entry" onClick={() => setOpen(true)}>
      <QuizMascot />
      <span className="play-entry-copy"><small className="play-entry-kicker">柯基出题了</small><strong>这句话谁说的？</strong><small>群友一开口，你认得出吗？</small></span>
      <span className="play-entry-action">猜一局 <ArrowRight size={13} /></span>
    </button>
    {open && <QuizDialog key={report.reportId} report={report} onClose={() => setOpen(false)} />}
  </>;
}
function QuizMascot() {
  const mascotRef = useRef<SVGSVGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      pupilsRef.current?.style.setProperty('transform', 'translate(0px, 0px)');
    };
    const update = () => {
      frame = 0;
      const matrix = mascotRef.current?.getScreenCTM();
      if (!matrix || !pupilsRef.current || motion.matches) return;
      const point = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
      const dx = point.x - 48, dy = point.y - 47;
      const distance = Math.hypot(dx, dy);
      const scale = Math.min(distance / 55, 1) / (distance || 1);
      pupilsRef.current.style.transform = `translate(${dx * scale * 3.3}px, ${dy * scale * 3}px)`;
    };
    const follow = (event: PointerEvent) => {
      if (motion.matches || event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) reset(); };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('pointerout', leave, { passive: true });
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reset);
    motion.addEventListener('change', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);
  return <svg ref={mascotRef} className="quiz-mascot" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="45" cy="91" rx="30" ry="4" fill="#b8a0d6" opacity=".18" />
    <g className="quiz-corgi">
      <path className="quiz-corgi-tail" d="M67 73Q93 60 84 45Q96 67 76 81" fill="#e9bf91" stroke="#b79579" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="48" cy="73" rx="25" ry="18" fill="#ebc69e" stroke="#b79579" strokeWidth="2" />
      <ellipse cx="47" cy="77" rx="16" ry="12" fill="#fff6ea" />
      <path d="M24 45Q12 10 25 13L40 32M58 31L73 12Q85 12 75 46" fill="#ebc69e" stroke="#b79579" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M25 30L24 20L32 33M67 32L74 21L72 36" fill="#e8a3ad" />
      <path d="M23 44Q23 28 48 28Q74 28 76 46Q80 67 48 70Q17 68 23 44" fill="#ebc69e" stroke="#b79579" strokeWidth="2.5" />
      <path d="M48 30L57 49Q69 50 67 61Q48 78 29 61Q28 50 40 49Z" fill="#fff8ed" />
      <path d="M29 36Q35 33 40 36M56 36Q62 33 67 36" fill="none" stroke="#b79579" strokeWidth="2" strokeLinecap="round" />
      <g className="quiz-corgi-eyes">
        <ellipse cx="35" cy="47" rx="7" ry="8" fill="#fffdf8" stroke="#b79579" strokeWidth="1.2" />
        <ellipse cx="61" cy="47" rx="7" ry="8" fill="#fffdf8" stroke="#b79579" strokeWidth="1.2" />
        <g ref={pupilsRef} className="quiz-corgi-pupils" fill="#705479">
          <ellipse cx="35" cy="47" rx="3" ry="4" /><ellipse cx="61" cy="47" rx="3" ry="4" />
          <circle cx="36" cy="45.5" r="1" fill="#fff" /><circle cx="62" cy="45.5" r="1" fill="#fff" />
        </g>
      </g>
      <ellipse cx="28" cy="55" rx="5" ry="3" fill="#e8a3ad" opacity=".65" /><ellipse cx="69" cy="55" rx="5" ry="3" fill="#e8a3ad" opacity=".65" />
      <path d="M44 54Q48 51 52 54Q52 57 48 59Q44 57 44 54" fill="#705479" />
      <path d="M48 59V62M42 61Q48 67 54 61" fill="none" stroke="#705479" strokeWidth="2" strokeLinecap="round" />
      <path d="M27 81Q19 86 26 90H37M60 85Q69 92 75 86" fill="#fff6ea" stroke="#b79579" strokeWidth="2" strokeLinecap="round" />
      <path d="M43 72L63 79L50 92Z" fill="#e9a4b0" stroke="#8dad96" strokeWidth="3" strokeLinejoin="round" />
      <path d="M49 78L50 80M55 81L56 83" stroke="#705479" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    <g className="quiz-mascot-question"><path d="M80 7Q98 7 96 23Q95 34 84 33L77 39L78 30Q67 27 68 18Q68 7 80 7" fill="#ede3fb" stroke="#ccb8e3" strokeWidth="1.5" /><text x="82" y="26" textAnchor="middle" fill="#9675b3" fontSize="20" fontWeight="700">?</text></g>
  </svg>;
}
function QuizDialog({ report, onClose }: { report: GroupReport; onClose: () => void }) {
  const [questions, setQuestions] = useState(() => buildQuiz(report));
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const finished = index >= questions.length;
  const question = questions[index];
  const answered = answers[index] !== undefined;
  const correct = answered && answers[index] === question?.answer;
  const author = question?.options.find(member => member.id === question.answer);
  const selected = question?.options.find(member => member.id === answers[index]);
  const feedbackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (answered) feedbackRef.current?.scrollIntoView({ block: 'nearest' });
  }, [answered, index]);
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  const percent = Math.round(score / Math.max(1, questions.length) * 100);
  const verdict = percent >= 80 ? '群聊十级学者' : percent >= 40 ? '半熟群友' : '潜水资格认证';
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="g-dialog play-dialog quiz-dialog">
      <DialogHeader><DialogTitle>这句话谁说的？</DialogTitle>
        <DialogDescription>{report.group.name} · 只猜本次记录中的真实原话</DialogDescription></DialogHeader>
      {finished ? <div className="play-quiz-result">
        <span className="play-eyebrow">群聊熟人指数</span><strong>{percent}<small>分</small></strong>
        <h3>{verdict}</h3><p>{score} / {questions.length} 题答对 · {percent >= 80 ? '群友一开口，你就知道是谁。' : percent >= 40 ? '有些群友，熟悉但没完全熟悉。' : '人在群里，灵魂在免打扰。'}</p>
        <button type="button" className="g-primary-button" onClick={() => { setQuestions(buildQuiz(report)); setAnswers([]); setIndex(0); }}><RotateCcw size={14} />再来一局</button>
      </div> : <>
        <div className="play-quiz-progress"><span>第 {index + 1} / {questions.length} 题</span><span>已答对 {score} 题</span></div>
        <blockquote className="play-quiz-quote">“{question.evidence.text}”</blockquote>
        <div ref={feedbackRef} className="play-quiz-answer" data-result={answered ? correct ? 'correct' : 'wrong' : undefined}
          role="status" aria-live="polite" aria-atomic="true">{answered ? <>
          <strong>{correct ? <CheckCircle2 size={19} aria-hidden="true" /> : <XCircle size={19} aria-hidden="true" />}
            {correct ? '答对了！' : '答错了'}</strong>
          <p>{!correct && <>你选了「{selected?.name}」。</>}正确答案：<b>{author?.name}</b></p>
          {question.evidence.time && <small>原话时间：{question.evidence.time}</small>}
        </> : <span>选一个群友，马上揭晓对错和正确答案。</span>}</div>
        <div className="play-quiz-options">
          {question.options.map(option => <button type="button" key={option.id} disabled={answered}
            data-result={answered ? option.id === question.answer ? 'correct' : option.id === answers[index] ? 'wrong' : undefined : undefined}
            onClick={() => setAnswers(previous => previous[index] !== undefined ? previous : [...previous, option.id])}>
            <Avatar member={option} /><span className="play-quiz-option-name">{option.name}</span>
            {answered && (option.id === question.answer ? <span className="play-quiz-option-result"><CheckCircle2 size={14} aria-hidden="true" />正确答案</span> :
              option.id === answers[index] && <span className="play-quiz-option-result"><XCircle size={14} aria-hidden="true" />你选的</span>)}
          </button>)}
        </div>
        <button type="button" className="g-primary-button" disabled={!answered} onClick={() => setIndex(index + 1)}>
          {index + 1 === questions.length ? '看看熟人指数' : '下一题'}<ArrowRight size={14} />
        </button>
      </>}
    </DialogContent>
  </Dialog>;
}
