import {airStep,makeGrain,type AirGrain} from '../../../lib/weather/flurries';
import {brushSnow,contact,deposit,settle,type SnowSurface} from '../../../lib/weather/snowpack';

export class GrainSnow {
  air:AirGrain[]=[];
  surfaces:SnowSurface[]=[];
  elapsed=0;
  private budget=0;
  constructor(public w:number,public h:number,private random:()=>number=Math.random) {}
  spawn(x=this.random()*this.w,y=-8){this.air.push(makeGrain(x,y,this.random));}
  step(dt:number){
    this.elapsed+=dt;
    this.budget+=dt*(this.w*.11)*(1+Math.min(1,this.elapsed/30)*.5);
    while(this.budget>=1){if(this.air.length<540)this.spawn();this.budget--;}
    for(let i=this.air.length-1;i>=0;i--){
      const p=this.air[i],x=p.x,y=p.y,r=p.radius*.55;
      airStep(p,this.elapsed,dt);
      const hit=contact(this.surfaces,x,y+r,p.x,p.y+r);
      if(hit){
        // Large crystals that land on a steep surface leave a dusting; the loose part bounces off.
        const {s,i:col}=hit,lo=s.bed[Math.max(0,col-1)],hi=s.bed[Math.min(s.bed.length-1,col+1)];
        const steep=Math.abs(hi-lo)/s.step>1.25;
        deposit(s,col,Math.min(1.95,.44+p.radius*.28)*(steep?.5:1),p.vx);
        if(steep&&p.kind>3&&this.random()<.30){p.y=s.bed[col]+2;p.vx+=Math.sign(hi-lo)*27;p.kind=2;p.radius*=.61;continue;}
      }
      if(hit||p.y>this.h+14||p.x< -22||p.x>this.w+22){this.air[i]=this.air[this.air.length-1];this.air.pop();}
    }
    for(const s of this.surfaces)settle(s,dt);
  }
  wipe(ax:number,ay:number,bx:number,by:number,r:number){
    let removed=0;
    for(const s of this.surfaces)removed+=brushSnow(s,ax,ay,bx,by,r);
    const dir=Math.sign(bx-ax)||1;
    for(let i=0;i<Math.min(10,Math.floor(removed/5));i++){
      const f=makeGrain(bx+(this.random()-.5)*r,by+(this.random()-.5)*r,this.random);
      f.kind=2;f.radius=.9+1.2*this.random();f.vx=dir*(25+23*this.random());this.air.push(f);
    }
  }
}
