// Original character artwork, with a shared silhouette for the stage and closet.
const trim = {
  scarf:
    '<path d="M79 151L103 184L125 153" fill="#ff805b"/><path d="M102 170L94 183L102 190L112 178L104 170Z" fill="#ffb758"/>',
  bow: '<path d="M150 155Q104 123 111 154Q105 190 150 164Q201 188 189 157Q195 124 150 155Z" fill="#ff759b"/><circle cx="150" cy="157" r="10" fill="#ffbcc9"/>',
  sprout:
    '<path d="M149 71Q147 41 151 34" fill="none"/><path d="M148 46Q113 50 115 23Q145 20 148 46" fill="#78e3a6"/><path d="M148 44Q146 15 180 17Q178 45 148 44Z" fill="#bdf590"/>',
  cap: '<path d="M101 66L87 32Q113 13 151 14Q188 14 214 32L201 65Z" fill="#f8fbff"/><path d="M99 49Q151 34 203 49L199 69Q151 56 102 69Z" fill="#4978c6"/><path d="M147 58q19-10 35 10l-14 7q-29 8-56-8l16-6z" fill="#254877"/><path d="M149 23v15m-9-7q9 15 18 0m-13-4h8" stroke-width="3" fill="none"/>',
  wizard:
    '<path d="M103 59Q140-4 203 14L176 23L196 61Z" fill="#8c7ce9"/><path d="M102 44Q150 57 188 44L198 59L100 64Z" fill="#ffb143"/><ellipse cx="150" cy="61" rx="73" ry="12" fill="#bdaaff"/><path d="M143 31l4-8 4 8 7 3-8 4-3 7-3-7-8-4z" stroke="none" fill="#ffec88"/>',
  crown:
    '<path d="M110 62L97 21L130 44L149 11L173 43L204 21L190 62Q153 76 110 62Z" fill="#ffcb42"/><path d="M111 60Q147 53 190 60" stroke="#fff299"/><path d="M148 34l10 10-10 10-10-10z" fill="#fd7392"/><g fill="#fff1a7"><circle cx="97" cy="21" r="6"/><circle cx="149" cy="11" r="6"/><circle cx="204" cy="21" r="6"/></g>',
};
const paths = {
  coin: '<circle cx="16" cy="16" r="13" fill="#f4a034"/><circle cx="16" cy="15" r="11.5" fill="#ffda63"/><path d="M15 7l3 6 5 2-5 3-2 6-3-6-5-2 5-3z" fill="#fff5be" stroke="#d09028" stroke-width="1.4"/>',
  paw: '<path d="M8 19C4 24 6 28 10 28q6-2 12 0c5 0 6-5 2-9q-8-13-16 0Z" fill="#f98086"/><g fill="#ffb3a0"><ellipse cx="5" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="8" rx="3" ry="4.5"/><ellipse cx="20" cy="8" rx="3" ry="4.5"/><ellipse cx="27" cy="13" rx="3" ry="4"/></g>',
  fish: '<path d="M22 12C15 4 5 7 2 16c4 11 14 11 20 4l8 5-2-9 2-8z" fill="#7cd9fc"/><circle cx="9" cy="14" r="1.4" fill="#173a57"/><path d="M17 12q3 3 0 8" fill="none" stroke="#2876b3"/>',
  star: '<path d="M16 2l4 9 10 1-7 8 1 10-8-5-9 4 2-10-7-7 10-1z" fill="#ffda6a"/><path d="M13 12l3-5" stroke="#fff2bf" stroke-width="2"/>',
  chest:
    '<path d="M3 16V11q0-6 6-6h14q6 0 6 6v5" fill="#ffb875"/><rect x="3" y="15" width="26" height="13" rx="2" fill="#ea7957"/><path d="M9 6v22M23 6v22M3 15h26" stroke="#ffdf70" stroke-width="3"/><rect x="13" y="13" width="6" height="7" rx="1" fill="#ffef9a"/><path d="M16 15v3"/>',
};
export const token = (id) =>
  `<svg viewBox="0 0 32 32" class="rw-token" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round" stroke="#392c35" stroke-width="1.55">${paths[id]}</svg>`;

