import {useEffect,useRef} from 'react';
import {airStep,makeGrain,paintGrain,snowAtlas,type AirGrain} from '@/lib/weather/flurries';
import './AmbientSnow.css';
export function AmbientSnow({className='',paused=false}:{className?:string;paused?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
   const c=ref.current,ctx=c?.getContext('2d');if(!c||!ctx)return;
   const sprites=snowAtlas(),motion=matchMedia('(prefers-reduced-motion:reduce)');let w=0,h=0,t=0,last=0,raf=0,particles:AirGrain[]=[];
   function paint(){ctx!.clearRect(0,0,w,h);for(const p of particles)paintGrain(ctx!,sprites,p,t);ctx!.globalAlpha=1;}
   function tick(now:number){raf=0;if(!w||!h||paused||motion.matches||document.hidden)return;
     if(!last||now-last>=32){const dt=last?Math.min(.09,(now-last)/1000):0;last=now;t+=dt;
       for(let i=0;i<particles.length;i++){const p=particles[i];airStep(p,t,dt);if(p.y>h+10)particles[i]=makeGrain(Math.random()*w,-8);
         else if(p.x>w+10)p.x=-9;else if(p.x< -10)p.x=w+9;}paint();}
     raf=requestAnimationFrame(tick);
   }
   function start(){cancelAnimationFrame(raf);last=0;if(w&&h&&!motion.matches&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
   function size(){w=c!.clientWidth;h=c!.clientHeight;const s=Math.max(.5,Math.min(1.7,devicePixelRatio||1,1600/Math.max(1,w,h)));
     c!.width=Math.ceil(w*s);c!.height=Math.ceil(h*s);ctx!.setTransform(s,0,0,s,0,0);
     particles=Array.from({length:w&&h?Math.min(220,Math.max(40,Math.round(w*h/3800))):0},()=>makeGrain(Math.random()*w,Math.random()*h));
     if(w&&h)paint();start();}
   const ro=new ResizeObserver(size);ro.observe(c);size();motion.addEventListener('change',start);document.addEventListener('visibilitychange',start);
   return ()=>{cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',start);motion.removeEventListener('change',start);};
 },[paused]);
 return <canvas aria-hidden="true" className={'ambient-snow '+className} ref={ref}/>;
}
