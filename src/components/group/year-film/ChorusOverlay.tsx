import * as Dialog from '@radix-ui/react-dialog';
import { useMemo, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { chorusLine, type Letter } from '@/lib/group/annualFilm';
import { WishSky } from './WishSky';
import { PortraitYear } from './PortraitArt';
import { Avatar } from '../shared';

export type Overlay = {kind:'wide'} | {kind:'find'} | {kind:'member';index:number} | {kind:'words';active:string};
export function ChorusOverlay({host,overlay,letters,name,year,close,locate}:{host?:HTMLElement;year:string;overlay:Overlay;letters:Letter[];name:string;close:()=>void;locate:(index:number)=>void}) {
 const [query,setQuery]=useState(''),[page,setPage]=useState(0);
 const results=useMemo(()=>overlay.kind==='find'?letters.flatMap((l,i)=>l.member.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())?[i]:[]):[],[query,letters,overlay.kind]);
 const members=useMemo(()=>letters.map(l=>l.member),[letters]);
 const current=overlay.kind==='member'?letters[overlay.index]:null;
 return <Dialog.Root open onOpenChange={on=>{if(!on)close();}}><Dialog.Portal container={overlay.kind==='words'?host:undefined}><Dialog.Overlay className={overlay.kind==='words'?'ws-veil':'yf-shade yf-over-shade'}/>
   <Dialog.Content className={overlay.kind==='words'?'yf-dialog ws-dialog':'yf-dialog yf-overlay'+(overlay.kind==='wide'?' yf-wide':'')} aria-describedby={undefined}>{overlay.kind==='words'?<WishSky name={name} year={year} first={overlay.active}/>:<><Dialog.Close className="yf-x yf-dismiss" aria-label="关闭浮层"><X size={17}/></Dialog.Close>
    <div className="yf-label"><i/> {name} · 年度总结</div>
    <Dialog.Title>{overlay.kind==='wide'?'全员同框。':overlay.kind==='find'?'在合影里找群友':overlay.kind==='member'?'群友印象':'我们给全体群友的祝福'}</Dialog.Title>
    {overlay.kind==='wide'?<>
        <p>这一张 2027，由我们一起写下。轻点头像，看看这位群友的 AI 画像。</p>
        <PortraitYear members={members} inspect={locate}/></>:
     overlay.kind==='find'?<><input aria-label="搜索群友昵称" placeholder="输入群友昵称" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
      <div className="yf-results">{results.slice(page*20,page*20+20).map(i=><button key={letters[i].member.id} onClick={()=>locate(i)}><Avatar member={letters[i].member}/><span>{letters[i].member.name}</span><small>#{i+1}</small><ArrowUpRight size={14}/></button>)}</div>
      <div className="yf-result-nav"><span>{results.length?'找到 '+results.length+' 位':'未找到这个昵称'}</span>
       {results.length>20&&<><button disabled={!page} onClick={()=>setPage(page-1)}>上一页</button><button disabled={(page+1)*20>=results.length} onClick={()=>setPage(page+1)}>下一页</button></>}</div></>:
     current&&overlay.kind==='member'?<><div className="yf-portrait"><Avatar member={current.member}/></div><h3>{current.member.name}</h3><small>名册第 {overlay.index+1} 位 / 共 {letters.length} 位</small>
       <div className="pa-profile"><small>报告中的 AI 成员总结</small>{current.member.profile?.status==='ready'&&current.member.profile.description.trim()?<><h4>{current.member.profile.label}</h4><p>{current.member.profile.description}</p></>:<p>这份报告暂未收录这位群友的 AI 总结。</p>}</div><small>我们送给群友的祝福</small><p className="yf-quote">“{chorusLine(current.text)}”</p><b>这是我们送给每一位群友的祝福。</b></>:
     null}</>}
   </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
