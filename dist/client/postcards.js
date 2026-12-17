const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const sky = `<g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" opacity=".65"><path d="M128 56q4 0 6 4 1-4 6-4m-30 13q3-1 5 2 1-3 5-4m25-24q4-1 6 3 1-4 5-4"/></g><path fill="white" opacity=".57" d="M154 73q10 0 12-5 4-4 10 0 10-16 20 0 10-3 16 5ZM249 27q6-5 13-3 9-12 18 0 9-2 16 3Z"/>`;
const london = `<circle fill="#ffdb91" cx="226" cy="71" r="43"/><g fill="#94b9da">${repeat(16, (i) => `<rect x="${105 + i * 13}" y="${100 + Math.sin(i * 4) * 11}" width="16" height="44"/>`)}</g>
<g stroke="#6395ba" fill="none"><circle cx="159" cy="106" r="36" stroke-width="2"/>
${repeat(16, (i) => `<g transform="rotate(${i * 22.5} 159 106)"><path d="M159 106V70" stroke-width=".6"/><rect x="157" y="68" width="4" height="3" rx="1" fill="#447da7"/></g>`)}
<path d="M145 144 159 106 174 144" stroke-width="3"/></g>
<g transform="translate(190 0)">
<path fill="#37587a" d="M5 60 10 42H12L20 11 28 42H30L35 60Z"/><path stroke="#30496c" d="M20 5V26"/><rect x="11" y="39" width="18" height="9" fill="#d99554"/><rect x="8" y="47" width="24" height="3" fill="#345279"/>
<path fill="#e2a45f" d="M6 60H34V143H6Z"/><path fill="#996341" d="M26 60H34V143H26Z"/><path fill="#ffe09d" d="M4 58H36V62H4ZM4 82H36V86H4Z"/>
<circle cx="17" cy="72" r="9" stroke="#785637" stroke-width="2" fill="#fff2ca"/><path stroke="#4b453e" stroke-width="1.7" d="M17 65V72L22 74"/>
${repeat(5, (i) => `<path stroke="#815434" stroke-width="2.3" d="M${9 + i * 4} 90v48"/>`)}</g>
<path d="M224 145V103L230 94 237 102H255L261 89 269 102 278 85 285 103H300V145Z" fill="#996340"/><path d="M221 114H300V139H221Z" fill="#cb864b"/>
${repeat(12, (i) => `<rect x="${226 + i * 6}" y="117" width="3" height="12" fill="#694f47"/>`)}
<path d="M50 138H300V160H0Z" fill="#6da9cf"/><path d="M93 142Q119 128 143 143H148Q172 126 192 143H211Q235 127 258 143H262Q282 130 300 142V131H98Z" fill="#2f5770"/>
<path d="M126 148H164M158 154h72m15-4h28" stroke="white" opacity=".85" stroke-width="2"/>
<g transform="translate(132 115)"><rect width="38" height="17" rx="3" fill="#db5446"/><path d="M3 5H36M3 11H30" stroke="#ffe5b7" stroke-width="4" stroke-dasharray="6 2"/><circle cx="7" cy="17" r="2.6" fill="#212d41"/><circle cx="31" cy="17" r="2.6" fill="#212d41"/></g>`;
const beijing = `<circle fill="#ffbc7c" cx="217" cy="68" r="41"/>
<path d="M0 145Q51 112 78 120T142 90T215 76T300 54V164H0Z" fill="#e3b6a0"/><path d="M0 151Q68 141 109 116T192 98T300 72V164H0Z" fill="#b17867"/>
<path d="M45 148Q112 134 126 99T178 107T255 103T300 88V160H0Z" fill="#845555"/><path d="M0 159Q106 144 129 118Q162 111 180 135T282 118L300 115V160Z" fill="#623f45"/>
<g transform="translate(215 0)"><path stroke="#775235" stroke-width="2" d="M0 15V45"/><circle cy="21" r="4" fill="#d6913b"/>
${repeat(4, (i) => {
  const y = 25 + i * 24,
    w = 27 + i * 8;
  return `<g transform="translate(0 ${y})">
<path d="M-${w - 12} 16h${2 * w - 24}v25h-${2 * w - 24}Z" fill="#be4331"/>
${repeat(5, (k) => `<rect x="${((w - 13) * (k - 2)) / 2 - 2}" y="20" width="4" height="19" fill="#ffcb70"/>`)}
<path d="M-${w} 14 Q-${w - 8} 24 0 0 Q${w - 8} 24 ${w} 14 L${w - 8} 21H-${w - 8}Z" fill="#3e4148"/><path d="M-${w} 14Q-${w - 6} 20 0 18Q${w - 6} 20 ${w} 14" stroke="#ed9843" stroke-width="2.5" fill="none"/></g>`;
})}
<path d="M-56 138H56V143H-56ZM-68 146H68V153H-68Z" fill="#ffd698"/></g>
${repeat(19, (i) => `<circle cx="${65 + i * 14}" cy="${157 + Math.sin(3 * i) * 6 - (i > 14 ? 28 : 0)}" r="${9 + (i % 5) * 3}" fill="${['#a34137', '#da6941', '#863937'][i % 3]}"/>`)}
<path d="M52 160Q114 124 170 154T300 137V160Z" fill="#693d3b"/>`;
const kyoto = `<circle cx="241" cy="61" r="37" fill="#fb8987"/>
<path d="M56 133Q137 98 181 43H200Q244 98 300 112V160H56Z" fill="#8594be"/>
<path d="M181 43H200Q210 57 227 72L205 62 211 73 191 59 181 72 183 62 157 71Z" fill="#fffcf8"/>
<path d="M71 149Q123 102 175 110T248 96T300 84V160H30Z" fill="#5b7399"/>
<path d="M0 140Q118 104 212 120T300 97V160H0Z" fill="#465778"/>
<path d="M24 127H300V160H0Z" fill="#96b5ce"/><path d="M136 133h36m-8 16h42m-7-9h52m2 12h35" stroke="white" stroke-width="2" opacity=".65"/>
<g transform="translate(215 0)"><path d="M-29 73H-20L-22 141H-32ZM20 73H29L32 141H22Z" fill="#ba3f36"/><path d="M-39 68Q0 73 39 68L36 78Q0 82-36 78ZM-37 87H37V93H-37Z" fill="#e9573f"/>
<path d="M-44 63Q0 70 44 63L40 70Q0 77-40 70ZM-33 129H-21V142H-33ZM21 129H33V142H21Z" fill="#302f43"/><path d="M-5 76H5V92H-5Z" stroke="#ffa253" stroke-width="2" fill="#34354b"/></g>
<path d="M310 90Q290 122 247 115M280 121Q285 96 270 89M292 102L302 165" stroke="#493141" stroke-width="6" fill="none"/>
${repeat(31, (i) => `<circle cx="${280 + Math.cos(i * 3.71) * 25 + (i > 18 ? 9 : 0)}" cy="${89 + Math.sin(i * 0.51) * 17 + (i > 18 ? 18 : 0)}" r="${4 + (i % 6)}" fill="${['#ef9aaf', '#ffb5c4', '#ffd4d5'][i % 3]}"/>`)}
<path d="M100 160Q119 146 142 158T292 142H300V160Z" fill="#514365"/>`;
export const print = (i) =>
  `<svg class="print" viewBox="0 0 300 160" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${[london, beijing, kyoto][i]}${sky}</svg>`;
