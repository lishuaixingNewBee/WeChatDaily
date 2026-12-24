import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { filmStats, indexFilm } from '@/lib/group/annualFilm';
import { createPortal } from 'react-dom';
import { SnowEntry, EntrySnow } from './SnowEntry';
import {PaintedScenery} from './PaintedScenery';
import { PortraitTree } from './PortraitArt';
import { filmMuted,unlockFilmAudio } from './useFilmAudio';
import { YearFilmPlayer } from './YearFilmPlayer';
import './YearFilm.css';
import './AnnualEdition.css';
import './PortraitArt.css';
import './WinterStudio.css';
import './PostEdition.css';
import './ComicEdition.css';

export function YearFilmEntry({report,autoInvite,blocked,identity}:{report:GroupReport;autoInvite:boolean;blocked:boolean;identity:string}){
  const audio=useRef<AudioContext|null>(null);
  function closeAudio(){const c=audio.current;audio.current=null;if(c)void c.close().catch(()=>{});}
  useEffect(()=>()=>closeAudio(),[]);
  const index=useMemo(()=>indexFilm(report),[report]);
  const [year,setYear]=useState(index.years[0]||'');
  const key='wechatdaily-annual-snow:'+identity+':'+(index.years[0]||'undated');
  const [seen,setSeen]=useState(()=>{try{return sessionStorage.getItem(key)==='1';}catch{return false;}});
  const [playing,setPlaying]=useState(false),trigger=useRef<HTMLButtonElement>(null);
  const [initialPerson,setInitialPerson]=useState<number|null>(null),[snow,setSnow]=useState(0);
  useEffect(()=>{if(!snow)return;const t=setTimeout(()=>setSnow(0),3500);return()=>clearTimeout(t);},[snow]);
  const stats=useMemo(()=>filmStats(report,index,year),[report,index,year]);
  const title=year?'查看 '+year+' 年度总结':'查看群聊年度总结';
  function remember(){setSeen(true);try{sessionStorage.setItem(key,'1');}catch{/* 此次访问仍有效。 */}}
  function start(person:number|null=null){if(!filmMuted())unlockFilmAudio(audio);remember();setInitialPerson(person);setPlaying(true);if(person===null)setSnow(s=>s+1);}
  if(blocked)return null;
  return <>
    <SnowEntry buttonRef={trigger} title={title} onOpen={()=>start()}/>
    {snow>0&&createPortal(<EntrySnow key={snow}/>,document.body)}
    <Dialog.Root open={playing||(autoInvite&&!seen)} onOpenChange={on=>{if(!on){closeAudio();remember();setSnow(0);setPlaying(false);}}}>
      <Dialog.Portal><Dialog.Overlay className="yf-shade"/><Dialog.Content className={'yf-dialog '+(playing?'yf-player':'yf-invite')} aria-describedby={undefined}
        onCloseAutoFocus={e=>{e.preventDefault();trigger.current?.focus({preventScroll:true});}}>
        {playing?<><Dialog.Title className="sr-only">{report.group.name} · {year} 年度总结</Dialog.Title>
          <YearFilmPlayer audio={audio} key={year} initialPerson={initialPerson} stats={stats} members={report.members} name={report.group.name} year={year} years={index.years} selectYear={setYear} demo={report.extensions?.demo===true}/></>:
          <><Dialog.Title className="sr-only">{report.group.name} · {year} 年度总结</Dialog.Title>
            <div className="ad-cover pa-cover" onClick={e=>{if(e.currentTarget.contains(e.target as Node)&&!(e.target as Element).closest('button,a'))start();}}>
              <PaintedScenery world="square"/><span className="ad-kicker"><i/> 群聊年鉴 <b>VOL. {year||'01'}</b></span>
              <strong className="ad-cover-name">{report.group.name}</strong><span className="ad-cover-year">{year} 年度总结</span>
              <span className="ad-cover-copy">第一格，大家都在树上！</span>
              <PortraitTree name={report.group.name} year={year} members={report.members} inspect={start}/>
              <button className="ad-cover-instruction" onClick={()=>start()} aria-label={title+'：'+report.group.name}><Play size={13}/> 开始放映 <ArrowUpRight size={13}/></button>
              {report.extensions?.demo===true&&<span className="ad-demo">内置虚构示例</span>}
            </div><Dialog.Close className="yf-x yf-dismiss" aria-label="关闭年度邀请"><X size={18}/></Dialog.Close></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root></>;
}
