import { useEffect, useRef, useState } from 'react';

// Eighth-note grid; '-' holds the preceding note. No sampled audio or MIDI library.
const phrase = ['E-E-E---','E-E-E---','E-G-C-D-','E-------'];
const refrain = [...phrase,'F-F-F-F-','F-E-E-EE','E-D-D-E-','D---g---',
  ...phrase,'F-F-F-F-','F-E-E-EE','G-G-F-D-','C-------'].join('');
const pitch:Record<string,number>={C:72,D:74,E:76,F:77,G:79,g:67};
const bass=[48,48,48,48,53,48,55,55,48,48,48,48,53,48,55,48];
type Theme='film'|'post';
// Eight bars in 3/4: a quiet music-box waltz when the last letter opens.
const postMelody=[76,0,79,0,83,0, 81,0,78,0,74,0, 79,0,76,0,72,0, 74,0,0,0,71,0,
  76,0,79,0,84,0, 83,0,81,0,78,0, 79,0,74,0,71,0, 72,0,0,0,0,0];
const postRoots=[48,50,52,43,48,53,43,48];
const key='wechatdaily-film-muted';
export function filmMuted(){try{return sessionStorage.getItem(key)==='1';}catch{return false;}}
function hz(midi:number){return 440*2**((midi-69)/12);}
function voice(c:AudioContext,type:OscillatorType){
  const osc=c.createOscillator(),gain=c.createGain();
  osc.type=type;gain.gain.value=0;osc.connect(gain);gain.connect(c.destination);osc.start();
  return {
    play(midi:number,t:number,length:number,level:number){
      osc.frequency.setValueAtTime(hz(midi),t);
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);gain.gain.setValueAtTime(0,t+length+.001);
    },
    dispose(){osc.stop();osc.disconnect();gain.disconnect();}
  };
}
export type FilmAudioBus={current:AudioContext|null};
// Called by the actual play/unmute click, before React mounts the player.
export function unlockFilmAudio(bus:FilmAudioBus) {
  try {
    const C=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!C)return null;
    const c=bus.current??(bus.current=new C());
    if(c.state!=='running')void c.resume().catch(()=>{});
    return c;
  }catch{return null;}
}
export function useFilmAudio(bus:FilmAudioBus,stopped:boolean,theme:Theme){
  const cursor=useRef({film:0,post:0});
  const [enabled,setEnabled]=useState(()=>!filmMuted()&&!!bus.current);
  useEffect(()=>{
    const c=bus.current;if(!c)return;
    if(!enabled||stopped){void c.suspend().catch(()=>{});return;}
    const post=theme==='post',lead=voice(c,post?'sine':'square'),low=voice(c,'triangle'),bell=post?voice(c,'sine'):null;
    const tickSeconds=60/(post?94:148)/2;
    void c.resume().catch(()=>{});
    let next=c.currentTime+.035;
    function schedule(){
      if(!c||c.state!=='running'||document.hidden)return;
      next=Math.max(c.currentTime+.008,next);
      while(next<c.currentTime+.16){
        const i=cursor.current[theme];
        if(post){
          const n=postMelody[i],root=postRoots[Math.floor(i/6)];
          if(n){lead.play(n,next,tickSeconds*1.78,.095);bell?.play(n+12,next+.006,tickSeconds*.71,.025);}
          if(i%2===0)low.play(i%6===0?root:root+(i%6===2?7:12),next,tickSeconds*1.23,i%6===0?.046:.023);
        }else{
          const n=pitch[refrain[i]];
          if(n){let length=1;while(refrain[i+length]==='-')length++;lead.play(n,next,tickSeconds*length*.84,.026);}
          if(i%4===0)low.play(bass[Math.floor(i/8)]+(i%8===4?7:0),next,tickSeconds*2.5,.065);
        }
        cursor.current[theme]=(i+1)%(post?postMelody.length:refrain.length);next+=tickSeconds;
      }
    }
    schedule();const timer=setInterval(schedule,75);
    return ()=>{clearInterval(timer);lead.dispose();low.dispose();bell?.dispose();};
  },[bus,enabled,stopped,theme]);
  function toggle(){
    const on=!enabled;
    if(on&&!unlockFilmAudio(bus))return;
    setEnabled(on);try{sessionStorage.setItem(key,on?'0':'1');}catch{/* storage is optional */}
  }
  function accent(i:number,delay=0){
    const c=bus.current;if(!enabled||!c||c.state!=='running'||document.hidden)return;
    const v=voice(c,'triangle');v.play([72,76,79,84][i%4],c.currentTime+.008+delay,.16,.04);
    window.setTimeout(()=>{v.dispose();},240+delay*1000);
  }
  return {enabled,toggle,accent,chime:()=>{[0,1,2].forEach((n,i)=>accent(n,i*.085));}};
}