export function portrait(outfit, mood = 'rest', small = false) {
  const happy = ['care', 'cheer', 'play', 'pet'].includes(mood),
    fed = mood === 'care';
  const face = happy
    ? '<path d="M100 110q9-16 19 0M181 110q10-16 19 0" fill="none" stroke-width="5.5"/>'
    : '<g class="rw-eyes" fill="#1e3640"><ellipse cx="110" cy="104" rx="9" ry="12"/><ellipse cx="190" cy="104" rx="9" ry="12"/><g fill="white" stroke="none"><circle cx="114" cy="99" r="3.5"/><circle cx="194" cy="99" r="3.5"/></g></g>';
  const scarf =
    outfit === 'sprout'
      ? '#53c796'
      : outfit === 'cap'
        ? '#659de6'
        : outfit === 'wizard'
          ? '#a391ff'
          : outfit === 'crown'
            ? '#fcba38'
            : '#ff846b';
  return `<svg class="rw-portrait rw-${mood}" viewBox="${small ? '44 1 210 205' : '0 0 300 244'}" aria-hidden="true" focusable="false">
 <ellipse cx="155" cy="221" rx="101" ry="12" fill="#0d242d" opacity=".4"/>
 <g stroke="#203842" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
 <path class="rw-tail" d="M185 202Q265 162 245 149C234 136 262 114 271 144Q293 201 210 217Z" fill="#ffd096"/>
 <path d="M78 202Q82 137 126 132H185Q222 158 218 204Q220 227 148 224T78 202Z" fill="#ffdc9b"/>
 <ellipse cx="150" cy="192" rx="49" ry="31" fill="#fff1d6" stroke="none"/>
 <g fill="#fff1d6"><ellipse cx="105" cy="215" rx="23" ry="12"/><ellipse cx="195" cy="215" rx="23" ry="12"/></g>
 <path d="M97 133Q144 153 199 131L209 148Q142 180 92 148Z" fill="${scarf}"/>
 <g class="rw-head">
 <path d="M63 94Q68 80 74 74L75 32Q75 19 87 25L122 53Q150 45 178 53L212 25Q224 19 225 31L226 74Q247 101 234 128Q220 154 152 153Q59 157 61 108Q61 101 63 94Z" fill="#fff1d6"/>
 <path d="M84 69V36L111 56Q95 60 84 69M189 56L216 36V69Q206 60 189 56" fill="#ffad99" stroke="none"/>
 <path d="M125 55Q139 77 146 51L154 51Q162 78 176 55Q150 49 125 55" fill="#f8bd7a" stroke="none"/>
 <path d="M76 104L43 99M77 114L42 120M225 104L258 99M224 114L259 120" fill="none" stroke-width="3.5"/>
 <g fill="#ffada1" stroke="none"><ellipse cx="94" cy="122" rx="13" ry="6"/><ellipse cx="205" cy="122" rx="13" ry="6"/></g>
 ${face}
 <path d="M145 113h10l-5 6z" fill="#223444"/>
 ${happy ? '<path d="M136 123Q150 148 164 123Z" fill="#fb8078" stroke-width="3.5"/>' : '<path d="M134 123q7 9 16 0q9 9 16 0" fill="none" stroke-width="3.5"/>'}
 ${['bow', 'scarf'].includes(outfit) ? '' : trim[outfit]}
 </g>
 ${['bow', 'scarf'].includes(outfit) ? trim[outfit] : ''}
 <path d="M97 169C72 167 82 218 111 195C126 180 112 161 97 169M203 169C228 167 218 218 189 195C174 180 188 161 203 169" fill="#fff1d6"/>
 ${fed ? '<g transform="translate(113 146) scale(2.3)">' + paths.fish + '</g>' : ''}
 ${happy ? '<g class="rw-heart" fill="#ff9aa5" stroke-width="3"><path d="M247 70Q224 53 235 43Q243 38 247 48Q259 34 264 48Q266 58 247 70Z"/></g>' : ''}
 </g></svg>`;
}
