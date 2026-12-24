// All coordinates are in artboard units, independent of viewport and image size.
export type Dot={x:number;y:number;size:number;member:number};
const glyph:Record<string,string[]>={
  '2':['01110','10001','00001','00010','00100','01000','11111'],
  '0':['01110','10001','10001','10001','10001','10001','01110'],
  '7':['11111','00001','00010','00010','00100','00100','00100'],
};
export const posterYear='2027';
export const inkCells=[...posterYear].flatMap((d,k)=>glyph[d].flatMap((row,y)=>
  [...row].flatMap((pixel,x)=>pixel==='1'?[{x:1+6*k+x,y:1+y,digit:k}]:[])));
// Every ink cell is filled. Above that minimum, every person appears exactly once.
export function yearPortraits(n:number):Dot[]{
  if(!n)return [];
  const total=Math.max(n,inkCells.length);
  return inkCells.flatMap((cell,k)=>{
    const start=Math.floor(k*total/inkCells.length), count=Math.floor((k+1)*total/inkCells.length)-start;
    const cols=Math.ceil(Math.sqrt(count)), rows=Math.ceil(count/cols);
    return Array.from({length:count},(_,i)=>{
      const row=Math.floor(i/cols), inRow=Math.min(cols,count-row*cols);
      return {x:cell.x+.5+(i%cols-(inRow-1)/2)/cols,y:cell.y+.5+(row-(rows-1)/2)/cols,
        size:.98/cols,member:(start+i)%n};
    });
  });
}
export const TREE_SLOTS=21;
export function treePortraits(n:number,offset:number):Dot[]{
  if(!n)return [];
  return Array.from({length:6},(_,r)=>Array.from({length:r+1},(_,j)=>({
    x:41+(j-r/2)*10.7,y:22+r*10.65+(r?2.6*Math.sin(Math.PI*j/r):0),size:8.8,member:(offset+r*(r+1)/2+j)%n,
  }))).flat();
}
export const FLIGHT_LANES=6, FLIGHT_LAP=7600;
export const FLIGHT_CAPACITY=FLIGHT_LANES*2;
export const flightPeriod=(row:number)=>FLIGHT_LAP*(1+(.035*(row%3)));
export function flyerIndex(n:number,slot:number,lap:number){return (slot+lap*Math.min(n,FLIGHT_CAPACITY))%n;}
export function smilePortraits(n:number):Dot[]{
  if(!n)return [];
  // A regular honeycomb clipped to a medallion. Continuous artwork below the tiny
  // portraits preserves the eyes and smile even when viewed from across the room.
  const total=Math.max(180,n), numberCount=Math.max(inkCells.length,Math.round(total*.25)), faceCount=total-numberCount;
  const points:{x:number;y:number}[]=[];let pitch=Math.sqrt(Math.PI*37.7**2/(.87*faceCount))*1.02;
  do{points.length=0;for(let r=0;3+r*pitch*.87<=80;r++)for(let col=0;10+col*pitch<=90;col++){
    const x=10+(col+(r%2)/2)*pitch,y=3+r*pitch*.87;if((x-50)**2+(y-41)**2<=37.7**2)points.push({x,y});
  }if(points.length>=faceCount)break;pitch*=.94;}while(pitch>.03);
  const face=Array.from({length:faceCount},(_,i)=>({...points[Math.floor((i+.5)*points.length/faceCount)],size:pitch*.98,member:i%n}));
  const digits=yearPortraits(numberCount).map((p,i)=>({x:3+p.x*3.76,y:80+p.y*3.95,size:p.size*3.72,member:(faceCount+i)%n}));
  return [...face,...digits];
}
export function faceInk(x:number,y:number){
  if(y>82)return 'numeral';
  if([35,65].some(cx=>((x-cx)/4.5)**2+((y-32)/6.0)**2<=1))return 'eye';
  const u=(x-50)/22;
  if(Math.abs(u)<1 && y>47+5.2*(1-u*u) && y<47+16*(1-u*u))return 'smile';
  if([26,74].some(cx=>((x-cx)/5.1)**2+((y-44)/3.0)**2<1))return 'cheek';
  return 'gold';
}
