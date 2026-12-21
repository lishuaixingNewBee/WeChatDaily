import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { GroupReport } from '@/lib/group/reportSchema';
import { buildQuiz, quizCandidates } from '@/lib/group/groupPlay';
import { ArrowRight, Gamepad2, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from './shared';
import './GroupPlay.css';

export function QuoteQuiz({ report }: { report: GroupReport }) {
  const [open, setOpen] = useState(false);
  const available = useMemo(() => report.members.length >= 2 && quizCandidates(report).length > 0, [report]);
  if (!available) return null;
  return <>
    <button type="button" className="g-panel play-quiz-entry" onClick={() => setOpen(true)}>
      <span className="play-entry-icon"><Gamepad2 size={22} /></span>
      <span><strong>这句话谁说的？</strong><small>认得头像，还认得群友的嘴吗？来猜一局。</small></span>
      <span className="play-entry-action">开始挑战 <ArrowRight size={15} /></span>
    </button>
    {open && <QuizDialog key={report.reportId} report={report} onClose={() => setOpen(false)} />}
  </>;
}
function QuizDialog({ report, onClose }: { report: GroupReport; onClose: () => void }) {
  const [questions, setQuestions] = useState(() => buildQuiz(report));
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const finished = index >= questions.length;
  const question = questions[index];
  const answered = answers[index] !== undefined;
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
        <div className="play-quiz-options">
          {question.options.map(option => <button type="button" key={option.id} disabled={answered}
            data-result={answered ? option.id === question.answer ? 'correct' : option.id === answers[index] ? 'wrong' : undefined : undefined}
            onClick={() => setAnswers([...answers, option.id])}>
            <Avatar member={option} /><span>{option.name}</span>
          </button>)}
        </div>
        <div className="play-quiz-answer" aria-live="polite">{answered ? <>
          <strong>{answers[index] === question.answer ? '猜中了，群友没白处。' : `没想到吧，是${question.options.find(m => m.id === question.answer)?.name}说的。`}</strong>
          {question.evidence.time && <small>原话时间：{question.evidence.time}</small>}
        </> : <span>选一个头像，揭晓答案。</span>}</div>
        <button type="button" className="g-primary-button" disabled={!answered} onClick={() => setIndex(index + 1)}>
          {index + 1 === questions.length ? '看看熟人指数' : '下一题'}<ArrowRight size={14} />
        </button>
      </>}
    </DialogContent>
  </Dialog>;
}
