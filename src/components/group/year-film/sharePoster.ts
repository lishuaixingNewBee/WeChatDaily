import type {FilmMember} from '@/lib/group/annualFilm';
import type {Dot} from '@/lib/group/portraitShapes';

type Base={name:string;year:string};
export type Poster=Base & ({kind:'tree';art:string;members:FilmMember[];dots:Dot[]}|{kind:'wishes';lines:string[];art:string});
const W=1080,H=1440;
const gold='#e8c685', cream='#fff2d1';
function image(src:string):Promise<HTMLImageElement|null>{
 return new Promise(resolve=>{const im=new Image();im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';
  const finish=(ok:boolean)=>{clearTimeout(t);im.onload=null;im.onerror=null;resolve(ok&&im.naturalWidth>0?im:null);};
  const t=setTimeout(()=>finish(false),3200);im.onload=()=>finish(true);im.onerror=()=>finish(false);im.src=src;});
}
function safePicture(im:HTMLImageElement|null){
 if(!im)return null;
 try{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');if(!ctx)return null;
  const s=Math.min(im.naturalWidth,im.naturalHeight);
  ctx.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,128,128);ctx.getImageData(0,0,1,1);return c;
 }catch{return null;}
}
function wrap(c:CanvasRenderingContext2D,s:string,width:number){const res:string[]=[];let line='';
 for(const ch of s){if(ch==='\n'||(line&&c.measureText(line+ch).width>width)){res.push(line);line='';}if(ch!=='\n')line+=ch;}if(line)res.push(line);return res;}
function circle(c:CanvasRenderingContext2D,x:number,y:number,r:number){c.beginPath();c.arc(x,y,r,0,Math.PI*2);}
export async function makePoster(p:Poster){
 const {drawImageExportFooter,imageExportFooterHeight}=await import('../imageExportFooter');
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H+imageExportFooterHeight(W);const c=canvas.getContext('2d');
 if(!c)throw Error('无法创建图片');
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,p.kind==='tree'?'#143832':'#202c40');bg.addColorStop(.65,'#234c48');bg.addColorStop(1,'#47705c');c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let i=0;i<205;i++){const x=(i*673+34)%W,y=(i*467+48)%H;c.fillStyle=i%4===0?'#f7efcbaf':'#b8d4c760';circle(c,x,y,1+i%3);c.fill();}
 c.strokeStyle='#c4b8878f';c.lineWidth=1.3;c.strokeRect(36,36,W-72,H-72);
 c.fillStyle=gold;c.font='600 23px sans-serif';c.fillText(p.kind==='tree'?'NOËL   /   群友圣诞树':'NEW YEAR   /   群友祝福放映室',72,103);
 c.fillStyle=cream;c.font='bold 70px serif';let names=wrap(c,p.name,W-144);
 if(names.length>2){c.font='bold 50px serif';names=wrap(c,p.name,W-144);}
 if(names.length>2){names=names.slice(0,2);names[1]=names[1].slice(0,-1)+'…';}
 names.forEach((n,i)=>c.fillText(n,72,204+i*67));const head=220+67*(names.length-1);
 c.font='31px serif';c.fillStyle=gold;c.fillText((p.year?p.year+' · ':'')+'年度总结',74,head+44);
 if(p.kind==='tree'){
  const side=940,ox=(W-side)/2,oy=Math.min(350,head+82);
  const sources=[...new Set(p.dots.map(d=>p.members[d.member].avatar).filter((x):x is string=>!!x))];
  const artUrl=URL.createObjectURL(new Blob([p.art],{type:'image/svg+xml;charset=utf-8'}));
  let art;const pics=new Map<string,HTMLCanvasElement|null>();
  try{[art]=await Promise.all([image(artUrl),Promise.all(sources.map(async src=>pics.set(src,safePicture(await image(src)))))]);}finally{URL.revokeObjectURL(artUrl);}
  if(!art)throw Error('圣诞树插画未加载');c.drawImage(art,ox,oy,side,side);
  for(const d of p.dots){const person=p.members[d.member],r=d.size/200*side,x=ox+d.x/100*side,y=oy+d.y/100*side,avatar=person.avatar&&pics.get(person.avatar);
   c.save();circle(c,x,y,r);c.shadowColor='#f8ca72';c.shadowBlur=12;c.fillStyle=gold;c.fill();c.shadowBlur=0;c.clip();
   if(avatar)c.drawImage(avatar,x-r,y-r,2*r,2*r);else{c.fillStyle='#8eae98';c.fillRect(x-r,y-r,2*r,2*r);c.fillStyle='#153f3b';c.font='bold '+r+'px sans-serif';c.textAlign='center';c.fillText(Array.from(person.name)[0]||'·',x,y+r*.32);}
   c.restore();circle(c,x,y,r);c.lineWidth=3;c.strokeStyle=gold;c.stroke();}
  c.fillStyle=cream;c.font='bold 44px serif';c.fillText('把我们挂上同一棵树。',72,1268);
 }else{
  const colors=[cream,'#f7bca8','#b5e5cc','#ffdc98','#d7cff9','#c0dcf6'];
  const decorURL=URL.createObjectURL(new Blob([p.art],{type:'image/svg+xml;charset=utf-8'}));
  try{const decor=await image(decorURL);if(decor){c.save();c.globalAlpha=.91;c.drawImage(decor,70,550,940,750);c.restore();}}finally{URL.revokeObjectURL(decorURL);}
  const top=head+96,slot=(1050-top)/Math.max(1,p.lines.length);
  // Each message gets its own printed panel, including the two unabridged letters.
  p.lines.forEach((s,i)=>{
   const x=i%2?145:75,y=top+i*slot,maxWidth=860;let size=37,rows:string[]=[];
   do{c.font='600 '+size+'px sans-serif';rows=wrap(c,s,maxWidth-48);
     if(rows.length*size*1.32+32<=slot-14||size<=19)break;size-=1;
   }while(size>=19);
   const w=Math.min(maxWidth,Math.max(215,...rows.map(t=>c.measureText(t).width+48))),h=rows.length*size*1.32+25;
   c.save();c.translate(x,y);c.fillStyle='#142e32';c.fillRect(6,7,w,h);c.fillStyle=colors[i%colors.length];c.fillRect(0,0,w,h);
   c.strokeStyle='#203337';c.lineWidth=4;c.strokeRect(0,0,w,h);c.fillStyle='#29443c';c.fillRect(0,0,7,h);
   c.fillStyle='#1d332e';rows.forEach((t,j)=>c.fillText(t,24,10+size+j*size*1.32));c.restore();
  });
 }
 c.strokeStyle='#c7b37c';c.beginPath();c.moveTo(72,1317);c.lineTo(1008,1317);c.stroke();
 c.fillStyle=cream;c.font='24px sans-serif';c.fillText(p.kind==='tree'?'全群 '+p.members.length+' 位群友 · 圣诞留影':'来自我们 · 写给全体群友',72,1370);
 c.font='20px monospace';c.textAlign='right';c.fillStyle=gold;c.fillText('WECHAT DAILY',1008,1370);
 await drawImageExportFooter(c,H);
 const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('图片生成失败')),'image/png'));
 const title=(p.name+'-'+p.year+'-'+(p.kind==='tree'?'群友圣诞树':'全群祝福')).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_');
 return {file:new File([blob],title+'.png',{type:'image/png'}),width:canvas.width,height:canvas.height};
}
