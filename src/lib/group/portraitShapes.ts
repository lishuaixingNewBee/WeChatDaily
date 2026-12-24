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
    x:50+(j-r/2)*11.65,y:21+r*10.7,size:10.5,member:(offset+r*(r+1)/2+j)%n,
  }))).flat();
}
export const FLIGHT_LANES=16, FLIGHT_LAP=5200;
export function flyerIndex(n:number,lane:number,lap:number){return (lane+lap*Math.min(n,FLIGHT_LANES))%n;}
export function smilePortraits(n:number):Dot[]{
  if(!n)return [];
  const total=Math.max(20,n);
  // Place eyes, a rising mouth and an outer ring, then fill parallel ribbons at high density.
  const eyes=Math.max(1,Math.round(total*.055)),mouth=Math.round(total*.24),ring=total-eyes*2-mouth;
  const dots:Omit<Dot,'member'>[]=[];
  const size=Math.min(10.5,62/Math.sqrt(total));
  function add(x:number,y:number){dots.push({x,y,size});}
  const ringRows=Math.max(1,Math.ceil(ring/Math.floor(246/size)));
  for(let row=0;row<ringRows;row++){
    const m=Math.floor((row+1)*ring/ringRows)-Math.floor(row*ring/ringRows), radius=ringRows===1?40:36+8*row/(ringRows-1);
    for(let j=0;j<m;j++){const a=2*Math.PI*(j+.5*(row%2))/m;add(50+radius*Math.sin(a),50-radius*Math.cos(a));}
  }
  for(const x of [36,64]) for(let j=0;j<eyes;j++){
    const a=j*2.4,r=eyes===1?0:Math.sqrt(j/(eyes-1));add(x+4.8*r*Math.cos(a),40+6*r*Math.sin(a));
  }
  const bands=Math.max(1,Math.ceil(mouth/Math.max(4,Math.ceil(53/size))));
  for(let row=0;row<bands;row++){
    const m=Math.floor((row+1)*mouth/bands)-Math.floor(row*mouth/bands);
    for(let j=0;j<m;j++){const u=(j+.5*(row%2))/(Math.max(1,m-1)+.5*(row%2));add(28+44*u,57+14*Math.sin(Math.PI*u)+(bands>1?(row/(bands-1)-.5)*6:0));}
  }
  return dots.map((dot,i)=>({...dot,member:i%n}));
}
