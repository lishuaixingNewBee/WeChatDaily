import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Camera, CornerUpLeft, Lightbulb } from 'lucide-react';
import { chorusLine, type FilmStats, type Letter } from '@/lib/group/annualFilm';
import { PaperCity } from './PaperCity';
import { Avatar } from '../shared';
const pad=(n:number)=>String(n).padStart(2,'0');
type Props={step:number;s:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;broadcast:string[];
  stopped:boolean;go:(step:number)=>void;stop:()=>void;wide:()=>void;words:(w:string)=>void};
export function YearFilmScenes({step,s,letters,name,year,demo,broadcast,stopped,go,stop,wide,words}:Props){
 const [hour,setHour]=useState(s.peaks[0]??17),[screenOn,setScreenOn]=useState(false),[wish,setWish]=useState(0);
 const [back,setBack]=useState(false),[handled,setHandled]=useState(false);
 useEffect(()=>{if(step!==5||stopped||handled||back)return;const t=setTimeout(()=>setBack(true),4200);return()=>clearTimeout(t);},[step,stopped,handled,back]);
 const tag=(code:string,label:string)=><div className="roof-chapter">{label}<i/>{code}</div>;
 const range=s.days?(s.start===s.end?s.start:s.start+' 至 '+s.end):'没有带时间的消息';
 if(step===0)return <section className="roof-page roof-intro">{tag('00','年度城市手记')}
   <h2>今晚，<br/>天台见<span>。</span></h2><p>想给「{name}」拍张合照。<br/>相机带好了，就差把大家叫上楼。</p><PaperCity/>
   <div className="roof-ticket"><b>{year||'群聊'} · 天台集合</b><small>{demo?'虚构示例 · ':''}记录范围：{range}</small></div></section>;
 if(step===1){const m=s.first&&letters.find(l=>l.member.id===s.first?.msg.memberId);return <section className="roof-page roof-phone">{tag('01','出门之前')}
   <h2>手机亮了。</h2><p>{s.first?'故事从这份记录里最早的一声提示音开始。':'记录没有标明时间。那就从此刻出发。'}</p><PaperCity scene="street" lit={screenOn}/>
   <button className="roof-notification" onClick={()=>{stop();setScreenOn(!screenOn);}} aria-expanded={screenOn}><span><Lightbulb size={15}/> 群聊记录 <em>{s.first?.stamp.slice(0,10)||'时间未知'}</em></span>
   <strong>{s.first?.stamp.slice(11,16)||'—:—'}</strong><small>{screenOn?(s.first?(m?.member.name||'一位群友')+' 发出了这条消息。':'没有可归年的消息。'):'轻点亮屏，看看谁最先出现。'}</small></button></section>;}
 if(step===2)return <section className="roof-page roof-transit">{tag('02','街角车站')}<h2>人声到站。</h2>
   <p>{s.peaks.length?'聊天也有晚点和高峰。记录里，'+pad(s.peaks[0])+':00 这一小时最热闹'+(s.peaks.length>1?'（并列）':'')+'。':'今天的时刻表留白。'}</p>
   <PaperCity scene="station" hour={hour}/><div className="roof-timetable"><div><b>{pad(hour)}:00</b><span>{s.hours[hour]} 条消息</span></div><label>拨动时刻表<input type="range" min="0" max="23" value={hour} onChange={e=>{stop();setHour(+e.target.value);}} aria-label="查看每小时聊天量"/></label>
   {s.topics[0]&&<small>途中聊过 · {s.topics[0].title}</small>}</div></section>;
 if(step===4)return <section className="roof-page roof-shoot">{tag('04','顶楼集合')}<h2>都往里站站。</h2><p>爱说话的，习惯潜水的，都在这一张里。</p>
   <PaperCity scene="roof"/><div className="roof-viewfinder"><div className="roof-mini">{letters.slice(0,Math.min(30,letters.length)).map(({member})=><Avatar key={member.id} member={member}/>)}</div><button onClick={wide} disabled={!letters.length}>取景预览 · 展开全员合影（{letters.length}）</button></div>
   <button className="roof-shutter" onClick={()=>go(5)}><Camera size={19}/> 拍下合照</button></section>;
 return <section className={'roof-page roof-back '+(back?'is-back':'is-front')}>{tag('05','即影即有')}
   <div className="roof-develop" key={back?'back':'front'}>{!back?<><div className="roof-print"><PaperCity scene="roof"/>
     <div className="roof-photo-cast" aria-hidden="true" style={{'--c':Math.max(1,Math.ceil(Math.sqrt(Math.min(512,letters.length)*1.5)))} as CSSProperties}>{letters.slice(0,512).map(({member})=><Avatar key={member.id} member={member}/>)}</div></div>
     <b>「{name}」天台合照</b><small>{year||'年度'} · {letters.length} 位群友{letters.length>512?' · 第 1 幅':''}</small></>:
     <><div className="paper-stamp">合照<br/>留念</div><p className="roof-address">我们写给全体群友：</p><h2>{chorusLine(broadcast[wish])}</h2><small>落款：天台上的我们</small></>}</div>
   <div className="roof-back-actions"><button className="yf-primary" onClick={()=>{setHandled(true);setBack(!back);}}><CornerUpLeft size={15}/>{back?'看照片正面':'翻到背面读祝福'}</button>
   {back&&<><button className="yf-link" onClick={()=>setWish(1-wish)}>换一句</button><button className="yf-link" onClick={()=>words(broadcast[wish])}>祝词全文<ArrowUpRight size={13}/></button></>}
   {!back&&<button className="yf-link" disabled={!letters.length} onClick={wide}>展开全员合照</button>}</div></section>;
}
