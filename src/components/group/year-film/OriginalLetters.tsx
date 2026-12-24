import {originalLetters} from '@/lib/group/annualFilm';

export function OriginalLetters(){
 return <div className="keepsake-letters" aria-label="我们写给全体群友的两封信">
   {originalLetters.map(({title,text},i)=><article key={title}>
     <header><span>来信 0{i+1}</span><h3>{title}</h3><i aria-hidden="true">✦</i></header>
     <p>{text}</p>
   </article>)}
 </div>;
}
