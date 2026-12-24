import { useEffect, useRef } from 'react';
import { GrainSnow } from './grainSnow';
import {snowAtlas,paintGrain} from '@/lib/weather/flurries';
import {paintPack,surface,type SnowSurface} from '@/lib/weather/snowpack';
import {dragAxis,ignoreSwipe,type DragAxis} from './usePageGestures';
import './SnowGlass.css';

type Point={x:number;y:number};
const step=1/30;
export function SnowGlass({paused=false,onWipe}:{paused?:boolean;onWipe:()=>void}){
  const ref=useRef<HTMLCanvasElement>(null),frozen=useRef(paused),wipe=useRef(onWipe),wake=useRef<()=>void>(()=>{});
  wipe.current=onWipe;
  useEffect(()=>{frozen.current=paused;wake.current();},[paused]);
  useEffect(()=>{
    const canvas=ref.current,scene=canvas?.closest<HTMLElement>('.pa-opening'),tree=scene?.querySelector<HTMLElement>('.pa-tree');
    if(!canvas||!scene||!tree)return;
    const g=canvas.getContext('2d');if(!g)return;
    const sprites=snowAtlas(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    let sim:GrainSnow,scale=1,raf=0,last=0,carry=0,swallow=0;
    let drag:{id:number;origin:Point;prev:Point;axis:DragAxis|null}|null=null;
    function paint(){
      g!.globalAlpha=1;g!.clearRect(0,0,sim.w,sim.h);
      for(const s of sim.surfaces)paintPack(g!,s);
      for(const f of sim.air)paintGrain(g!,sprites,f,sim.elapsed);
      g!.globalAlpha=1;
    }
    function geometry(){
      const rect=canvas!.getBoundingClientRect(),w=canvas!.clientWidth,h=canvas!.clientHeight;
      if(!rect.width||!rect.height||!w||!h)return;
      const fresh=!sim||sim.w!==w||sim.h!==h;
      if(fresh){
        sim=new GrainSnow(w,h);scale=Math.min(1.8,devicePixelRatio||1,1400/Math.max(w,h));
        canvas!.width=Math.ceil(w*scale);canvas!.height=Math.ceil(h*scale);
        g!.setTransform(scale,0,0,scale,0,0);
      }
      const old=sim.surfaces,surfaces:SnowSurface[]=[];
      const base=tree!.querySelector<SVGElement>('[data-snow-ground]')?.getBoundingClientRect();
      const floor=base?.width?(base.top+base.height*.52-rect.top)*h/rect.height:h*.89;
      const ground=Array.from({length:33},(_,i)=>{
        const x=w*i/32;return {x,y:Math.min(h-10,floor+10+9*Math.sin(x/w*6+.8)+3*Math.sin(x/w*14))};
      });
      const terrain=surface(ground,Math.min(34,h*.065),.44);if(terrain)surfaces.push(terrain);
      for(const bough of tree!.querySelectorAll<SVGPathElement>('[data-snow-shelf]')){
        const m=bough.getScreenCTM();if(!m)continue;const length=bough.getTotalLength();
        const pts=Array.from({length:28},(_,i)=>{const p=bough.getPointAtLength(length*i/27).matrixTransform(m);
          return {x:(p.x-rect.left)*w/rect.width,y:(p.y-rect.top)*h/rect.height};});
        const s=surface(pts,Math.min(12,w*.032),.60);if(s)surfaces.push(s);
      }
      sim.surfaces=surfaces;
      for(let k=0;k<surfaces.length;k++){const next=surfaces[k],prev=old[k];if(prev)for(let i=0;i<next.depth.length;i++)next.depth[i]=prev.depth[Math.round(i*(prev.depth.length-1)/(next.depth.length-1))];}
      if(fresh){
        for(let i=0;i<Math.min(150,Math.ceil(w*.25));i++)sim.spawn(Math.random()*w,Math.random()*Math.max(0,floor));
        if(motion.matches){for(let i=0;i<150;i++)sim.step(step);sim.air.length=0;}
      }
      paint();restart();
    }
    function tick(now:number){
      raf=0;if(frozen.current||document.hidden||motion.matches||!sim)return;
      carry+=last?Math.min((now-last)/1000,.12):0;last=now;
      if(carry>=step){while(carry>=step){sim.step(step);carry-=step;}paint();}
      raf=requestAnimationFrame(tick);
    }
    function restart(){cancelAnimationFrame(raf);last=carry=0;if(sim&&!frozen.current&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);}
    wake.current=restart;
    function point(e:PointerEvent){const r=canvas!.getBoundingClientRect();return {x:(e.clientX-r.x)*sim.w/r.width,y:(e.clientY-r.y)*sim.h/r.height};}
    function down(e:PointerEvent){
      if(!sim||!e.isPrimary||e.button!==0||ignoreSwipe(e.target))return;
      swallow=0;
      drag={id:e.pointerId,origin:{x:e.clientX,y:e.clientY},prev:point(e),axis:null};
    }
    function move(e:PointerEvent){
      if(!drag||e.pointerId!==drag.id)return;
      if(!drag.axis){
        drag.axis=dragAxis(e.clientX-drag.origin.x,e.clientY-drag.origin.y);
        if(drag.axis==='local')wipe.current();
      }
      if(drag.axis!=='local')return;
      const p=point(e),a=drag.prev;
      sim.wipe(a.x,a.y,p.x,p.y,Math.max(17,Math.min(34,sim.w*.074)));drag.prev=p;paint();
    }
    function end(e:PointerEvent){if(drag?.id!==e.pointerId)return;if(drag.axis==='local')swallow=performance.now()+350;drag=null;}
    function click(e:MouseEvent){if(e.detail&&performance.now()<swallow){e.preventDefault();e.stopImmediatePropagation();}}
    function afterEntry(e:AnimationEvent){if(e.target===scene)geometry();}
    function changeMotion(){if(motion.matches && sim){sim.air.length=0;paint();}restart();}
    geometry();const ro=new ResizeObserver(geometry);ro.observe(canvas);ro.observe(tree);
    scene.addEventListener('animationend',afterEntry);document.addEventListener('visibilitychange',restart);motion.addEventListener('change',changeMotion);
    scene.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);scene.addEventListener('click',click,true);
    return ()=>{wake.current=()=>{};cancelAnimationFrame(raf);ro.disconnect();scene.removeEventListener('animationend',afterEntry);document.removeEventListener('visibilitychange',restart);motion.removeEventListener('change',changeMotion);
      scene.removeEventListener('pointerdown',down,true);window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',end,true);window.removeEventListener('pointercancel',end,true);scene.removeEventListener('click',click,true);};
  },[]);
  return <canvas ref={ref} className="opening-snow-glass" aria-hidden="true"/>;
}
