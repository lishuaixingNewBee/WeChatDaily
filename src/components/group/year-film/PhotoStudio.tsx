import { useId } from 'react';

// Decorative cut-paper set. The portraits and the year are rendered separately.
export function PhotoStudio() {
  const id = 'photo' + useId().replace(/[^a-z0-9]/gi, '');
  const paint = (name: string) => `url(#${id}-${name})`;
  return <div className="painted-set photo-studio" aria-hidden="true">
    <svg width="100%" height="100%" viewBox="0 0 480 720" preserveAspectRatio="none">
      <defs>
        <radialGradient id={id+'-wall'} cx=".48" cy=".36" r=".72" gradientTransform="translate(0 -.13) scale(1 1.3)">
          <stop stopColor="#345953"/><stop offset=".67" stopColor="#213f3e"/><stop offset="1" stopColor="#142b30"/>
        </radialGradient>
        <radialGradient id={id+'-glow'}>
          <stop stopColor="#f4c383" stopOpacity=".57"/><stop offset="1" stopColor="#e09e64" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id+'-glass'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#556e7f"/><stop offset="1" stopColor="#284951"/>
        </linearGradient>
        <pattern id={id+'-grain'} width="21" height="17" patternUnits="userSpaceOnUse">
          <path d="m0 4 5-1m7 8 5-.5M3 15h3M18 3h1" stroke="#ebd3a6" strokeWidth=".55" opacity=".3"/>
          <path d="m11 4 3 1M1 10h3" stroke="#132b31" strokeWidth=".9" opacity=".5"/>
        </pattern>
        <clipPath id={id+'-pane'}><path d="M421 424V261Q422 222 472 213H480V424Z"/></clipPath>
      </defs>

      <path d="M0 0h480v720H0z" fill={paint('wall')}/>
      <path d="M0 91q56 37 105 9m276 9q46 14 99-20M0 500q60-4 102 7m286-3q42-9 92 2" fill="none" stroke="#9ca285" strokeWidth="1.3" opacity=".19"/>
      <path d="M0 531q102 17 212 10t268-12v10q-116 19-249 13T0 544Z" fill="#121e29" opacity=".47"/>
      <path d="M0 655 162 641l318 5v74H0z" fill="#1e3536"/>
      <path d="m0 678 166-35m66 77 4-78m95 78-34-71m171 69-94-69" fill="none" stroke="#776d60" opacity=".34" strokeWidth="2"/>
      <path d="m1 684 478-6m-479 24 480-3" fill="none" stroke="#947e64" opacity=".20"/>

      {/* The frosted window and velvet crop the set from opposite sides. */}
      <path d="M417 429V264q2-49 55-54h8v222Z" fill="#172629" stroke="#16262b" strokeWidth="8"/>
      <g clipPath={paint('pane')}>
        <path d="M416 204h71v228h-71z" fill={paint('glass')}/>
        <path d="m415 361 37-41 11 9 20-16v80h-68z" fill="#7e9594"/>
        <path d="m413 379 27-9 23 6 21-8v59h-71z" fill="#c4c8ac"/>
        <path d="m429 382 1-27 13-15 15 13v24z" fill="#a26854"/>
        <path d="m425 355 17-19 19 15-4 3-14-10-14 14z" fill="#e5d0ac"/>
        <path d="m435 358 8-2v9l-8 2zm13-3 5-1v7l-5 1z" fill="#eec882"/>
        <g fill="#ecdec0" opacity=".76">
          <circle cx="431" cy="265" r="1.8"/><circle cx="452" cy="251" r="1.4"/><circle cx="470" cy="266" r="1.8"/>
          <circle cx="438" cy="294" r="1.6"/><circle cx="471" cy="302" r="1.6"/><circle cx="454" cy="314" r="1.3"/>
          <circle cx="431" cy="323" r="1.2"/><circle cx="472" cy="360" r="1.4"/><circle cx="421" cy="386" r="1.3"/>
        </g>
        <path d="M455 221v208m-33-100 65-4" stroke="#493b39" strokeWidth="5"/>
        <path d="M421 420q23 1 66-14" fill="none" stroke="#f0e0bd" strokeOpacity=".56" strokeWidth="8"/>
      </g>
      <path d="M420 429V263q0-43 53-52h13m-71 212 67-4" fill="none" stroke="#ab8569" strokeWidth="4" opacity=".82"/>

      <path d="M0 0h89Q86 79 62 143T22 228q-6 17 7 54 0 70-29 116Z" fill="#794745"/>
      <path d="M0 0h65q-7 102-54 179h18q-12 31-13 65 18 76-16 130Z" fill="#5a383d"/>
      <path d="M36 0q-2 87-36 157M78 0Q65 145 15 221m1 22Q29 322 0 367" stroke="#a96a5d" strokeOpacity=".65" strokeWidth="2.4" fill="none"/>
      <path d="M0 231q12 5 29-8l2 7q-16 13-31 10Z" fill="#c59b64"/>
      <path d="m16 237 4 25 6 4 6-4-6-6-7-20" stroke="#d8b47a" strokeWidth="2" fill="none"/>
      <path d="M480 0h-63q3 51 20 105t43 80Z" fill="#614145"/>
      <path d="M471 0q-2 79 9 146M438 0q6 95 42 161" stroke="#a16a5b" strokeWidth="2" opacity=".56" fill="none"/>

      {/* Lamps hang at the edges; there are no lines or objects over the title. */}
      <path d="M44-10v60m33-61v96m328-99v65m39-61v92" stroke="#9f805e" strokeWidth="1.25"/>
      {[{x:44,y:55,r:15},{x:77,y:86,r:10},{x:405,y:52,r:14},{x:444,y:80,r:10}].map(({x,y,r}) =>
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r={r*3.3} fill={paint('glow')}/>
          <path d={`M${-r*.58} ${-r*.8}h${r*1.16}l${r*.45} ${r*.64}v${r*.75}l${-r*.45} ${r*.5}h${-r*1.16}l${-r*.45} ${-r*.5}v${-r*.75}Z`} fill="#c98a59" stroke="#684a3e" strokeWidth="1.2"/>
          <ellipse rx={r*.51} ry={r*.86} cy={r*.11} fill="#f4cf8f"/>
          <path d={`M${-r*.55} ${-r*.77}h${r*1.1}M${-r*.56} ${r*1.08}h${r*1.12}M0 ${r*1.13}v${r*.53}`} stroke="#6f5145" strokeWidth="1.5"/>
        </g>
      )}

      {/* The camera and stacked prints anchor the bottom of the composition. */}
      <ellipse cx="40" cy="686" rx="63" ry="13" fill="#14262b" opacity=".65"/>
      <g transform="translate(42 624) rotate(-6)" stroke="#273033" strokeWidth="2" strokeLinejoin="round">
        <path d="m-3 6-22 60h6L0 16l15 49h7L8 14Z" fill="#856354"/>
        <path d="m-32 12 54 2 18-8-59-1Z" fill="#d8aa70"/>
        <path d="M-27 6v-44l47 2 4 47Z" fill="#785149"/>
        <path d="m-27-38 18-10 48 5-19 7Z" fill="#b37c59"/>
        <path d="m20-36 19-7v42L24 11Z" fill="#5a4340"/>
        <path d="m-20-33 14 5 19-1v33L-20 0Z" fill="#473539"/>
        <path d="M-20-29-9-25l18-1M-20-23l11 4 18-1M-20-16l11 4 18-1M-20-9l11 4 18-1" fill="none" stroke="#af7764" opacity=".7"/>
        <ellipse cx="-18" cy="-13" rx="15" ry="18" fill="#b78859"/>
        <ellipse cx="-18" cy="-13" rx="11" ry="13" fill="#e7bb7d"/>
        <ellipse cx="-18" cy="-13" rx="7" ry="9" fill="#2b4650"/>
        <path d="M-22-16q1-5 5-4" stroke="#a5b3a7" strokeWidth="1.2" fill="none"/>
        <path d="m10-47 4-8 12 1 2 9Z" fill="#d2a470"/>
      </g>
      <g transform="translate(424 650)" stroke="#28343b" strokeWidth="1.8">
        <path d="m-12 28 56-12 20 45-61 12Z" fill="#8b5c50"/>
        <path d="m-18 20 56-12 10 13-59 13Z" fill="#c98e65"/>
        <path d="m-14 20 33-8 20 47-8 1-19-40-23 5Z" stroke="none" fill="#e2b775"/>
        <g transform="translate(-7 7) rotate(13)">
          <path d="M-20-22h43v51h-43z" fill="#dfc5a0"/>
          <path d="M-15-17h33v33h-33z" fill="#526f6d"/>
          <path d="m-15 12 10-13 7 5 5-8 11 13v7h-33z" stroke="none" fill="#a9b4a2"/>
          <circle cx="11" cy="-10" r="3.2" stroke="none" fill="#eccb8c"/>
        </g>
        <path d="M17 15q19-20 44-23m-30 10 2-12 9 4m-3 1 11 4 7-5" fill="none" stroke="#98a78e" strokeWidth="2.4"/>
        <g fill="#cb7865" stroke="none"><circle cx="56" cy="-8" r="3"/><circle cx="61" cy="-4" r="2.8"/><circle cx="63" cy="-12" r="2.7"/></g>
      </g>
      <path d="M0 0h480v720H0z" fill={paint('grain')} opacity=".67"/>
    </svg>
  </div>;
}
