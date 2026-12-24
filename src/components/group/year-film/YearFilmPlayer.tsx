import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useMemo, useRef, useState } from 'react';
import { assignWishes, chapters, makeFrames, type FilmStats, type FilmMember, type Letter } from '@/lib/group/annualFilm';
import { YearFilmScenes } from './YearFilmScenes';

export function YearFilmPlayer({ stats, members, name, year, years, selectYear, demo }: {
  stats: FilmStats; members: FilmMember[]; name: string; year: string; years: string[];
  selectYear: (year: string) => void; demo: boolean;
}) {
  const [letters, setLetters] = useState(()=>assignWishes(members));
  const frames = useMemo(()=>makeFrames(letters.length),[letters.length]);
  const [step,setStep] = useState(0);
  const [paused,setPaused] = useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hidden,setHidden] = useState(document.hidden);
  const [opened,setOpened] = useState<Letter | null>(null);
  const frame = frames[step];
  const stopped = paused || hidden || !!opened;
  const clock = useRef({ step: -1, remaining: 0 });
  const letterTrigger = useRef<HTMLElement | null>(null);
  useEffect(()=>{
    const update = ()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);
  useEffect(()=>{
    if (clock.current.step!==step) clock.current = {step, remaining:frame.duration};
    if (stopped || !frame.duration) return;
    const start = performance.now();
    const timer = window.setTimeout(()=>setStep(s=>Math.min(s+1,frames.length-1)),clock.current.remaining);
    return ()=>{
      window.clearTimeout(timer);
      clock.current.remaining = Math.max(0,clock.current.remaining-(performance.now()-start));
    };
  },[step,frame.duration,stopped,frames.length]);
  function replay() {
    setLetters(assignWishes(members)); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); setStep(0);
  }
  return <div className="yf-cinema" data-paused={stopped}>
    <header className="yf-player-head"><div className="yf-brand"><i/>群聊放映室</div>
      {years.length>1 ? <select aria-label="短片年份" value={year} onChange={e=>selectYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select> : <small>{year||'群友纪念'} / 私人放映</small>}
      <Dialog.Close className="yf-icon" aria-label="退出短片"><X size={19}/></Dialog.Close>
    </header>
    <div className="yf-screen" key={step}><YearFilmScenes frame={frame} stats={stats} letters={letters} name={name} year={year} demo={demo}
      read={l=>{letterTrigger.current=document.activeElement as HTMLElement;setOpened(l);}}/></div>
    <footer className="yf-console">
      <nav className="yf-chapters" aria-label="短片章节">{chapters.map((s,i)=><button key={s} aria-label={'跳到'+s} aria-current={frame.chapter===i?'step':undefined} onClick={()=>setStep(frames.findIndex(f=>f.chapter===i))}>
        <i data-status={frame.chapter>=i?'lit':''}/><span>{s}</span></button>)}</nav>
      <div className="yf-transport"><small>镜头 {String(step+1).padStart(2,'0')} / {String(frames.length).padStart(2,'0')}</small>
        <button className="yf-icon" disabled={!step} onClick={()=>setStep(step-1)} aria-label="上一镜"><ChevronLeft/></button>
        {frame.duration ? <button className="yf-control" onClick={()=>setPaused(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'继续':'暂停'}</button> :
          <button className="yf-control" onClick={replay}><RotateCcw size={16}/> 再看一次</button>}
        <button className="yf-icon" disabled={step===frames.length-1} onClick={()=>setStep(step+1)} aria-label="下一镜"><ChevronRight/></button>
      </div>
    </footer>
    <Dialog.Root open={!!opened} onOpenChange={on=>{if(!on)setOpened(null);}}>
      {opened && <Dialog.Portal><Dialog.Overlay className="yf-shade yf-letter-shade"/><Dialog.Content className="yf-letter-full" aria-describedby={undefined}
        onCloseAutoFocus={e=>{e.preventDefault();letterTrigger.current?.focus();}}>
        <div className="yf-kicker">群聊邮局 / 私人投递</div><Dialog.Title>致 {opened.member.name}</Dialog.Title>
        <p>{opened.text}</p><Dialog.Close className="yf-control">收好这封信</Dialog.Close>
      </Dialog.Content></Dialog.Portal>}
    </Dialog.Root>
  </div>;
}
