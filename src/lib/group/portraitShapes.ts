// All coordinates are in artboard units, independent of viewport and image size.
export type Dot={x:number;y:number;size:number;member:number};
function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const deck = [...values];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Portraits go through the real roster once before recycling anyone.
export function fillAvatarSlots(people: readonly number[], slots: number, random = Math.random) {
  const result = people.slice(0, slots);
  if (!people.length) return result;
  while (result.length < slots) {
    const deck = shuffle(people, random);
    if (deck.length > 1 && deck[0] === result[result.length - 1]) [deck[0], deck[1]] = [deck[1], deck[0]];
    result.push(...deck.slice(0, slots - result.length));
  }
  return result;
}

export const avatarRoster = (count: number) => Array.from({ length: count }, (_, i) => i);
export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export const portraitThemes = [
  { shape: 'smile', title: '人都到齐，笑一个！', tint: '#f6c96b' },
  { shape: '脱单', title: '2027，全部脱单', tint: '#ffb4c1' },
  { shape: '发财', title: '2027，一起发财', tint: '#ffdc86' },
  { shape: '大睡', title: '2027，继续睡大觉', tint: '#cbb8ff' },
  { shape: '开心', title: '2027，天天开心', tint: '#a8edd5' },
] as const;
export type PortraitTheme = typeof portraitThemes[number];
export function drawPortraitThemes(previous?: PortraitTheme, random = Math.random) {
  const deck = shuffle(portraitThemes, random);
  if (deck[0] === previous) [deck[0], deck[1]] = [deck[1], deck[0]];
  return deck;
}

// Each row is a 16-pixel mask. Only ink cells receive an avatar.
const wordInk = {
  脱: '0084 3c8c 24c8 2458 25fe 3d06 2506 2506 25fe 7c58 6458 44d8 4498 449b 459a 5f0e',
  单: '0810 0c10 0420 3ffc 318c 318c 3ffc 318c 318c 3ffc 0180 0180 7ffe 0180 0180 0180',
  发: '0100 1918 110c 3100 3ffe 0300 0200 07f8 0618 0f18 1930 18e0 30e0 61f0 0f1e 0c06',
  财: '0008 7e08 4208 420c 4bfe 4a18 4a18 4a18 4a38 5a28 5a48 52c8 1d88 3408 6208 4038',
  大: '0180 0180 0180 0180 0180 7ffe 0180 03c0 03c0 0240 0660 0430 0c18 381c 700e 4002',
  睡: '000c 7ff8 4c20 4c20 4ffe 7d24 4d24 4ffe 7d24 4d24 4d24 4ffe 7c20 4020 07fe 0000',
  开: '7ffe 0430 0430 0430 0430 0430 7ffe 0c30 0c30 0c30 0830 1830 3030 6030 4030 0000',
  心: '0000 0780 01c0 0060 0000 0400 0408 240c 2404 2406 6402 4402 441a 0410 0410 07f0',
};
const glyph:Record<string,string[]>={
  '2':['01110','10001','00001','00010','00100','01000','11111'],
  '0':['01110','10001','10001','10001','10001','10001','01110'],
  '7':['11111','00001','00010','00010','00100','00100','00100'],
};
export const posterYear='2027';
export const inkCells=[...posterYear].flatMap((d,k)=>glyph[d].flatMap((row,y)=>
  [...row].flatMap((pixel,x)=>pixel==='1'?[{x:1+6*k+x,y:1+y,digit:k}]:[])));
