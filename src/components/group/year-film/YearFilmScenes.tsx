import { ArrowUpRight, Search } from 'lucide-react';
import { type CSSProperties } from 'react';
import { chorusLine, type FilmFrame, type FilmStats, type Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';
import { SignalCanvas } from './SignalCanvas';

const pad=(n:number)=>String(n).padStart(2,'0');
type Props={frame:FilmFrame;stats:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;paused:boolean;
  columns:number;capacity:number;highlight:number|null;broadcast:string[];search:()=>void;panorama:()=>void;wishes:()=>void;inspect:(index:number)=>void};
export function YearFilmScenes({frame:f,stats:s,letters,name,year,demo,paused,columns,capacity,highlight,broadcast,search,panorama,wishes,inspect}:Props){
 const prefix=(n:string,label:string)=><div className="yf-label"><i/>{n}<span>/ {label}</span></div>;
 const coverage=s.days?(s.start===s.end?s.start:s.start+' — '+s.end):'暂无可归年的消息';
 const begin=f.page*capacity, cast=letters.slice(begin,begin+capacity),first=s.first,peak=s.peaks[0];
 switch(f.chapter){
 case 0:return <section className="yf-stage yf-overture"><SignalCanvas paused={paused}/>
   <div className="yf-hero-copy">{prefix('PROLOGUE','序幕')}<h2>我们<br/><em>在场。</em></h2><p>{name} · {year||'群聊'}影像志</p></div>
   <div className="yf-foot">{demo?'虚构示例 · ':''}本报告记录 / {coverage}</div>
   <div className="yf-office" aria-hidden="true"><small>群聊档案　/　内部放映</small><h3>{year} 群聊情况汇报</h3><p>记录天数：{s.days} 天<br/>消息数量：{s.count} 条<br/>名册人数：{letters.length} 位</p><b>01 / 01</b></div></section>;
 case 1:return <section className="yf-stage yf-beacon"><SignalCanvas mode="beacon" paused={paused}/>
   <div className="yf-hero-copy">{prefix('01','第一束信号')}<h2>{first?first.stamp.slice(11,16):'未标时'}</h2><p>{first?(letters.find(l=>l.member.id===first.msg.memberId)?.member.name||'一位群友')+' 放出了第一束信号。':'有些问候，没有留下时间。'}</p></div>
   <div className="yf-foot">{first?first.stamp.slice(0,10)+' / 本年度记录中最早的非系统消息':'此处不推测消息发生的日期'}</div></section>;
 case 2:return <section className="yf-stage yf-waves"><SignalCanvas mode="waves" hours={s.hours} paused={paused}/>
   <div className="yf-wave-copy">{prefix('02','24 小时声场')}<h2>{s.peakCount?pad(peak)+':00':'声场留白'}</h2>
   <p>{s.peakCount?'到 '+pad((peak+1)%24)+':00，群里留下 '+s.peakCount+' 条消息。'+(s.peaks.length>1?'这是并列高峰之一。':'这是最热闹的一小时。'):'记录中没有可统计的时段。'}</p></div>
   <div className="yf-wave-bottom">{s.topics.length>0&&<div className="yf-topics"><small>那时聊过</small>{s.topics.map((t,i)=><span key={i}>{t.title}</span>)}</div>}
   <div className="yf-axis"><span>00:00</span><span>12:00</span><span>24:00</span></div></div></section>;
 case 3:return <section className="yf-stage yf-gallery">
   <div className="yf-gallery-head"><div>{prefix('03','合影底片')}<h2>全员在场<span> / {letters.length}</span></h2></div>
     {!!letters.length&&<div className="yf-wall-tools"><button className="yf-link" onClick={panorama}>全员同框</button><button className="yf-link" onClick={search}><Search size={14}/> 找群友</button></div>}</div>
   {letters.length?<div className="yf-wall" style={{'--cols':Math.min(columns,cast.length)} as CSSProperties}>
    {cast.map(({member:m},i)=><button className="yf-person" data-highlight={highlight===begin+i||undefined} key={m.id} aria-label={'查看 '+m.name+' 的合影位置'} title={m.name} onClick={()=>inspect(begin+i)}
      style={{'--n':Math.min(i,24),'--swatch':(begin+i)*47%360} as CSSProperties}><Avatar member={m}/><span>{m.name}</span></button>)}</div>:<p>这份报告没有提供成员名册。</p>}
   <div className="yf-wall-foot"><span>{letters.length?'名册 '+(begin+1)+'–'+(begin+cast.length)+' / '+letters.length:'名册为空'}</span><span>底片 {pad(f.page+1)} / {pad(f.total)}</span></div></section>;
 case 4:return <section className="yf-stage yf-chorus"><SignalCanvas mode="sunrise" paused={paused}/>
   <div className="yf-chorus-copy">{prefix('04','集体祝词')}<p className="yf-address">我们想对全体群友说——</p><h2>{chorusLine(broadcast[f.page])}</h2>
   <button className="yf-link" onClick={wishes}>展开祝词全文 <ArrowUpRight size={14}/></button></div>
   <div className="yf-foot">我们　→　「{name}」全体群友</div></section>;
 default:return <section className="yf-stage yf-end">{prefix('END','全体群友共同出演')}
   <div><p>献给「{name}」的每一位</p><h2>明年，<br/>群里见<span>。</span></h2></div>
   <div className="yf-end-rule"><span>{year||'年度'} / END CREDITS</span><span>●</span></div></section>;
 }
}
