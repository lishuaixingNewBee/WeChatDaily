import type { CSSProperties } from 'react';
import { Mail, MessageCircle, Ticket } from 'lucide-react';
import type { FilmFrame, FilmStats, Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';
import { FilmLandscape } from './FilmLandscape';

const pad = (n: number) => String(n).padStart(2, '0');
const order = (i: number) => ({ '--order': i } as CSSProperties);
const head = (n: string, label: string) => <div className="yf-kicker"><span>{n}</span> / {label}</div>;
export function YearFilmScenes({ frame, stats, letters, name, year, demo, read }: {
  frame: FilmFrame; stats: FilmStats; letters: Letter[]; name: string; year: string; demo: boolean; read: (l: Letter) => void;
}) {
  const { chapter, page, total } = frame;
  const { first, hours, peaks, peakCount } = stats;
  const span = stats.days ? (stats.start === stats.end ? stats.start : stats.start + ' 至 ' + stats.end) : '无可归年消息';
  const member = first && letters.find(l=>l.member.id===first.msg.memberId)?.member;
  if (chapter === 0 || chapter === 5) return <section className="yf-poster">
    <FilmLandscape/>
    <div className="yf-poster-copy">{head(chapter===0?'PROLOGUE':'FIN','群聊放映室')}
      <h2>{chapter===0?'我们，同乘一程。':'到站了，常联系。'}</h2>
      <p>{chapter===0?name+' · '+(year?year+' 年度短片':'群友纪念短片'):'下次看到有趣的事，记得往群里发。'}</p>
    </div>
    <div className="yf-caption"><Ticket size={16}/><span>{chapter===0?(demo?'虚构示例 · ':'')+'本报告记录：'+span:'献给'+name+'的每一位群友'}</span></div>
  </section>;
  if (chapter === 1) return <section className="yf-scene yf-first">
    {head('01','最早的一声')}<h2>{first?'群里亮起了第一盏灯。':'有些问候，没留下时间。'}</h2>
    {first ? <div className="yf-clock-card"><span className="yf-clock-date">{first.stamp.slice(0,10).replaceAll('-',' / ')}</span>
      <strong className="yf-clock">{first.stamp.slice(11,16)}</strong>
      <div className="yf-origin"><MessageCircle size={16}/><span>{member?.name || '一位群友'} 发出了本年记录里的第一条消息。</span></div>
    </div> : <p>这份报告没有可归到某一年的消息。我们把镜头留给群里的人。</p>}
    <p className="yf-footnote">片中统计仅来自本报告内有时间的非系统消息。</p>
  </section>;
  if (chapter === 2) return <section className="yf-scene yf-pulse">
    {head('02','群里的声浪')}<h2>{peakCount?'热闹，也有自己的钟点。':'这段声轨，留给下一次。'}</h2>
    {peakCount>0 ? <><p className="yf-peak"><b>{pad(peaks[0])}:00–{pad((peaks[0]+1)%24)}:00</b> · {peakCount} 条{peaks.length>1?'（并列高峰之一）':''}</p>
      <div className="yf-bars" aria-label="24 小时消息分布">{hours.map((n,i)=><i key={i} className={peaks.includes(i)?'peak':''} title={pad(i)+':00 · '+n+' 条'} style={{...order(i),height:(n/peakCount*94+4)+'%'}}/>)}</div>
      <div className="yf-axis"><span>00:00</span><span>12:00</span><span>23:00</span></div></> : <p>目前没有足够的时间记录来判断高峰。</p>}
    <div className="yf-topics"><small>话题回放</small>{stats.topics.length?stats.topics.map((t,i)=><span key={i}>{t.title}</span>):<span>这份记录还没有可回放的话题</span>}</div>
    <p className="yf-footnote">{stats.days} 个有记录的日子 · {stats.count} 条消息</p>
  </section>;
  if (chapter === 3) return <section className="yf-scene yf-cast">
    {head('03','全员合影')}<h2>往中间靠靠，都入镜。</h2>
    <p>爱接话的、安静看着的，都是这张合影里的人。</p>
    <div className="yf-faces">{letters.slice(page*9,page*9+9).map(({member:m},i)=><div key={m.id} style={order(i)}><Avatar member={m}/><span>{m.name}</span></div>)}</div>
    <p className="yf-footnote">{letters.length?'名册共 '+letters.length+' 位 · 合影 '+(page+1)+' / '+total:'这份报告没有提供成员名册。'}</p>
  </section>;
  return <section className="yf-scene yf-mail">
    {head('04','祝福投递中')}<h2>有你的信，请签收。</h2><p>给每位群友抽了一句祝福。轻点信笺，可以慢慢读。</p>
    <div className="yf-letters">{letters.slice(page*3,page*3+3).map((l,i)=><button key={l.member.id} style={order(i)} onClick={()=>read(l)} aria-label={'读给'+l.member.name+'的完整祝福'}>
      <Avatar member={l.member} size="small"/><span><b>致 {l.member.name}</b><em>{l.text}</em></span><Mail size={16}/></button>)}</div>
    <p className="yf-footnote">{letters.length?'本批 '+(page+1)+' / '+total+' · 共 '+letters.length+' 封':'这一封送给屏幕前的你：愿你和想念的人常见面。'}</p>
  </section>;
}