function fillInk(cells: {x:number;y:number}[], total: number): Omit<Dot, 'member'>[] {
  return cells.flatMap((cell,k)=>{
    const start=Math.floor(k*total/cells.length), count=Math.floor((k+1)*total/cells.length)-start;
    const cols=Math.ceil(Math.sqrt(count)), rows=Math.ceil(count/cols);
    return Array.from({length:count},(_,i)=>{
      const row=Math.floor(i/cols), inRow=Math.min(cols,count-row*cols);
      return {x:cell.x+.5+(i%cols-(inRow-1)/2)/cols,y:cell.y+.5+(row-(rows-1)/2)/cols,
        size:.98/cols};
    });
  });
}
// Every ink cell is filled. Above that minimum, every person appears exactly once.
export function yearPortraits(n:number,random=Math.random):Dot[]{
  if(!n)return [];
  const total=Math.max(n,inkCells.length), slots=fillAvatarSlots(avatarRoster(n),total,random);
  return fillInk(inkCells,total).map((dot,i)=>({...dot,member:slots[i]}));
}
export const TREE_SLOTS=21;
export function treePortraits(n:number,offset:number,random=Math.random):Dot[]{
  if(!n)return [];
  const slots=fillAvatarSlots(avatarRoster(Math.min(n,TREE_SLOTS)).map(i=>(offset+i)%n),TREE_SLOTS,random);
  return Array.from({length:6},(_,r)=>Array.from({length:r+1},(_,j)=>({
    x:41+(j-r/2)*10.7,y:22+r*10.65+(r?2.6*Math.sin(Math.PI*j/r):0),size:8.8,member:slots[r*(r+1)/2+j],
  }))).flat();
}
export const FLIGHT_LANES=6, FLIGHT_LAP=7600;
export const FLIGHT_CAPACITY=FLIGHT_LANES*2;
export const flightPeriod=(row:number)=>FLIGHT_LAP*(1+(.035*(row%3)));
export function flyerIndex(n:number,slot:number,lap:number){return (slot+lap*Math.min(n,FLIGHT_CAPACITY))%n;}
type PortraitPart = 'outline' | 'eye' | 'mouth' | 'word' | 'year';
type PortraitDot = Dot & { part: PortraitPart };

function facePortraits(face: number): Omit<PortraitDot,'member'>[] {
  const eyes = Math.round(face * .086);
  const mouth = Math.round(face * .23);
  const outline = face - 2 * eyes - mouth;
  const result: Omit<PortraitDot,'member'>[] = [];

  // Portraits trace the strokes themselves. Larger rosters fill parallel
  // tracks rather than piling on top of the same few positions.
  function stroke(part: PortraitPart, count: number, length: number, depth: number,
    point: (t: number, offset: number) => [number, number]) {
    const rows = Math.max(1, Math.round(Math.sqrt(count * depth / length)));
    for (let row = 0; row < rows; row++) {
      const items = Math.floor((row + 1) * count / rows) - Math.floor(row * count / rows);
      const size = Math.min(length / items * (part === 'outline' ? .99 : .94), depth / rows * .95);
      for (let i = 0; i < items; i++) {
        const [x, y] = point((i + (row % 2 ? .72 : .5)) / items, ((row + .5) / rows - .5) * depth);
        result.push({ x, y, size, part });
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
  return result;
}

export function themePortraits(n: number, shape: PortraitTheme['shape'], random = Math.random): PortraitDot[] {
  if (!n) return [];
  const cells = shape === 'smile' ? [] : [...shape].flatMap((char,k)=>
    wordInk[char as keyof typeof wordInk].split(' ').flatMap((row,y)=>{
      const bits = parseInt(row,16);
      return avatarRoster(16).flatMap(x=>bits & (0x8000 >> x) ? [{x:18*k+x,y}] : []);
    }));
  const total = Math.max(n, 150, cells.length + inkCells.length);
  const digits = Math.min(total - cells.length, Math.max(inkCells.length, Math.round(total * (cells.length ? .26 : .33))));
  const main = cells.length
    ? fillInk(cells,total-digits).map(p=>({x:6.65+p.x*2.55,y:20+p.y*2.55,size:p.size*2.55,part:'word' as const}))
    : facePortraits(total-digits);
  const slots = fillAvatarSlots(avatarRoster(n),total,random);
  return main.concat(fillInk(inkCells,digits).map(p=>({
    x: 3 + p.x * 3.76, y: (cells.length ? 73 : 81) + p.y * 3.95, size: p.size * 3.79, part: 'year',
  }))).map((dot,i)=>({...dot,member:slots[i]}));
}

// Choose the emptiest of several random spots among nearby neighbours. This
// avoids both neat rows and accidental piles without a quadratic whole-cast scan.
export function scatterFrames(dots:Dot[],seed:number){
 const n=dots.length;if(!n)return [];
 const rand=seededRandom(seed);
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
