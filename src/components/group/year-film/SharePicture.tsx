import * as Dialog from '@radix-ui/react-dialog';
import { ImageDown,Share2,X } from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {makePoster,type Poster} from './sharePoster';
import {captureFilmFrame} from './captureFilmFrame';

export type ScenePoster = {kind:'flight'|'smile'|'dinner';name:string;year:string;scene:HTMLElement};

export function SharePicture({snapshot,label,onChange}:{snapshot:()=>Poster|ScenePoster;label:string;onChange?:(v:boolean)=>void}){
 const [open,setOpen]=useState(false),[picture,setPicture]=useState<(Awaited<ReturnType<typeof makePoster>>&{url:string})|null>(null),[error,setError]=useState('');
 const seq=useRef(0),urlRef=useRef('');
 function release(){seq.current++;if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current='';}}
 useEffect(()=>()=>release(),[]);
 async function create(){
  release();const turn=seq.current;setPicture(null);setError('');
  try{
   // Take the frame before the preview pauses playback or moves focus.
   const source=snapshot();const frame='scene' in source?captureFilmFrame(source):()=>makePoster(source);
   setOpen(true);onChange?.(true);
   const poster=await frame();if(turn!==seq.current)return;urlRef.current=URL.createObjectURL(poster.file);setPicture({...poster,url:urlRef.current});
  }
  catch{if(turn===seq.current){setOpen(true);setError('这次没有生成图片，可以再试一次。');}}
 }
 function close(){setOpen(false);release();setPicture(null);onChange?.(false);}
 const shareable=!!picture&&typeof navigator.canShare==='function'&&navigator.canShare({files:[picture.file]});
 return <><button type="button" className="ad-inline pa-export" aria-label={label} title={label} onClick={e=>{e.stopPropagation();void create();}}><ImageDown size={17}/><span>保存图片</span></button>
 <Dialog.Root open={open} onOpenChange={v=>{if(!v)close();}}><Dialog.Portal><Dialog.Overlay className="pa-export-shade"/><Dialog.Content className="yf-dialog pa-export-dialog" aria-describedby={undefined}
 onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')e.stopPropagation();}}>
 <Dialog.Close className="yf-x yf-dismiss" aria-label="关闭图片预览"><X size={18}/></Dialog.Close><Dialog.Title>{label}</Dialog.Title>
 {picture?<><img className="pa-poster-preview" src={picture.url} alt={label+'，可长按保存'}/><div className="pa-file-actions"><a download={picture.file.name} href={picture.url}>下载 PNG</a>{shareable&&<button onClick={async()=>{try{await navigator.share({files:[picture.file]});}catch(e){if((e as Error).name!=='AbortError')setError('系统分享未完成，仍可下载或长按保存。');}}}><Share2 size={14}/>系统分享</button>}</div><small>{picture.width} × {picture.height} · 手机也可以长按图片保存</small></>:!error?<p role="status">正在绘制分享图…</p>:<button className="ad-inline" onClick={create}>重新生成</button>}
 {error&&<p role="alert">{error}</p>}</Dialog.Content></Dialog.Portal></Dialog.Root></>;
}
