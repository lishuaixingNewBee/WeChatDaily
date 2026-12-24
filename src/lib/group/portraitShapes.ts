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
type SmilePart = 'outline' | 'eye' | 'mouth' | 'year';
type SmileDot = Dot & { part: SmilePart };

export function smilePortraits(n: number): SmileDot[] {
  if (!n) return [];
  const total = Math.max(150, n);
  const digits = Math.max(inkCells.length, Math.round(total * .33));
  const face = total - digits;
  const eyes = Math.round(face * .086);
  const mouth = Math.round(face * .23);
  const outline = face - 2 * eyes - mouth;
  const result: SmileDot[] = [];

  // Portraits trace the strokes themselves. Larger rosters fill parallel
  // tracks rather than piling on top of the same few positions.
  function stroke(part: SmilePart, count: number, length: number, depth: number,
    point: (t: number, offset: number) => [number, number]) {
    const rows = Math.max(1, Math.round(Math.sqrt(count * depth / length)));
    for (let row = 0; row < rows; row++) {
      const items = Math.floor((row + 1) * count / rows) - Math.floor(row * count / rows);
      const size = Math.min(length / items * (part === 'outline' ? .99 : .94), depth / rows * .95);
      for (let i = 0; i < items; i++) {
        const [x, y] = point((i + (row % 2 ? .72 : .5)) / items, ((row + .5) / rows - .5) * depth);
        result.push({ x, y, size, part, member: result.length % n });
      }
    }
  }
  stroke('outline', outline, 233, 8, (t, offset) => {
    const a = Math.PI * 2 * t;
    return [50 + (37 + offset) * Math.cos(a), 41 + (37 + offset) * Math.sin(a)];
  });
  for (const cx of [35.5, 64.5]) {
    stroke('eye', eyes, 20, 6, (t, offset) => [cx + (t - .5) * 18, 35 - 6.5 * Math.sin(Math.PI * t) + offset]);
  }
  stroke('mouth', mouth, 54, 8, (t, offset) => [26 + t * 48, 48 + 16 * Math.sin(Math.PI * t) + offset]);
  return result.concat(yearPortraits(digits).map((p, i) => ({
    x: 3 + p.x * 3.76, y: 81 + p.y * 3.95, size: p.size * 3.79, part: 'year', member: (face + i) % n,
  })));
}

// Choose the emptiest of several random spots among nearby neighbours. This
// avoids both neat rows and accidental piles without a quadratic whole-cast scan.
export function scatterFrames(dots:Dot[],seed:number){
 const n=dots.length;if(!n)return [];
 let state=seed>>>0;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const pitch=Math.min(20,Math.sqrt(90*104/n)),buckets=new Map<number,{x:number;y:number}[]>(),stride=Math.ceil(100/pitch)+8;
 const bucket=(x:number,y:number)=>Math.floor(x/pitch)+Math.floor(y/pitch)*stride;
 return dots.map(d=>{
   let x=0,y=0,score=-1;
   for(let j=0;j<10;j++){
     const cx=5+rand()*90,cy=7+rand()*104,key=bucket(cx,cy);let nearest=4*pitch*pitch;
     for(let ix=-2;ix<=2;ix++)for(let iy=-2;iy<=2;iy++){
       for(const p of buckets.get(key+ix+iy*stride)??[])nearest=Math.min(nearest,(p.x-cx)**2+(p.y-cy)**2);
     }
     const rank=nearest*(Math.hypot(d.x-cx,d.y-cy)<10?.12:1);
     if(rank>score){score=rank;x=cx;y=cy;}
   }
   const key=bucket(x,y),pts=buckets.get(key)??[];pts.push({x,y});buckets.set(key,pts);
   const dx=d.x-x,dy=d.y-y,bend=(rand()-.5)*.55;
   return {x,y,mx:Math.min(96,Math.max(4,x+dx*.52-dy*bend)),my:Math.min(113,Math.max(4,y+dy*.52+dx*bend)),
     size:Math.min(pitch*(.50+.51*rand()),2*x,2*(100-x),2*y,2*(118-y)),angle:Math.round((rand()-.5)*51),delay:Math.round(rand()*360)};
 });
}
