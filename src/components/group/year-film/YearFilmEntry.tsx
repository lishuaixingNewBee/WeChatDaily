import * as Dialog from '@radix-ui/react-dialog';
import { Clapperboard, Play, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { filmStats, indexFilm } from '@/lib/group/annualFilm';
import { FilmLandscape } from './FilmLandscape';
import { YearFilmPlayer } from './YearFilmPlayer';
import './YearFilm.css';

export function YearFilmEntry({ report, home, blocked, identity }: {
  report: GroupReport; home: boolean; blocked: boolean; identity: string;
}) {
  const index = useMemo(()=>indexFilm(report),[report]);
  const [year,setYear] = useState(index.years[0] || '');
  const sessionKey = 'wechatdaily-film-invite-v1:'+identity+':'+(index.years[0]||'undated');
  const [seen,setSeen] = useState(()=>{try{return sessionStorage.getItem(sessionKey)==='1';}catch{return false;}});
  const [playing,setPlaying] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const stats = useMemo(()=>filmStats(report,index,year),[report,index,year]);
  const invite = home && !seen && !playing;
  const title = year ? '查看 '+year+' 年度总结' : '查看群聊年度总结';
  function remember() {
    setSeen(true);
    try { sessionStorage.setItem(sessionKey,'1'); } catch { /* 本次停留仍记得已关闭。 */ }
  }
  function start() {remember();setPlaying(true);}
  if (blocked) return null;
  return <>
    <button type="button" className="yf-float" ref={trigger} aria-label={title} onClick={start}><Clapperboard size={17}/><span>年度总结</span></button>
    <Dialog.Root open={invite || playing} onOpenChange={on=>{if(!on){remember();setPlaying(false);}}}>
      <Dialog.Portal><Dialog.Overlay className="yf-shade"/><Dialog.Content className={playing?'yf-dialog yf-player':'yf-dialog yf-invite'}
        onCloseAutoFocus={e=>{e.preventDefault();trigger.current?.focus({preventScroll:true});}} aria-describedby={undefined}>
        {playing ? <><Dialog.Title className="sr-only">{report.group.name} · {title}</Dialog.Title>
          <YearFilmPlayer key={year} stats={stats} members={report.members} name={report.group.name} year={year} years={index.years} selectYear={setYear} demo={report.extensions?.demo===true}/></> :
          <><div className="yf-invite-art"><FilmLandscape/><div className="yf-art-top"><span>群聊放映室</span><b>特别放映</b></div>
              <strong>{year||'同路'}</strong><small>THE YEAR WE SHARED</small></div>
            <Dialog.Close className="yf-dismiss" aria-label="关闭年度邀请"><X size={18}/></Dialog.Close>
            <div className="yf-invite-body"><div className="yf-kicker"><span>放映邀请</span> / {report.extensions?.demo===true?'虚构示例':'群友专场'}</div>
              <Dialog.Title>我们，同乘一程。</Dialog.Title><p>给「{report.group.name}」的纪念短片。<br/>沿着聊天记录出发，最后一站，每个人都有一封信。</p>
              <button className="yf-primary" onClick={start}><Play size={16} fill="currentColor"/>{title}</button>
              <Dialog.Close className="yf-later">稍后再看</Dialog.Close>
            </div></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>
  </>;
}
