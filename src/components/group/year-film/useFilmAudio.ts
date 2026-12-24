import { useCallback,useEffect,useRef,useState } from 'react';
const notes=[261.63,329.63,392,440,523.25,440,392,329.63];
export function useFilmAudio(step:number,stopped:boolean){
 const ctx=useRef<AudioContext|null>(null),mounted=useRef(true),[enabled,setEnabled]=useState(false);
 const note=useCallback((n:number,soft=false,delay=0)=>{
   const c=ctx.current;if(!c||c.state!=='running'||document.hidden)return;
   const osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime+delay,d=soft?1.65:.34;
   osc.type=soft?'sine':'triangle';osc.frequency.value=notes[n%notes.length]*(soft?.5:1);
   gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(soft?.032:.025,now+.03);
   gain.gain.exponentialRampToValueAtTime(.0001,now+d);osc.connect(gain);gain.connect(c.destination);osc.start(now);osc.stop(now+d+.03);
   osc.onended=()=>{osc.disconnect();gain.disconnect();};
 },[]);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;const c=ctx.current;ctx.current=null;if(c)void c.close().catch(()=>{});};},[]);
 const toggle=async()=>{
   if(enabled){setEnabled(false);void ctx.current?.suspend().catch(()=>{});return;}
   try{const C=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!C)return;
     const c=ctx.current??(ctx.current=new C());await c.resume();if(!mounted.current||c!==ctx.current)return;
     setEnabled(true);note(2);
   }catch{if(mounted.current)setEnabled(false);}
 };
 useEffect(()=>{if(!enabled)return;let n=step;const c=ctx.current;
   if(stopped){void c?.suspend().catch(()=>{});return;}
   void c?.resume().catch(()=>{});const t=setInterval(()=>note(n++%8,true),1350);return()=>clearInterval(t);
 },[enabled,step,stopped,note]);
 return {enabled,toggle,chime:()=>{if(enabled)[0,2,4].forEach((n,i)=>note(n,false,i*.105));},accent:(index:number)=>{if(enabled)note(index);}};
}
