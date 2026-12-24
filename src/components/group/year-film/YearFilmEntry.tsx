import * as Dialog from '@radix-ui/react-dialog';
import { Aperture, ArrowUpRight, Play, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { filmStats, indexFilm } from '@/lib/group/annualFilm';
import { PaperSnow } from './HolidayPaper';
import { PaperFold } from './PaperFold';
import { Avatar } from '../shared';
import { YearFilmPlayer } from './YearFilmPlayer';
import './YearFilm.css';
import './AnnualEdition.css';

export function YearFilmEntry({report,home,blocked,identity}:{report:GroupReport;home:boolean;blocked:boolean;identity:string}){
  const index=useMemo(()=>indexFilm(report),[report]);
  const [year,setYear]=useState(index.years[0]||'');
  const key='wechatdaily-annual-folio:'+identity+':'+(index.years[0]||'undated');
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
        {playing?<><Dialog.Title className="sr-only">{report.group.name} · {year} 年度总结</Dialog.Title>
          <YearFilmPlayer key={year} stats={stats} members={report.members} name={report.group.name} year={year} years={index.years} selectYear={setYear} demo={report.extensions?.demo===true}/></>:
          <><Dialog.Title className="sr-only">{report.group.name} · {year} 年度总结</Dialog.Title>
            <button className="ad-cover" onClick={start} aria-label={title+'：'+report.group.name}>
              <span className="ad-kicker"><i/> 群聊年鉴 <b>VOL. {year||'01'}</b></span>
              <strong className="ad-cover-name">{report.group.name}</strong><span className="ad-cover-year">{year} 年度总结</span>
              <span className="ad-cover-copy">这一年，因为有你们。</span><PaperFold/><PaperSnow/>
              <span className="ad-cover-people">{report.members.slice(0,5).map(m=><Avatar key={m.id} member={m} size="small"/>)}<small>{report.members.length} 位群友</small></span>
              <span className="ad-cover-instruction"><Play size={13}/> 轻点封面开始 <ArrowUpRight size={13}/></span>
              {report.extensions?.demo===true&&<span className="ad-demo">内置虚构示例</span>}
            </button><Dialog.Close className="yf-x yf-dismiss" aria-label="关闭年度邀请"><X size={18}/></Dialog.Close></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root></>;
}
