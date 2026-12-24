// Three depths in the same air mass: distant powder, falling aggregates, and occasional dendrites.
export type AirGrain={x:number;y:number;speed:number;vx:number;phase:number;depth:number;kind:number;radius:number;spin:number};
export function makeGrain(x:number,y:number,random:()=>number=Math.random):AirGrain{
  const p=random(),kind=p<.68?1+Math.floor(random()*3):p<.96?4+Math.floor(random()*3):7+Math.floor(random()*2);
  const depth=kind>6?.8+.2*random():.16+.83*random();
  return {x,y,kind,depth,phase:random()*Math.PI*2,spin:(random()-.5)*1.4,vx:0,
    radius:kind>6?3.6+random()*2.9:kind>3?1.45+2.15*depth:.6+1.05*depth,
    speed:kind>6?38+41*random():kind>3?66+104*depth:38+69*depth};
}
// A broad gust overtakes the whole field, with lighter flakes following it more readily.
export function airStep(f:AirGrain,time:number,dt:number){
  const gust=13+30*Math.sin(time*.36-.6)+13*Math.sin(time*.92+.8)+6*Math.sin(f.y*.006-time*.53);
  const want=gust*(.42+.78*f.depth)+Math.sin(time*1.65+f.phase)*((f.kind>6?12:4)+f.depth*3);
  f.vx+=(want-f.vx)*Math.min(1,dt*(f.kind>3?1.6:2.7));
  f.x+=f.vx*dt;f.y+=dt*f.speed*(1+.084*Math.sin(time*1.9+f.phase));
}
let atlas:HTMLCanvasElement[]|undefined;
export function snowAtlas(){
  if(atlas)return atlas;
  atlas=Array.from({length:8},(_,i)=>{
    const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d')!;g.translate(20,20);
    if(i<3){const fog=g.createRadialGradient(0,0,0,0,0,17);fog.addColorStop(0,'#fcfffff5');fog.addColorStop(.40,'#f1f8ffb8');fog.addColorStop(1,'#dfedff00');g.fillStyle=fog;g.fillRect(-20,-20,40,40);}
    else if(i<6){for(let j=0;j<8;j++){const a=j*2.4+i,rad=8+2*Math.sin(j+i);g.fillStyle=j%3?'#f4f8fae8':'#dde9f4c9';g.beginPath();g.ellipse(Math.cos(a)*rad*.8,Math.sin(a)*rad*.65,6+j%3,5+j%2,a,0,Math.PI*2);g.fill();}}
    else{g.strokeStyle='#f3fbffe8';g.lineWidth=i===6?1.8:2.2;g.lineCap='round';for(let j=0;j<6;j++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-16);for(const t of [6,11]){const b=t===6?5:3;g.moveTo(-b,-t-b*.7);g.lineTo(0,-t);g.lineTo(b,-t-b*.7);}g.stroke();}}
    return c;
  });return atlas;
}
export function paintGrain(g:CanvasRenderingContext2D,sprites:HTMLCanvasElement[],f:AirGrain,t:number,alpha=1){
  const dia=f.radius*2.35;g.globalAlpha=(.38+.59*f.depth)*alpha;
  if(f.kind<7){g.drawImage(sprites[f.kind-1],f.x-dia/2,f.y-dia/2,dia,dia);return;}
  g.save();g.translate(f.x,f.y);g.rotate(f.phase+t*f.spin);g.scale(.38+.62*Math.abs(Math.cos(f.phase+t*.83)),1);g.drawImage(sprites[f.kind-1],-dia/2,-dia/2,dia,dia);g.restore();
}
