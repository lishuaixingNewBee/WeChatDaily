import * as Dialog from '@radix-ui/react-dialog';
import { Aperture, ArrowUpRight, Play, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { filmStats, indexFilm } from '@/lib/group/annualFilm';
import { SignalCanvas } from './SignalCanvas';
import { YearFilmPlayer } from './YearFilmPlayer';
import './YearFilm.css';

export function YearFilmEntry({report,home,blocked,identity}:{report:GroupReport;home:boolean;blocked:boolean;identity:string}){
  const index=useMemo(()=>indexFilm(report),[report]);
  const [year,setYear]=useState(index.years[0]||'');
  const key='wechatdaily-chorus-premiere:'+identity+':'+(index.years[0]||'undated');
  const [seen,setSeen]=useState(()=>{try{return sessionStorage.getItem(key)==='1';}catch{return false;}});
  const [playing,setPlaying]=useState(false),trigger=useRef<HTMLButtonElement>(null);
  const stats=useMemo(()=>filmStats(report,index,year),[report,index,year]);
  const title=year?'查看 '+year+' 年度总结':'查看群聊年度总结';
  function remember(){setSeen(true);try{sessionStorage.setItem(key,'1');}catch{/* 此次访问仍有效。 */}}
  function start(){remember();setPlaying(true);}
  if(blocked)return null;
  return <>
    <button ref={trigger} className="yf-float" onClick={start} aria-label={title}><Aperture size={17}/>年度总结</button>
    <Dialog.Root open={playing||(home&&!seen)} onOpenChange={on=>{if(!on){remember();setPlaying(false);}}}>
      <Dialog.Portal><Dialog.Overlay className="yf-shade"/><Dialog.Content className={'yf-dialog '+(playing?'yf-player':'yf-invite')} aria-describedby={undefined}
        onCloseAutoFocus={e=>{e.preventDefault();trigger.current?.focus({preventScroll:true});}}>
        {playing?<><Dialog.Title className="sr-only">{report.group.name} · 年度群像</Dialog.Title>
          <YearFilmPlayer key={year} stats={stats} members={report.members} name={report.group.name} year={year} years={index.years} selectYear={setYear} demo={report.extensions?.demo===true}/></>:
          <><div className="yf-keyart"><SignalCanvas/>
            <div className="yf-label"><i/> 群聊影像档案 <span>/ FIELD NOTES</span></div>
            <Dialog.Title>我们<br/><em>在场。</em></Dialog.Title>
            <div className="yf-key-meta"><span>{year||'—'} / 群像特辑</span><span>{String(report.members.length).padStart(2,'0')} 位群友共同出镜</span></div>
          </div><div className="yf-invite-copy"><div><small>{report.extensions?.demo===true?'虚构示例 · ':''}群聊年度短片</small>
            <p>献给「{report.group.name}」的每一个人。</p></div>
            <button className="yf-primary" onClick={start}><Play size={14} fill="currentColor"/>{title}<ArrowUpRight size={14}/></button></div>
            <Dialog.Close className="yf-x yf-dismiss" aria-label="关闭年度邀请"><X size={18}/></Dialog.Close>
            <Dialog.Close className="yf-later">稍后再看</Dialog.Close></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root></>;
}
