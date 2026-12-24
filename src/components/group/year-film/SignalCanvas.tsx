import { useEffect, useRef } from 'react';

type Mode = 'orbit' | 'beacon' | 'waves' | 'sunrise';
const TAU = Math.PI * 2;
// Fibonacci 球面和透视声场均为现场绘制；没有外部纹理、视频或 WebGL 依赖。
const points = Array.from({ length: 980 }, (_,i)=>{
  const y = 1 - (i + .5) / 490, a = i * 2.39996323, r = Math.sqrt(1-y*y);
  return [Math.cos(a)*r,y,Math.sin(a)*r];
});
const rand = (i:number) => {const v=Math.sin(i*127.1+73.7)*43758.545;return v-Math.floor(v);};
export function SignalCanvas({mode='orbit',paused=false,hours}:{mode?:Mode;paused?:boolean;hours?:number[]}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const time=useRef(0);
  useEffect(()=>{
    const canvas=ref.current, ctx=canvas?.getContext('2d');
    if(!canvas||!ctx) return;
    let w=1,h=1,raf=0,last=0;const media=matchMedia('(prefers-reduced-motion: reduce)');
    const draw=()=>{
      const t=time.current, small=w<600;
      ctx.clearRect(0,0,w,h);
      const glow=(x:number,y:number,r:number,stops:[number,string][])=>{
        const g=ctx.createRadialGradient(x,y,0,x,y,r);for(const [at,c] of stops)g.addColorStop(at,c);
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      };
      const dot=(x:number,y:number,r:number,color:string)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();};
      for(let i=0;i<84;i++){ctx.fillStyle='rgba(220,230,224,'+(.13+rand(i+3)*.42)+')';ctx.fillRect(rand(i+1)*w,rand(i+170)*h,1.1,1.1);}
      const cx=w*(small?.68:.73),cy=h*(small?.48:.5),R=Math.min(w*(small?.42:.29),h*.42);
      if(mode==='orbit'){
        glow(cx,cy,R*1.52,[[0,'#78634a80'],[.5,'#65473955'],[1,'#151c2200']]);
        const spin=t*.15+.9,cs=Math.cos(spin),sn=Math.sin(spin),tilt=.38;
        for(let line=0;line<5;line++){
          ctx.beginPath();ctx.ellipse(cx,cy,R*(1.17+line*.048),R*(.22+line*.027),-.42,0,TAU);
          ctx.strokeStyle=line===2?'#e6aa6e92':'#dee5db32';ctx.lineWidth=line===2?1:.65;ctx.stroke();
        }
        for(let i=0;i<points.length;i++){
          const [a,b,c]=points[i],x=a*cs+c*sn,z=c*cs-a*sn,y=b*Math.cos(tilt)-z*Math.sin(tilt),depth=b*Math.sin(tilt)+z*Math.cos(tilt);
          const zoom=3.5/(3.5-depth), px=cx+x*R*zoom,py=cy+y*R*zoom;
          const lit=Math.max(0,-.55*x-.45*y+.45*depth);
          dot(px,py,Math.max(.42,(1.05+depth*.55)*R/160),i%19===0?'rgba(255,154,87,.9)': 'rgba('+Math.round(178+lit*73)+','+Math.round(174+lit*57)+','+Math.round(163+lit*45)+','+(.14+lit*.63+Math.max(0,depth)*.15)+')');
        }
        const a=t*.48+.65, sx=cx+R*1.28*Math.cos(a)*.91+R*.29*Math.sin(a)*.41,sy=cy-R*1.28*Math.cos(a)*.41+R*.29*Math.sin(a)*.91;
        glow(sx,sy,16,[[0,'#ffe7ba'],[.18,'#ee9c5aab'],[1,'#ffa26800']]);dot(sx,sy,2.1,'#fff6d6');
      }else if(mode==='waves'){
        const max=Math.max(1,...(hours||[])),horizon=h*.49, col=hours||[];
        for(let j=0;j<31;j++){
          const d=j/30,y=horizon+d*d*h*.61;ctx.beginPath();
          for(let i=0;i<=112;i++){
            const u=i/112, x=u*w, k=u*23, a=Math.floor(k), v=((col[a]||0)*(1-k+a)+(col[Math.min(23,a+1)]||0)*(k-a))/max;
            const amp=(.04+.16*v)*h*(.28+d*.72),ridge=(.68+.32*Math.sin(k*.7+t*.55-d*4))*amp;
            const yy=y-ridge+Math.cos(u*14+d*6-t*.3)*h*.01;
            if(!i)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
          }
          ctx.strokeStyle='rgba('+Math.round(85+135*d)+','+Math.round(144+72*d)+','+Math.round(157+46*d)+','+(.27+.58*d)+')';ctx.lineWidth=.8+d*.6;ctx.stroke();
        }
      }else{
        const sunrise=mode==='sunrise', x=w*(sunrise?.53:.72), y=h*(sunrise?.79:.62);
        glow(x,y,w*(sunrise?.77:.43),[[0,sunrise?'#ffc998ce':'#efad76c9'],[.12,'#c37a497d'],[.46,'#62392c45'],[1,'#221f2400']]);
        for(let j=0;j<12;j++){const d=j/11;ctx.beginPath();
          for(let i=0;i<=120;i++){const u=i/120,py=y+(d-.16)*h*.32 + (Math.sin(u*11+j*.29+t*.05)*.014+Math.sin(u*23+j*.16)*.008)*h;
            if(i)ctx.lineTo(u*w,py);else ctx.moveTo(0,py);}
          ctx.strokeStyle='rgba(255,195,145,'+(.07+(1-d)*.18)+')';ctx.stroke();}
        const k=.55+.45*Math.sin(t*1.5);glow(x,y,12+8*k,[[0,'#fff8d2'],[.16,'#ffdd99'],[1,'#ffbc7600']]);
        ctx.fillStyle='#f6d4a8';ctx.fillRect(x-.6,y-h*(sunrise?.09:.24),1,h*(sunrise?.09:.24));
      }
    };
    const paint=(now:number)=>{
      raf=0;if(!last||now-last>32){if(last)time.current+=Math.min(.1,(now-last)/1000);last=now;draw();}
      if(!paused&&!media.matches&&!document.hidden)raf=requestAnimationFrame(paint);
    };
    const restart=()=>{cancelAnimationFrame(raf);last=0;draw();if(!paused&&!media.matches&&!document.hidden)raf=requestAnimationFrame(paint);};
    const resize=()=>{const box=canvas.getBoundingClientRect();w=Math.max(1,box.width);h=Math.max(1,box.height);const dpr=Math.min(1.7,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);restart();};
    const ro=new ResizeObserver(resize);ro.observe(canvas);resize();document.addEventListener('visibilitychange',restart);media.addEventListener('change',restart);
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',restart);media.removeEventListener('change',restart);};
  },[mode,paused,hours]);
  return <canvas className="yf-field" ref={ref} aria-hidden="true"/>;
}
