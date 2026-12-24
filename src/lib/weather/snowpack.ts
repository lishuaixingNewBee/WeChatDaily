// Snow contacts a sampled surface, then rests or slides according to the local slope.
// Height bins store snow depth, separate from the flakes in the air.
export type SnowSurface={
  x:number; bed:Float32Array; depth:Float32Array; step:number; limit:number; slope:number;
};
export function surface(points:{x:number;y:number}[],limit:number,slope=.47):SnowSurface|null{
  const sorted=[...points].sort((a,b)=>a.x-b.x),a=sorted[0],b=sorted.at(-1);
  if(!a||!b||b.x-a.x<3)return null;
  const bins=Math.ceil((b.x-a.x)/2.8)+1,step=(b.x-a.x)/(bins-1),bed=new Float32Array(bins);
  let j=1;
  for(let i=0;i<bins;i++){
    const x=a.x+i*step;while(j<sorted.length-1&&sorted[j].x<x)j++;
    const l=sorted[j-1],r=sorted[j],t=r.x>l.x?(x-l.x)/(r.x-l.x):0;bed[i]=l.y+t*(r.y-l.y);
  }
  return {x:a.x,bed,depth:new Float32Array(bins),step,limit,slope};
}
function top(s:SnowSurface,i:number){return s.bed[i]-s.depth[i];}
function heightAt(s:SnowSurface,x:number){
  const u=Math.max(0,Math.min(s.bed.length-1,(x-s.x)/s.step));
  const i=Math.floor(u),j=Math.min(s.bed.length-1,i+1);
  return top(s,i)+(top(s,j)-top(s,i))*(u-i);
}
export function contact(surfaces:SnowSurface[],ax:number,ay:number,bx:number,by:number){
  let first:{s:SnowSurface;i:number;t:number}|null=null;
  for(const s of surfaces){
    const right=s.x+s.step*(s.bed.length-1);
    if(Math.max(ax,bx)<s.x||Math.min(ax,bx)>right)continue;
    const before=ay-heightAt(s,ax),after=by-heightAt(s,bx);
    if(before>0||after<0)continue;
    const t=after===before?0:-before/(after-before);
    const x=ax+(bx-ax)*t;
    if(x<s.x||x>right)continue;
    if(!first||t<first.t)first={s,i:Math.round((x-s.x)/s.step),t};
  }
  return first;
}
// Let wind redistribute new powder a little; gravity then softens steep edges.
export function deposit(s:SnowSurface,i:number,amount:number,wind:number){
  const spread=Math.abs(wind)>15?Math.sign(wind):0;
  for(let k=-1;k<=1;k++){
    const j=i+k;if(j<0||j>=s.bed.length)continue;
    const share=k===0?(spread?.54:.58):k===spread?.31:spread?.15:.21;
    const taper=.25+.75*Math.min(1,Math.min(j,s.bed.length-1-j)/3);
    s.depth[j]=Math.min(s.limit*taper,s.depth[j]+amount*share);
  }
}
export function settle(s:SnowSurface,dt:number){
  const repose=s.step*s.slope,depth=s.depth;
  for(let j=0;j<depth.length-1;j++){
    const delta=top(s,j+1)-top(s,j);
    if(Math.abs(delta)<=repose)continue;
    const from=delta>0?j:j+1,to=delta>0?j+1:j;
    const moved=Math.min(depth[from],(Math.abs(delta)-repose)*dt*3.2,s.limit-depth[to]);
    depth[from]-=moved;depth[to]+=moved;
  }
}
export function brushSnow(s:SnowSurface,ax:number,ay:number,bx:number,by:number,r:number){
  const dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy;let removed=0;
  for(let i=0;i<s.depth.length;i++){
    if(!s.depth[i])continue;
    const x=s.x+i*s.step,y=top(s,i)+s.depth[i]*.46;
    const t=len?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/len)):0;
    const dist=Math.hypot(x-ax-t*dx,y-ay-t*dy);
    if(dist<r){const old=s.depth[i];s.depth[i]*=Math.max(0,(dist/r-.57)/.43);removed+=old-s.depth[i];}
  }
  return removed;
}
export function paintPack(ctx:CanvasRenderingContext2D,s:SnowSurface){
  const {bed,depth,step,x}=s;
  for(let start=0;start<depth.length;start++){
    if(depth[start]<.42)continue;
    let end=start;while(end+1<depth.length&&depth[end+1]>=.42)end++;
    const lo=Math.max(0,start-1),hi=Math.min(depth.length-1,end+1),left=x+lo*step,right=x+hi*step;
    const y=(i:number)=>bed[i]-((i===lo&&lo!==start)||(i===hi&&hi!==end)?0:depth[i]);
    if(hi===lo){start=end;continue;}
    ctx.beginPath();ctx.moveTo(left,y(lo));
    for(let j=lo;j<hi;j++)ctx.quadraticCurveTo(x+j*step,y(j),x+(j+.5)*step,(y(j)+y(j+1))*.5);
    ctx.lineTo(right,y(hi));
    for(let j=hi;j>=lo;j--)ctx.lineTo(x+j*step,bed[j]+.45);
    ctx.closePath();
    let highest=Infinity,lowest=-Infinity;for(let j=lo;j<=hi;j++){highest=Math.min(highest,y(j));lowest=Math.max(lowest,bed[j]);}
    const light=ctx.createLinearGradient(0,highest,0,Math.max(highest+1,lowest+.65));
    light.addColorStop(0,'#fafcf7');light.addColorStop(.58,'#eaf2f2');light.addColorStop(1,'#b5cbd4');
    ctx.fillStyle=light;ctx.fill();
    for(let j=start;j<=end;j++){
      const v=(j*71+lo*13)%29;if(v%3||depth[j]<1.4)continue;
      ctx.fillStyle=v%2?'#ffffffa8':'#bfd4df80';
      ctx.beginPath();ctx.arc(x+(j+.18)*step,y(j)+Math.min(depth[j]*.48,1.6+v%3),.32+(v%4)*.13,0,Math.PI*2);ctx.fill();
    }
    start=end;
  }
}
