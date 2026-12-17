// Small vector theatre. The props belong to the scene and the expression follows the learner.
const props = {
  cake: `<path d="M-38 11h76v26q-38 11-76 0z" fill="#f79d64"/><path d="M-38 23q38 10 76 0v9q-38 10-76 0z" fill="#ffefc8" stroke="none"/>
 <path d="M-39 4q0-15 39-15T39 4v13c-4 9-12 2-15 5-7 15-13-1-21 1-7 12-12 6-17 1s-9 7-17-3q-9 1-8-9z" fill="#fff1dd"/>
 <path d="M-36 4q28 14 73 0" fill="none" stroke="#f1bf9c"/><path d="M-12 -10C-11 -30 14 -28 13 -10Q0 9-12 -10" fill="#fe6e75"/><path d="M0 -18l-9 -7 9 2 9-4-3 9" fill="#8ae9b0"/>`,
  parcel: `<path d="M-39 -15L0 -28 38 -15V28L0 44 -39 28Z" fill="#ffb960"/><path d="M-39 -15L0 0 38 -15M0 0V44" fill="none"/><path d="M-23 -20L13 -5V13L24 8V-9L-11 -24Z" fill="#ffedb4" stroke-width="2"/><path d="M-31 6l20 8v13l-20-8z" fill="#ffffe6" stroke="none"/>`,
  clock: `<path d="M-24 -14Q-52 -35 -18 -42L-8 -27M24 -14Q52 -35 18 -42L8 -27" fill="#ff9588"/><circle r="38" fill="#ffae54"/><circle r="30" fill="#fff7d7"/><path d="M0 -21V0L15 7M-25 0h4M25 0h-4M0 25v-4" fill="none"/><circle r="4" fill="#ff7367"/>`,
  fish: `<path d="M-33 0Q-8 -38 26 -6L44 -20V20L26 6Q-8 38-33 0Z" fill="#79cbfb"/><path d="M-10 -15Q-2 -1 -10 16M0 1L14 -3 12 7Z" fill="#508bd5"/><circle cx="-19" cy="-4" r="3" fill="#14233b"/><path d="M-24 4q3 5 7 0" fill="none" stroke-width="2"/>`,
  paper: `<rect x="-28" y="-33" rx="4" width="60" height="75" fill="#debbff"/><path d="M-32 -38H11L26 -22V36H-32Z" fill="#fff6db"/><path d="M11 -38V-22H26M-20 -11H9M-20 -1H-3M-20 9H0" fill="none" stroke-width="3"/><path d="M0 16l8 7 13-19" stroke="#15977c" fill="none" stroke-width="5"/>`,
};
const star = (x, y, n, color) =>
  `<path transform="translate(${x} ${y}) scale(${n})" fill="${color}" d="M0-12Q1-1 10 0Q1 2 0 12Q-1 2-10 0Q-1-1 0-12"/>`;
export function cat(art = 'fish', mood = 'ask') {
  const win = mood === 'win',
    oops = mood === 'oops';
  return `<svg viewBox="0 0 340 225" class="tale-art" aria-hidden="true" focusable="false">
 <circle cx="168" cy="112" r="96" fill="#ffffff" opacity=".055"/>
 <circle cx="168" cy="112" r="86" stroke="#fff" opacity=".13" fill="none" stroke-dasharray="4 7"/>
 <ellipse cx="172" cy="202" rx="104" ry="10" fill="#041d2b" opacity=".48"/>
 <g class="tale-twinkle">${star(44, 88, 1.05, '#ffdc85')}${star(78, 46, 0.58, '#acecdd')}${star(272, 49, 1, '#ffb688')}${star(288, 122, 0.7, '#e9fbc0')}${star(56, 155, 0.45, '#ffffff')}</g>
 <g stroke="#112d3b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 <path d="M216 181Q281 176 268 144C262 128 245 133 248 148Q251 163 207 157Z" fill="#ffdba0"/>
 <path d="M100 190Q96 133 137 124H195Q232 128 232 195Q171 211 100 190" fill="#ffefd0"/>
 <path d="M112 134Q167 150 221 131L210 153L166 171L121 151Z" fill="#fc816a"/>
 <g class="tale-face">
 <path d="M84 106Q84 90 95 73L95 31Q95 18 108 25L142 44Q164 39 185 44L222 25Q234 21 235 34L234 77Q264 137 183 143Q80 150 84 106" fill="#fff4da"/>
 <path d="M98 68V31Q98 23 108 29L135 45Q119 50 98 68M198 44L224 30Q232 25 231 36L230 71Z" fill="#ffad8a" stroke="none"/>
 <path d="M145 45Q154 78 161 44L170 43Q177 70 187 46" fill="#f6bd75" stroke="none"/>
 <g fill="#ffaf9b" stroke="none"><ellipse cx="113" cy="113" rx="13" ry="6"/><ellipse cx="214" cy="113" rx="13" ry="6"/></g>
 ${win ? '<path d="M117 99q11-20 22 0M190 99q11-20 22 0" fill="none" stroke-width="6"/><path d="M151 110Q165 143 179 110Z" fill="#fe9080"/>' : oops ? '<path d="M117 89l19 9-19 6M209 89l-19 9 19 6M157 119q8-7 16 0" fill="none" stroke-width="5"/><path d="M233 74q-15 22 0 22t0-22" fill="#76d4ff"/>' : '<g fill="#112d3b"><ellipse cx="129" cy="95" rx="8" ry="11"/><ellipse cx="201" cy="95" rx="8" ry="11"/></g><circle cx="132" cy="91" r="3" stroke="none" fill="white"/><circle cx="204" cy="91" r="3" stroke="none" fill="white"/><path d="M150 110q6 10 15-1 9 11 15 1" fill="none" stroke-width="3.5"/>'}
 <path d="M160 104h10l-5 5z" fill="#112d3b"/><path d="M99 102l-29-5M99 111l-25 8M231 101l25-6M231 111l24 7" stroke-width="3.3"/>
 </g>
 <g transform="translate(168 166) rotate(${oops ? -13 : win ? 7 : -5}) scale(.89)">${props[art] || props.fish}</g>
 <path d="M130 183C149 174 139 149 121 158Q99 170 113 184Q120 191 130 183M205 182C186 174 196 149 214 158Q236 170 222 184Q215 191 205 182" fill="#ffefd0"/>
 </g>
 ${win ? '<g class="tale-twinkle" fill="none" stroke-linecap="round" stroke-width="6"><path stroke="#ffe08e" d="M51 38l-12-9m242 55 17-4M90 16l-4-9"/><path stroke="#9aeec7" d="M70 72l-8-2m208-46 7-13m32 102 9 7"/></g>' : ''}</svg>`;
}
