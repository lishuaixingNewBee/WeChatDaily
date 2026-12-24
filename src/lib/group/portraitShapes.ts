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
export function flyerIndex(n:number,lane:number,lap:number){return (lane+lap*Math.min(n,FLIGHT_LANES))%n;}
export function smilePortraits(n:number):Dot[]{
  if(!n)return [];
  // Fill the face, leaving clear paper cut-outs for the two crescent eyes and smile.
  // The numbers share the same board, with every ink cell guaranteed a portrait.
  const total=Math.max(430,n), numberCount=Math.max(inkCells.length,Math.round(total*.26)), faceCount=total-numberCount;
  function inFace(x:number,y:number){
    if((x-50)**2+(y-41)**2>37**2)return false;
    for(const cx of [36,64])if(Math.abs(x-cx)<6.3 && Math.abs(y-(35+(x-cx)**2*.085))<2.35)return false;
    const u=(x-50)/20;
    return !(Math.abs(u)<1 && y>51+4*(1-u*u) && y<51+14*(1-u*u));
  }
  let pitch=3.65,points:{x:number;y:number}[]=[];
  do{points=[];for(let r=0;4+r*pitch*.88<=79;r++)for(let j=0;12+j*pitch<=88;j++){
    const x=12+(j+(r%2)*.5)*pitch,y=4+r*pitch*.88;if(inFace(x,y))points.push({x,y});
  }if(points.length>=faceCount)break;pitch*=.94;}while(pitch>.03);
  const face=Array.from({length:faceCount},(_,i)=>({...points[Math.floor((i+.5)*points.length/faceCount)],size:pitch*.94,member:i%n}));
  const digits=yearPortraits(numberCount).map((p,i)=>({x:3+p.x*3.76,y:80+p.y*3.95,size:p.size*3.70,member:(faceCount+i)%n}));
  return [...face,...digits];
}
