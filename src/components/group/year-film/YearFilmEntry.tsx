import * as Dialog from '@radix-ui/react-dialog';
import { Aperture, ArrowUpRight, Play, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { filmStats, indexFilm } from '@/lib/group/annualFilm';
import { PaperCity } from './PaperCity';
import { YearFilmPlayer } from './YearFilmPlayer';
import './YearFilm.css';
import './Rooftop.css';

export function YearFilmEntry({report,home,blocked,identity}:{report:GroupReport;home:boolean;blocked:boolean;identity:string}){
  const index=useMemo(()=>indexFilm(report),[report]);
  const [year,setYear]=useState(index.years[0]||'');
  const key='wechatdaily-rooftop-premiere:'+identity+':'+(index.years[0]||'undated');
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
          <><div className="roof-cover"><div className="roof-chapter">城市立体书 <i/> 年度特刊</div>
            <Dialog.Title>今晚，<br/>天台见<span>。</span></Dialog.Title><p>一部由 {report.members.length} 位群友共同出演的纸上短片</p><PaperCity/>
            <div className="roof-cover-seal">天台<br/>集合</div></div>
            <div className="yf-invite-copy"><div><small>{report.extensions?.demo===true?'虚构示例 · ':''}{year||'群聊'} / 放映邀请</small>
            <p>「{report.group.name}」的相机已经就位。</p></div>
            <button className="yf-primary" onClick={start}><Play size={14} fill="currentColor"/>{title}<ArrowUpRight size={14}/></button></div>
            <Dialog.Close className="yf-x yf-dismiss" aria-label="关闭年度邀请"><X size={18}/></Dialog.Close>
            <Dialog.Close className="yf-later">稍后再看</Dialog.Close></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root></>;
}
