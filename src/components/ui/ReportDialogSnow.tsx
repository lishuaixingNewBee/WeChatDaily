import { useLayoutEffect, useRef } from 'react';
import { airStep,makeGrain,paintGrain,snowAtlas,type AirGrain } from '@/lib/weather/flurries';
import { contact,deposit,paintPack,settle,surface,type SnowSurface } from '@/lib/weather/snowpack';
import { AmbientSnow } from './AmbientSnow';
import './ReportDialogSnow.css';

export function ReportSnowfall() { return <AmbientSnow className="report-flurry"/>; }

// The sibling canvas stays attached to the upper rim even when the panel's content scrolls.
export function ReportSnowLedge({ target }: { target:string }) {
  const ledge=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const canvas=ledge.current;
    const panel=document.querySelector<HTMLElement>('[data-report-snow-panel="'+CSS.escape(target)+'"]');
    const ctx=canvas?.getContext('2d');if(!canvas||!panel||!ctx)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)'),sprites=snowAtlas();
    let frame=0,last=0,age=0,budget=0,w=0,round=0,pack:SnowSurface|null=null, air:AirGrain[]=[];
    const height=46;
    function position(){
      const r=panel!.getBoundingClientRect(),css=getComputedStyle(panel!),radius=Math.min(r.width*.16,Math.max(2,parseFloat(css.borderTopLeftRadius)||0));
      canvas!.style.left=r.left+'px';canvas!.style.top=(r.top-34)+'px';canvas!.style.width=r.width+'px';
      const width=panel!.offsetWidth;
      if(width===w&&radius===round)return;
      const past=pack;w=width;round=radius;
      if(w<8)return;
      const k=Math.min(2,devicePixelRatio||1);canvas!.width=Math.ceil(w*k);canvas!.height=Math.ceil(height*k);ctx!.setTransform(k,0,0,k,0,0);
      const y=(x:number)=>{const side=Math.max(0,round-Math.min(x,w-x));return 35+round-Math.sqrt(Math.max(0,round*round-side*side));};
      const edge=Math.min(radius*.55,9);
      pack=surface(Array.from({length:37},(_,i)=>{const x=edge+(w-2*edge)*i/36;return {x,y:y(x)};}),8.2,.24);
      if(past&&pack)for(let i=0;i<pack.depth.length;i++)pack.depth[i]=past.depth[Math.round(i*(past.depth.length-1)/(pack.depth.length-1))];
      air=air.filter(p=>p.x<=w);
    }
    function tick(now:number){
      frame=0;if(document.hidden)return;
      frame=requestAnimationFrame(tick);
      if(now-last<32)return;
      const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
      if(!canvas!.checkVisibility()||motion.matches||!pack||panel!.dataset.state!=='open')return;
      age+=dt;
      budget+=dt*w*.045;
      while(budget>=1){
        const f=makeGrain(Math.random()*w,-3);f.radius*=.56;f.speed*=.53;air.push(f);budget--;
      }
      for(let i=air.length-1;i>=0;i--){
        const f=air[i],x=f.x,y=f.y;airStep(f,age,dt);
        const hit=contact([pack],x,y+f.radius*.6,f.x,f.y+f.radius*.6);
        if(hit)deposit(pack,hit.i,.52+f.radius*.5,f.vx);
        if(hit||f.y>height+3||f.x< -4||f.x>w+4){air[i]=air[air.length-1];air.pop();}
      }
      settle(pack,dt);
      ctx!.globalAlpha=1;ctx!.clearRect(0,0,w,height);paintPack(ctx!,pack);
      for(const f of air){
        const alpha=Math.min(1,Math.max(0,f.y/9))*Math.min(1,Math.max(0,(height-f.y)/8));
        if(alpha<.01)continue;
        paintGrain(ctx!,sprites,f,age,alpha);
      }
      ctx!.globalAlpha=1;
    }
    const restart=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);};
    const ro=new ResizeObserver(position);ro.observe(panel);
    let align=0;
    function follow(e?:AnimationEvent){
      if(e&&e.target!==panel)return;
      cancelAnimationFrame(align);
      const end=performance.now()+260;
      function sync(){position();if(performance.now()<end)align=requestAnimationFrame(sync);}
      sync();
    }
    follow();restart();panel.addEventListener('animationstart',follow);panel.addEventListener('animationend',position);
    window.addEventListener('resize',position);window.visualViewport?.addEventListener('resize',position);
    document.addEventListener('visibilitychange',restart);motion.addEventListener('change',restart);
    return ()=>{ro.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(align);panel.removeEventListener('animationstart',follow);panel.removeEventListener('animationend',position);
      window.removeEventListener('resize',position);window.visualViewport?.removeEventListener('resize',position);document.removeEventListener('visibilitychange',restart);motion.removeEventListener('change',restart);};
  },[target]);
  return <canvas ref={ledge} className="report-snow-ledge" aria-hidden="true"/>;
}
