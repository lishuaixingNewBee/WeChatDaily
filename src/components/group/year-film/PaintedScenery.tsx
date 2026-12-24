import {PaperCity,type CityScene} from './PaperCity';
type World='square'|'detective'|'city'|'ball'|'post'|'stream'|'wishes';
const scenes:Record<World,CityScene>={square:'cover',detective:'street',city:'station',ball:'roof',post:'street',stream:'station',wishes:'roof'};
export function PaintedScenery({world,hour}:{world:World;hour?:number}){
 return <div className={'painted-set paint-'+world} aria-hidden="true"><PaperCity scene={scenes[world]} hour={hour} post={world==='post'}/></div>;
}
// The mailbox itself is a control; the envelope lifts when a new card is drawn.
export function MailboxArt(){return <svg viewBox="0 0 310 126" className="postbox-art" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
 <ellipse cx="158" cy="119" rx="109" ry="6" fill="#607d7b" opacity=".38"/>
 <path fill="#795746" d="M121 75h16v43h-16zm63-3h14v45h-14z"/><path fill="#d0a477" d="M124 77h5v40h-5zm62-2h4v41h-4z"/>
 <path d="M94 81V46q0-22 24-25l78-3q23 0 24 26v36l-98 10z" fill="#8d433e" stroke="#5b453d" strokeWidth="2"/><path d="M96 47q0-23 24-24l70-4q-18 7-17 27v31l-77 7z" fill="#c86952"/><path d="M99 40q5-19 23-19l72-4q10-1 16 10l-20-3-67 6-15 8z" fill="#e7e4ce"/>
 <path d="m111 49 48-3v7l-48 4z" fill="#593d37"/><path d="m112 56 46-4" stroke="#e9a37c" strokeWidth="2"/>
 <g className="post-envelope"><path d="m119 49-3-18 28-7 4 21z" fill="#fff0c7" stroke="#b98c63"/><path d="m117 32 16 6 12-13" fill="none" stroke="#bc7a59" strokeWidth="1.5"/></g>
 <path fill="#eed29c" d="m111 63 48-5v3l-48 6z"/><path d="M203 52V26l22-1-4 7 5 5-23 1" fill="#e7bd76" stroke="#734d3d" strokeWidth="2"/>
 <g fill="#faf0d7"><path d="m82 119 10-5 15 3 4 4H80zm115-4 10-3 17 4 5 4h-35z"/></g>
 </svg>;}
