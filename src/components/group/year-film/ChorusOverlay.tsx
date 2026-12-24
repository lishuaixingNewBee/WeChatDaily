import * as Dialog from '@radix-ui/react-dialog';
import { type CSSProperties, useMemo, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { chorusLine, wishes, type FilmStats,type Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';

export type Overlay = {kind:'wide'} | {kind:'find'} | {kind:'member';index:number} | {kind:'words';active:string};
export function ChorusOverlay({overlay,letters,stats,name,close,locate}:{overlay:Overlay;letters:Letter[];stats:FilmStats;name:string;close:()=>void;locate:(index:number)=>void}) {
 const [query,setQuery]=useState(''),[page,setPage]=useState(0);
 const results=useMemo(()=>overlay.kind==='find'?letters.flatMap((l,i)=>l.member.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())?[i]:[]):[],[query,letters,overlay.kind]);
 const current=overlay.kind==='member'?letters[overlay.index]:null;
 return <Dialog.Root open onOpenChange={on=>{if(!on)close();}}><Dialog.Portal><Dialog.Overlay className="yf-shade yf-over-shade"/>
   <Dialog.Content className={'yf-dialog yf-overlay'+(overlay.kind==='wide'?' yf-wide':'')} aria-describedby={undefined}><Dialog.Close className="yf-x yf-dismiss" aria-label="关闭浮层"><X size={17}/></Dialog.Close>
    <div className="yf-label"><i/> {name} · 年度总结</div>
    <Dialog.Title>{overlay.kind==='wide'?'全员同框。':overlay.kind==='find'?'在合影里找群友':overlay.kind==='member'?'群友年度记录':'我们给全体群友的祝福'}</Dialog.Title>
    {overlay.kind==='wide'?<>
        <p>一张合照里，每人都有位置。点头像可以定位到成员名册。</p>
        <div className="yf-contact" style={{'--tiles':Math.ceil(Math.sqrt(Math.min(512,Math.max(1,letters.length-page*512))*1.45))} as CSSProperties}>
          {letters.slice(page*512,(page+1)*512).map(({member},i)=><button key={member.id} title={member.name} aria-label={'定位 '+member.name} onClick={()=>locate(page*512+i)} style={{'--swatch':i*47%360} as CSSProperties}><Avatar member={member}/></button>)}</div>
        <div className="yf-result-nav"><span>第 {page*512+1}–{Math.min((page+1)*512,letters.length)} 位 / 共 {letters.length} 位</span>
         {letters.length>512&&<><button disabled={!page} onClick={()=>setPage(page-1)}>上一幅</button><button disabled={(page+1)*512>=letters.length} onClick={()=>setPage(page+1)}>下一幅</button></>}</div></>:
     overlay.kind==='find'?<><input aria-label="搜索群友昵称" placeholder="输入群友昵称" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
      <div className="yf-results">{results.slice(page*20,page*20+20).map(i=><button key={letters[i].member.id} onClick={()=>locate(i)}><Avatar member={letters[i].member}/><span>{letters[i].member.name}</span><small>#{i+1}</small><ArrowUpRight size={14}/></button>)}</div>
      <div className="yf-result-nav"><span>{results.length?'找到 '+results.length+' 位':'未找到这个昵称'}</span>
       {results.length>20&&<><button disabled={!page} onClick={()=>setPage(page-1)}>上一页</button><button disabled={(page+1)*20>=results.length} onClick={()=>setPage(page+1)}>下一页</button></>}</div></>:
     current&&overlay.kind==='member'?<><div className="yf-portrait"><Avatar member={current.member}/></div><h3>{current.member.name}</h3><small>名册第 {overlay.index+1} 位 / 共 {letters.length} 位</small>
       <p className="ad-member-count">本年记录中发言 {stats.counts[overlay.index]} 条</p>{(stats.byMember.get(overlay.index)||[]).slice(0,3).map(q=><blockquote className="ad-member-quote" key={q.id}><time>{q.stamp.slice(0,16)}</time>{q.text}</blockquote>)}<small>我们送给群友的祝福</small><p className="yf-quote">“{chorusLine(current.text)}”</p><b>这是我们送给每一位群友的祝福。</b></>:
     overlay.kind==='words'?<><p>献给全群。重播时，银幕会重新抽取祝词。</p><div className="yf-library">{[overlay.active,...wishes.filter(w=>w!==overlay.active)].map((w,i)=><details key={w} open={!i||undefined}><summary>{chorusLine(w)}</summary><p>{w}</p></details>)}</div></>:null}
   </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
