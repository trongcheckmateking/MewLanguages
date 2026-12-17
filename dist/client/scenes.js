// Original vector art. All motion respects the system's reduced-motion preference.
const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
export const mascot =
  () => `<svg class="moon-cove" aria-hidden="true" viewBox="0 0 600 270" preserveAspectRatio="xMaxYMid slice">
<defs>
 <linearGradient id="cove" x1=".4" y1="0" x2=".5" y2=".9"><stop stop-color="#102b34"/><stop offset=".53" stop-color="#195557"/><stop offset="1" stop-color="#38a08d"/></linearGradient>
 <linearGradient id="ears" x1=".1" x2=".8" y2="1"><stop stop-color="#fffef6"/><stop offset=".66" stop-color="#fff5dd"/><stop offset="1" stop-color="#cfdfcb"/></linearGradient>
 <linearGradient id="phones" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#8df5d0"/><stop offset="1" stop-color="#24aa88"/></linearGradient>
 <linearGradient id="page" x2="0" y2="1"><stop stop-color="#fffadc"/><stop offset="1" stop-color="#cfe1be"/></linearGradient>
 <linearGradient id="book" x2=".3" y2="1"><stop stop-color="#5ae8ba"/><stop offset="1" stop-color="#18937d"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#f8eaa0" stop-opacity=".62"/><stop offset="1" stop-color="#a2d89d" stop-opacity="0"/></radialGradient>
 <path id="pine" d="M0 0l-5 15 2-1-6 12 5-2-8 14 10-2-1 9h6l-1-9 10 2-8-14 5 2-6-12 2 1Z"/>
 <g id="earphone" stroke="#122f30" stroke-width="3.5">
  <rect x="-14" y="-29" width="28" height="59" rx="12" fill="#0f5f56"/>
  <rect x="-23" y="-26" width="25" height="51" rx="11" fill="url(#phones)"/>
  <path d="M-18 8V-13q0-6 6-7" stroke="#c0ffe2" stroke-width="3" fill="none" stroke-linecap="round"/>
 </g>
</defs>
<rect width="600" height="270" fill="url(#cove)"/>
<circle cx="492" cy="75" r="124" fill="url(#halo)"/>
<circle cx="492" cy="75" r="39" fill="#fff2bb"/>
<path d="M439 77h59m-70 7h25m43-16h70m-40-7h55" fill="none" stroke="#ffe3a3" stroke-width="1.5" opacity=".75" stroke-linecap="round"/>
<g fill="#edffe9">${times(68, (i) => `<circle class="spark-${i % 4}" cx="${(i * 167 + 9) % 592}" cy="${(i * i * 67 + 29 * i) % 129}" r="${(0.48 + ((i * 7) % 12) * 0.08).toFixed(2)}" opacity="${0.45 + (i % 5) * 0.1}"/>`)}</g>
<path d="M125 78Q174 48 235 36M340 27l37-12" stroke="#beffe4" stroke-linecap="round" opacity=".46" fill="none"/>
<path d="M0 163L66 118 104 138 147 97 209 148 265 107 320 152 368 113 409 130 448 100 475 119 523 80 550 99 580 74 600 92V270H0Z" fill="#347873"/>
<path d="M475 119l48-39 27 19-34-8-6 10-8 1zM147 97l62 51-53-28-9-10-21 8z" fill="#7db4a0" opacity=".7"/>
<path d="M0 136Q90 195 145 152T304 160Q415 203 534 115L600 87V231H0Z" fill="#185354"/>
<g fill="#185354">${times(32, (i) => `<use href="#pine" transform="translate(${440 + i * 6},${158 - i * 2 - ((i * i * 4) % 22)}) scale(${0.34 + (i % 5) * 0.12})"/>`)}</g>
<path fill="#389080" d="M163 170H580L600 247H140Z"/>
<path d="M445 175h84m-42 5h70m-115 6h30m-44 4h84m-28 8h47m-96 7h56m-325-15h72m-21 5h42" stroke="#aadbb0" stroke-width="2.5" opacity=".64" stroke-linecap="round"/>
<path d="M0 152Q124 160 255 225L420 232Q522 194 600 177V270H0Z" fill="#0b3738"/>
<g fill="#0b3738">${times(18, (i) => `<use href="#pine" transform="translate(${93 + i * 10},${117 + 3 * i - ((i * 41) % 34)}) scale(${1.25 + (i % 4) * 0.28})"/>`)}
${times(12, (i) => `<use href="#pine" transform="translate(${484 + i * 12},${170 - 5 * i - ((i * i * 35) % 42)}) scale(${1.12 + (i % 5) * 0.275})"/>`)}</g>
<path d="M130 262Q220 213 346 223T600 214V270H130" fill="#0b272a"/>
<path d="M223 240Q350 216 509 242Q396 276 223 240" fill="#061e20" opacity=".85"/>
<g transform="translate(345 133)" stroke="#132e30" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M39 88Q92 108 108 77C123 45 151 63 137 91Q117 126 47 113" fill="url(#ears)"/>
<path d="M125 65Q138 72 138 83" stroke="#99ae9d" stroke-width="6" fill="none"/>
<path fill="url(#ears)" d="M-48 17Q-74 34-64 100Q-32 117 51 102Q77 55 46 16Z"/>
<g class="mew-head">
<path fill="none" stroke-width="17" d="M-92-6C-94-132 94-132 92-6"/>
<path fill="none" stroke="url(#phones)" stroke-width="10" d="M-92-6C-94-132 94-132 92-6"/>
<path fill="url(#ears)" d="M-84-8L-79-77Q-78-89-67-82L-30-58Q-1-65 30-58L67-82Q78-89 79-77L84-8C100 37 59 54 0 54S-100 37-84-8Z"/>
<path d="M-71-68L-47-51Q-61-45-73-34ZM71-68L47-51Q61-45 73-34Z" fill="#f7baab" stroke="none"/>
<path d="M-14-57l5 12m10-13 1 13m14-12-4 10" stroke="#d5d7be" stroke-width="6"/>
<use href="#earphone" transform="translate(-81 0) rotate(-6)"/><use href="#earphone" transform="translate(81 0) scale(-1 1) rotate(-6)"/>
<g stroke="none" fill="#f5b0a2"><ellipse cx="-43" cy="17" rx="12" ry="5.5"/><ellipse cx="43" cy="17" rx="12" ry="5.5"/></g>
<g fill="#143234" stroke="none" class="mew-blink"><ellipse cx="-29" cy="4" rx="6.1" ry="9.5"/><ellipse cx="29" cy="4" rx="6.1" ry="9.5"/><circle fill="white" cx="-30" cy="1" r="2.2"/><circle fill="white" cx="28" cy="1" r="2.2"/></g>
<path fill="none" stroke-width="3.3" d="M-10 16q4 7 10 0 6 7 10 0"/>
<path fill="#173335" stroke-width="2" d="M-3 10q3-2 6 0l-3 3Z"/>
<path stroke-width="2.5" d="M-59 10l-20-4m20 13-22 4m140-13 20-4M59 19l22 4"/>
</g>
<path fill="url(#page)" d="M-93 26Q-37 14 0 43Q37 14 93 26L74 95H-74Z"/>
<path fill="none" stroke-width="1.5" stroke="#b5b994" d="M-91 32Q-37 22 0 47Q37 22 91 32"/>
<path fill="url(#book)" d="M0 48Q-42 26-102 33L-81 105Q-34 100 0 114Q34 100 81 105L102 33Q42 26 0 48Z"/>
<path fill="none" stroke-width="2" stroke="#a2f5d8" d="M-96 37Q-50 31-5 51M5 51Q50 31 96 37"/>
<path d="M0 50V111" fill="none" stroke="#126654"/>
<path d="M38 64l7 3 7-6 6 4 8-4-2 13Q52 87 39 76Z" fill="#c1ffe4" stroke="none"/>
<path fill="url(#ears)" d="M-94 55q-21 8-3 32t30-1q11-15-7-27-9-7-20-4ZM94 55q21 8 3 32T67 86q-11-15 7-27 9-7 20-4Z"/>
<path d="M-81 62l-6 5m16 3-9 5M81 62l6 5m-16 3 9 5" stroke-width="2" fill="none" stroke="#93a997"/>
</g>
<g transform="translate(521 197)" stroke="#0c2725" stroke-width="3">
<path d="M16 10q23-4 23 9t-21 13" stroke="#ffa85e" stroke-width="7" fill="none"/>
<path d="M-21 3h43v23q0 14-12 14h-20q-11 0-11-14Z" fill="#e18c48"/>
<ellipse rx="22" ry="6" cy="4" fill="#633937" stroke="#ffc884"/>
<path d="M-10 10v16" stroke="#ffd59b" stroke-linecap="round"/>
<path class="steam" d="M-6-6q7-7 1-14t2-14M6-7q8-7 2-14" fill="none" stroke="#eaffde" opacity=".55" stroke-width="2" stroke-linecap="round"/>
</g>
<g fill="#1e6257">${times(8, (i) => `<ellipse rx="7" ry="25" cx="0" cy="-20" transform="translate(${170 + i * 7} 255) rotate(${-65 + i * 17})"/>`)}${times(7, (i) => `<ellipse rx="7" ry="30" cx="0" cy="-23" transform="translate(${565 + i * 6} 259) rotate(${-61 + i * 19})"/>`)}</g>
</svg>`;

