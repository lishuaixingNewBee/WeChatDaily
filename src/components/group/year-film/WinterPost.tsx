import {useState} from 'react';
import {MailOpen,Send} from 'lucide-react';
import {drawBroadcast,wishTitle,chorusLine} from '@/lib/group/annualFilm';
import {PaintedScenery,MailboxArt} from './PaintedScenery';
import {AmbientSnow} from '@/components/ui/AmbientSnow';
import {WishPage} from './WishPage';
export function WinterPost({paused,broadcast,name,year,words,chime}:{paused:boolean;broadcast:string[];name:string;year:string;words:(v:string)=>void;chime:()=>void}){
 const [hand,setHand]=useState(()=>({deck:broadcast,index:0,turn:0}));
 const raw=hand.deck[hand.index],text=chorusLine(raw);
 function deliver(){
  const next=hand.index+1;let deck=hand.deck;
  if(next===deck.length){deck=drawBroadcast();if(deck[0]===raw)[deck[0],deck[1]]=[deck[1],deck[0]];}
  setHand({deck,index:next===hand.deck.length?0:next,turn:hand.turn+1});chime();
 }
 return <section className="ad-page ad-wishes winter-post" data-brief={text.length<45}>
 <PaintedScenery world="post"/><AmbientSnow className="post-snow" paused={paused}/>
 <header className="post-head"><small className="strip-tag">第 06 格 · 年末投递</small><h2>新年邮局</h2><p>致「{name}」的每一位群友</p></header>
 <button type="button" className="post-draw" onClick={deliver} aria-label="从全词库随机抽一封祝福"><span key={hand.turn}><MailboxArt/></span><b><MailOpen size={14}/> 叮咚！再抽一封</b></button>
 <div className="post-ticket" key={hand.turn}><span className="post-serial">{year||'冬日'} · 年度来信 <i/> № {String(hand.turn+1).padStart(2,'0')}</span>
 <WishPage title={wishTitle(raw)} text={text}/></div>
 <button className="post-launch pa-wish-launch" onClick={()=>{chime();words(raw);}}><Send size={16}/> 放飞全群祝福</button></section>;
}
