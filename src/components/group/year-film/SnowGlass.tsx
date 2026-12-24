import { useEffect, useRef } from 'react';
import { GrainSnow } from './grainSnow';
import {snowAtlas,paintGrain} from '@/lib/weather/flurries';
import './SnowGlass.css';

type Point={x:number;y:number};
const step=1/30;
export function SnowGlass({paused=false}:{paused?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null),frozen=useRef(paused),wake=useRef<()=>void>(()=>{});
  useEffect(()=>{frozen.current=paused;wake.current();},[paused]);
  useEffect(()=>{
    const canvas=ref.current,scene=canvas?.closest<HTMLElement>('.pa-opening'),tree=scene?.querySelector<HTMLElement>('.pa-tree');
    if(!canvas||!scene||!tree)return;
    const g=canvas.getContext('2d'),bank=document.createElement('canvas'),bg=bank.getContext('2d');
    if(!g||!bg)return;
    const sprites=snowAtlas(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    let sim:GrainSnow,scale=1,raf=0,last=0,carry=0,swallow=0;
    let drag:{id:number;start:Point;prev:Point;moved:boolean}|null=null;
    function stamp(c:number,r:number,k:number){
      // Interlocking powder on contact: a soft blue undercut, fractured surface and small glints.
      const d=sim.cell,hash=Math.sin(c*127.1+r*311.7)*43758.5453,j=hash-Math.floor(hash);
      const x=(c+.48+(j-.5)*.48)*d,y=(r+.46+Math.sin(hash)*.16)*d;
      bg!.fillStyle=['#d4e3e9','#cfdee5','#dbe7ea'][k%3];bg!.beginPath();bg!.ellipse(x,y+.12*d,d*(.67+j*.13),d*.57,j*.4,0,Math.PI*2);bg!.fill();
      bg!.fillStyle=['#f2f6f4','#eef3f4','#f8f9f4','#e6eff0'][k%4];bg!.beginPath();bg!.ellipse(x,y,d*(.69+j*.1),d*(.50+j*.08),j*.35,0,Math.PI*2);bg!.fill();
      if(j>.77){bg!.fillStyle='#fffdfa';bg!.fillRect(x-d*.23,y-d*.31,d*.23,d*.10);}
    }
    function paint(){
      g!.globalAlpha=1;g!.clearRect(0,0,sim.w,sim.h);g!.drawImage(bank,0,0,sim.w,sim.h);
      for(const f of sim.air)paintGrain(g!,sprites,f,sim.elapsed);
      g!.globalAlpha=1;
    }
    function geometry(){
      const rect=canvas!.getBoundingClientRect(),w=canvas!.clientWidth,h=canvas!.clientHeight;
      if(!rect.width||!rect.height||!w||!h)return;
      const fresh=!sim||sim.w!==w||sim.h!==h;
      if(fresh){
        sim=new GrainSnow(w,h);scale=Math.min(1.8,devicePixelRatio||1,1400/Math.max(w,h));
        canvas!.width=bank.width=Math.ceil(w*scale);canvas!.height=bank.height=Math.ceil(h*scale);
        g!.setTransform(scale,0,0,scale,0,0);bg!.setTransform(scale,0,0,scale,0,0);
      }
      sim.branches.fill(0);
      // Each marked quadratic is also the pale snow-facing edge drawn by the illustrator.
      for(const bough of tree!.querySelectorAll<SVGPathElement>('[data-snow-shelf]')){
        const m=bough.getScreenCTM();if(!m)continue;const length=bough.getTotalLength();
        for(let i=0;i<=32;i++){const p=bough.getPointAtLength(length*i/32).matrixTransform(m);
          sim.support((p.x-rect.left)*w/rect.width,(p.y-rect.top)*h/rect.height);}
      }
      if(fresh){
        // An already passing flurry, with zero settled mass until contact.
        for(let i=0;i<sim.cols;i++)sim.spawn(Math.random()*w,Math.random()*h);
        if(motion.matches){for(let i=0;i<95;i++)sim.step(step,stamp);sim.air.length=0;}
      }
      paint();restart();
    }
    function tick(now:number){
      raf=0;if(frozen.current||document.hidden||motion.matches||!sim)return;
      carry+=last?Math.min((now-last)/1000,.12):0;last=now;
      if(carry>=step){while(carry>=step){sim.step(step,stamp);carry-=step;}paint();}
      raf=requestAnimationFrame(tick);
    }
    function restart(){cancelAnimationFrame(raf);last=carry=0;if(sim&&!frozen.current&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);}
    wake.current=restart;
    function point(e:PointerEvent){const r=canvas!.getBoundingClientRect();return {x:(e.clientX-r.x)*sim.w/r.width,y:(e.clientY-r.y)*sim.h/r.height};}
    function down(e:PointerEvent){if(!sim||!e.isPrimary||e.button!==0||(e.target as Element).closest('.snow-next,.pa-export'))return;
      const p=point(e);drag={id:e.pointerId,start:p,prev:p,moved:false};}
    function move(e:PointerEvent){
      if(!drag||e.pointerId!==drag.id)return;const p=point(e),a=drag.prev;
      if(!drag.moved&&Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<5)return;
      const {c0,c1,r0,r1}=sim.wipe(a.x,a.y,p.x,p.y,Math.max(22,Math.min(44,sim.w*.09)));drag.moved=true;drag.prev=p;
      const d=sim.cell;bg!.save();bg!.beginPath();bg!.rect((c0-1)*d,(r0-1)*d,(c1-c0+3)*d,(r1-r0+3)*d);bg!.clip();bg!.clearRect(0,0,sim.w,sim.h);
      for(let r=Math.max(0,r0-2);r<=Math.min(sim.rows-1,r1+2);r++)for(let c=Math.max(0,c0-2);c<=Math.min(sim.cols-1,c1+2);c++){
        const k=sim.settled[r*sim.cols+c];if(k)stamp(c,r,k);
      }
      bg!.restore();paint();
    }
    function end(e:PointerEvent){if(drag?.id!==e.pointerId)return;if(drag.moved)swallow=performance.now()+350;drag=null;}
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