export function chessScape() {
  return `<svg class="print" viewBox="0 0 300 160" aria-hidden="true">
 <defs><linearGradient id="ivory" x2=".83" y2=".23"><stop stop-color="#bc95cc"/><stop offset=".46" stop-color="#ebd6e7"/><stop offset="1" stop-color="#fff5dd"/></linearGradient>
 <g id="pawn"><path d="M-6-42Q-4-24-18-12H18Q4-24 6-42Q15-43 14-47H-14Q-15-43-6-42Z"/><circle cy="-57" r="12"/><path d="M-16-14H16L22-5V0H-22V-5Z"/></g></defs>
 <circle cx="108" cy="65" r="48" fill="#f9d7ac" opacity=".9"/>
 <path d="M0 69L41 50 72 85 102 78 144 97 200 57 246 75 300 34V130H0Z" fill="#8570b7"/>
 <path d="M0 82L45 94 83 80 164 114 234 94 300 59V157H0Z" fill="#63549b"/>
 <path d="M0 120H300V160H0Z" fill="#3e3466"/>
 ${times(4, (i) =>
   times(14, (j) => {
     const x = (j - 7) * 24,
       t = i / 4;
     const y = [120, 126, 134, 145, 160];
     return (j + i) % 2
       ? ''
       : `<path d="M${150 + x * (0.76 + t)} ${y[i]}h${24 * (0.76 + t)}L${150 + (x + 24) * (1.01 + t)} ${y[i + 1]}H${150 + x * (1.01 + t)}Z" fill="#ab9bd4"/>`;
   }),
 )}
 <g fill="#433858"><use href="#pawn" transform="translate(48 124) scale(.66)"/><use href="#pawn" transform="translate(250 124) scale(.77)"/></g>
 <use href="#pawn" fill="url(#ivory)" transform="translate(202 131) scale(1.08)"/>
 <g transform="translate(132 136)"><ellipse cy="2" rx="52" ry="6" opacity=".27"/>
 <path d="M-36-17Q-29-39-9-58L-27-51-49-56-54-68-31-96-32-115-16-109-6-120 0-109C42-106 44-53 35-17Z" fill="#57447c"/>
 <path d="M-26-19Q-25-32 0-58L3-72Q-10-58-30-55L-49-59-51-68-25-96-28-110-15-105-7-114-5-103Q29-95 27-19Z" fill="url(#ivory)"/>
 <path d="M3-98Q31-82 25-22H14Q25-57 3-98ZM-47-62L-36-64-43-59Z" fill="#a989bd"/>
 <path d="M-23-88L-13-90Q-14-81-23-85" fill="#443461"/><path d="M-35-20H36L43-8V0H-45V-8Z" fill="url(#ivory)"/>
 <path d="M-34-15H35M-41-6H40" stroke="#9472a5" stroke-width="2"/></g></svg>`;
}
