// Rows contain individual frozen grains. The only way to add mass is a falling grain hitting a support.
import {airStep,makeGrain,type AirGrain} from '../../../lib/weather/flurries';
type GrainSink = (col:number,row:number,kind:number)=>void;
export class GrainSnow {
  cols:number; rows:number; cell:number;
  settled:Uint8Array; branches:Uint8Array; air:AirGrain[]=[];
  elapsed=0; private budget=0;
  constructor(public w:number,public h:number,private random:()=>number=Math.random) {
    this.cell=Math.max(4.2,Math.min(9,w/48));this.cols=Math.ceil(w/this.cell);this.rows=Math.ceil(h/this.cell);
    this.settled=new Uint8Array(this.rows*this.cols);this.branches=new Uint8Array(this.settled.length);
  }
  support(x:number,y:number){const c=Math.floor(x/this.cell),r=Math.floor(y/this.cell);if(c>=0&&c<this.cols&&r>=0&&r<this.rows)this.branches[r*this.cols+c]=1;}
  private solid(c:number,r:number){return r>=this.rows||(r>=0&&!!(this.settled[r*this.cols+c]||this.branches[r*this.cols+c]));}
  spawn(x=this.random()*this.w,y=-this.cell){
    this.air.push(makeGrain(x,y,this.random));
  }
  step(dt:number,stamp:GrainSink,emit=true){
    this.elapsed+=dt;
    if(emit){
      const ramp=Math.min(1,Math.max(0,(this.elapsed-5)/23));
      this.budget+=dt*this.settled.length*(.0045+ramp*.037);
      while(this.budget>=1){if(this.air.length<850){
          const breeze=Math.sin(this.elapsed*.36-.6);
          if(this.random()<.21*Math.abs(breeze))this.spawn(breeze>0?.05:this.w-.05,this.random()*this.h);
          else this.spawn();
        }this.budget--;}
    }
    const d=this.cell;
    for(let i=this.air.length-1;i>=0;i--){
      const p=this.air[i],oldY=p.y,bottom=oldY+p.radius*.75;
      airStep(p,this.elapsed,dt);
      if(p.x<0)p.x+=this.w;else if(p.x>=this.w)p.x-=this.w;
      const c=Math.min(this.cols-1,Math.max(0,Math.floor(p.x/d))),end=p.y+p.radius*.75;
      let hit=false;
      for(let r=Math.max(0,Math.floor(bottom/d));r<=Math.floor(end/d);r++){
        if(!this.solid(c,r))continue;
        let row=r-1,col=c;
        // A few flakes roll to the lower neighbour on impact instead of forming square pillars.
        if(row>=0&&this.settled[r*this.cols+c]&&this.random()<.78){
          const dir=this.random()<(.5+p.vx*.003)?1:-1;
          for(const dx of [dir,-dir]){const side=c+dx;
            if(side>=0&&side<this.cols&&!this.solid(side,row)&&!this.solid(side,r)&&this.solid(side,r+1)){row=r;col=side;break;}}
        }
        if(row>=0&&!this.solid(col,row)){
          this.settled[row*this.cols+col]=p.kind;stamp(col,row,p.kind);
          // A fluffy aggregate breaks along its supported lee edge; fine powder remains a single speck.
          const lee=col+(p.vx>0?1:-1);
          if(p.kind>=4&&lee>=0&&lee<this.cols&&!this.solid(lee,row)&&this.solid(lee,row+1)){
            this.settled[row*this.cols+lee]=p.kind;stamp(lee,row,p.kind);
          }
        }
        hit=true;break;
      }
      if(hit){this.air[i]=this.air[this.air.length-1];this.air.pop();}

    }
  }
  // Remove actual support as well as pigment; subsequent flakes can land in the cleared channel.
  wipe(ax:number,ay:number,bx:number,by:number,radius:number){
    const d=this.cell,dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy;
    const c0=Math.max(0,Math.floor((Math.min(ax,bx)-radius)/d)),c1=Math.min(this.cols-1,Math.ceil((Math.max(ax,bx)+radius)/d));
    const r0=Math.max(0,Math.floor((Math.min(ay,by)-radius)/d)),r1=Math.min(this.rows-1,Math.ceil((Math.max(ay,by)+radius)/d));
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      const x=(c+.5)*d-ax,y=(r+.5)*d-ay,t=len?Math.max(0,Math.min(1,(x*dx+y*dy)/len)):0;
      if((x-t*dx)**2+(y-t*dy)**2<=radius*radius)this.settled[r*this.cols+c]=0;
    }
    return {c0,c1,r0,r1};
  }
}
