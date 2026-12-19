// Small vector scenes for the picture prompts. Geometry is local to the illustration.
const ink = '#243657',
  jade = '#148879',
  sky = '#bee9fc',
  rose = '#ef6549',
  gold = '#ffbb42',
  wood = '#a56344',
  white = '#fff9ee',
  mint = '#8cdac0',
  blue = '#5266c6';
const box = (x, y, w, h, c, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path = (d, c) => `<path d="${d}" fill="${c}"/>`;
const line = (d, c, w = 4) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group = (x, y, s, content, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${content}</g>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const colors = [rose, jade, blue, gold, '#633e74', mint];
function person(x, y, i = 0, s = 1, pose = 'stand', flip = false) {
  const skin = ['#fbba91', '#b66947', '#dc8e62'][i % 3],
    hair = [ink, '#462f42', '#803e28'][i % 3],
    shirt = colors[i % 6],
    pants = i % 2 ? '#303955' : '#46477f';
  const sit = pose === 'sit',
    run = pose === 'run',
    dance = pose === 'dance';
  const arms = dance
    ? ['M-13-83L-36-105L-40-130', 'M12-83L27-108L40-124']
    : run
      ? ['M-14-82L-36-65L-58-74', 'M13-86L36-69L48-90']
      : pose === 'hold' || sit
        ? ['M-13-80L-5-59L21-59', 'M14-83L33-65L48-68']
        : ['M-13-81L-27-49', 'M14-81L25-48'];
  const legs = sit
    ? 'M-9-52L20-52L30-9M6-52L38-52L41-9'
    : run
      ? 'M-6-51L-20-13L-53-23M5-51L35-45L50-10'
      : 'M-9-52L-16-9M8-52L19-9';
  return group(
    x,
    y,
    s,
    `<ellipse cy="-1" rx="39" ry="5" fill="#172941" opacity=".13"/>` +
      (sit ? box(-25, -49, 47, 48, wood, 6) : '') +
      line(legs, pants, 15) +
      line(sit ? 'M26-5h15M41-5h11' : run ? 'M-55-22l-2 11M50-5h13' : 'M-19-5h14M16-5h12', ink, 9) +
      (pose === 'hike' ? box(-37, -94, 30, 47, gold, 10) + box(-37, -71, 19, 17, rose, 5) : '') +
      line(arms[1], shirt, 12) +
      dot(
        ...(dance ? [40, -124] : run ? [48, -90] : pose === 'hold' || sit ? [48, -68] : [25, -48]),
        6,
        skin,
      ) +
      box(-18, -94, 38, 49, shirt, 13) +
      box(-6, -107, 14, 20, skin, 6) +
      line(arms[0], shirt, 13) +
      dot(
        ...(dance
          ? [-40, -130]
          : run
            ? [-58, -74]
            : pose === 'hold' || sit
              ? [21, -59]
              : [-27, -49]),
        6,
        skin,
      ) +
      (i % 2 ? dot(-17, -105, 14, hair) : '') +
      dot(0, -116, 22, hair) +
      dot(5, -112, 18, skin) +
      path('M-17-111Q-28-137 1-139Q17-139 23-123L9-126Q2-117-9-112L-10-100Z', hair) +
      dot(-10, -109, 5, skin) +
      dot(14, -114, 2, ink) +
      line('M11-104q4 4 8-1', ink, 1.7),
    flip,
  );
}
function frame(x, y, s = 1) {
  return group(
    x,
    y,
    s,
    box(0, 0, 110, 85, wood, 3) +
      box(5, 5, 100, 75, white) +
      box(10, 10, 90, 65, sky) +
      dot(75, 28, 13, gold) +
      path('M10 50Q38 21 69 62L100 36V75H10Z', jade) +
      path('M10 74Q59 45 100 59V75H10Z', rose),
  );
}
const tree = (x, y, s, pine) =>
  group(
    x,
    y,
    s,
    box(-5, -83, 10, 83, wood, 4) +
      (pine
        ? path('M-37-31L0-133L37-31Z', jade)
        : dot(0, -77, 36, jade) + dot(-9, -85, 26, '#50b78c')) +
      line('M0-36v-35M0-52l-15-14', wood, 3),
  );
function background(place, prop) {
  const indoor = ['home', 'cafe', 'shop', 'library', 'office', 'gallery', 'hall'].includes(place);
  if (indoor) {
    let bg =
      box(0, 0, 400, 240, place === 'cafe' ? '#ffd7b7' : '#f7e9d1') +
      box(0, 159, 400, 81, '#dc9d72') +
      box(0, 155, 400, 7, white);
    if (['shop', 'library'].includes(place))
      return (
        bg +
        repeat(4, (j) =>
          group(
            10 + j * 96,
            15,
            1,
            box(0, 0, 92, 146, wood, 4) +
              repeat(
                4,
                (row) =>
                  box(6, 6 + row * 35, 80, 30, '#714139') +
                  repeat(7, (i) => {
                    const h = 14 + ((i * 3 + j + row) % 14);
                    return box(
                      9 + i * 11,
                      36 + row * 35 - h,
                      9,
                      h,
                      colors[(i + row + j) % 6],
                      place === 'shop' ? 4 : 0,
                    );
                  }),
              ),
          ),
        )
      );
    if (place === 'gallery')
      return (
        bg +
        (prop === 'art'
          ? frame(180, 20, 1.45)
          : prop === 'group'
            ? frame(31, 24) + frame(162, 15, 0.8) + frame(267, 36)
            : frame(18, 21, 0.8))
      );
    bg += repeat(place === 'hall' ? 3 : 2, (j) =>
      group(
        22 + j * 123,
        23,
        1,
        box(0, 0, 108, 97, white, 4) +
          box(6, 6, 96, 85, sky) +
          dot(76, 67, 21, mint) +
          dot(46, 88, 25, jade) +
          box(6, 85, 96, 6, white) +
          box(50, 5, 6, 82, white) +
          box(5, 36, 98, 5, white),
      ),
    );
    if (place === 'cafe')
      return (
        bg +
        repeat(
          3,
          (i) =>
            line(`M${90 + 112 * i} 0v30`, ink, 2) +
            dot(90 + 112 * i, 39, 10, gold) +
            box(69 + 112 * i, 24, 42, 15, jade, 8),
        )
      );
    return bg + tree(361, 169, 0.84) + box(342, 138, 36, 39, rose, 6);
  }
  const sea = place === 'sea',
    city = place === 'city',
    road = city || place === 'road';
  let bg =
    box(0, 0, 400, 240, sky) +
    dot(301, 46, 26, gold) +
    repeat(3, (i) =>
      group(
        i * 150 + 50,
        30 + (i % 2) * 23,
        1,
        box(-21, 0, 79, 13, white, 8) + dot(9, 0, 15, white) + dot(25, 0, 10, white),
      ),
    ) +
    path('M0 115L68 56L110 88L171 28L238 98L273 82L400 139V240H0Z', '#7ab5be') +
    path('M145 57L171 28L199 57L174 48L165 60Z', white) +
    path('M0 105Q90 74 218 133Q308 91 400 94V240H0Z', mint);
  if (sea)
    return (
      bg +
      box(0, 111, 400, 130, '#309ece') +
      line('M0 143h73m169-16h75m-190 31h53m159 9h61', white, 3) +
      (prop === 'boat' ? '' : path('M0 162Q136 153 242 181T400 179V240H0Z', '#fcd89a'))
    );
  if (city)
    bg += repeat(8, (i) =>
      group(
        i * 54,
        31 + ((i * 29) % 76),
        1,
        box(0, 0, 53, 135, ['#586cac', '#e59174', '#499697'][i % 3]) +
          repeat(12, (j) =>
            box(6 + (j % 3) * 15, 8 + Math.floor(j / 3) * 25, 9, 15, j % 3 ? sky : white),
          ),
      ),
    );
  bg +=
    box(0, 149, 400, 91, road ? '#67738a' : '#aaca74') +
    (road
      ? line('M0 209h44m52 0h54m54 0h54m54 0h56', white)
      : path('M170 150Q320 177 88 240H243Q370 184 170 150', '#efd293'));
  if (!city)
    bg +=
      tree(47, 174, 1.07, place === 'forest') +
      tree(354, 166, 0.96, place === 'forest') +
      tree(313, 149, 0.72, true);
  if (prop === 'school' || place === 'farm')
    bg +=
      box(60, 81, 115, 69, rose) +
      path('M48 82L116 40L188 82Z', ink) +
      box(75, 98, 23, 26, sky) +
      box(111, 99, 29, 51, white) +
      dot(117, 67, 9, white);
  if (place === 'market')
    bg +=
      box(24, 33, 352, 135, wood) +
      repeat(
        10,
        (i) =>
          box(17 + 37 * i, 28, 37, 39, i % 2 ? white : rose, 9) +
          dot(35 + 37 * i, 123, 17, i % 2 ? gold : mint),
      );
  return bg;
}
function vehicle(prop) {
  if (prop === 'plane')
    return group(
      52,
      33,
      1,
      path('M0 0L22 0L60 35H230Q269 35 296 67Q295 84 234 84H63L18 62Z', white) +
        path('M66 146L147 69H203L101 146Z', blue) +
        box(236, 48, 29, 11, ink, 5) +
        repeat(9, (i) => dot(72 + i * 17, 54, 5, ink)) +
        path('M0 0H22L57 33H12Z', rose),
    );
  if (prop === 'boat')
    return (
      path('M72 157H335L297 199H110Z', rose) +
      box(199, 23, 6, 138, ink) +
      path('M191 29V144H90ZM214 48L304 144H214Z', white) +
      line('M48 200h269', sky)
    );
  const car = prop === 'car',
    train = prop === 'train';
  return group(
    car ? 65 : train ? -54 : 34,
    80,
    1,
    (car
      ? path('M27 67L69 6H180L231 66Z', rose) +
        box(0, 54, 269, 54, rose, 18) +
        path('M47 54L77 16H114V54ZM125 16H175L211 54H125Z', ink) +
        box(241, 68, 26, 13, white, 6)
      : box(0, -22, train ? 433 : 334, 130, train ? white : gold, 22) +
        repeat(
          train ? 8 : 6,
          (i) => box(11 + i * 53, -11, 46, 60, ink, 6) + box(15 + i * 53, -6, 38, 42, '#496b82', 4),
        ) +
        box(0, 62, train ? 433 : 334, 14, train ? jade : rose)) +
      [49, car ? 212 : train ? 380 : 282]
        .map((x) => dot(x, 108, 22, ink) + dot(x, 108, 11, white))
        .join('') +
      (train ? box(0, 130, 460, 9, ink) : ''),
  );
}
const table =
  box(78, 157, 244, 15, wood, 6) + box(99, 169, 10, 62, wood) + box(290, 169, 10, 62, wood);
const book =
  path('M169 116L200 125L233 116V153L200 162L169 153Z', blue) +
  path('M173 115L200 121L229 115V146L200 153L173 146Z', white) +
  line('M200 121V152', wood, 2);
const ball =
  dot(212, 137, 19, white) +
  dot(209, 134, 8, blue) +
  line('M192 135L208 136L220 121M209 134L219 151', blue, 3);
const bag = (x) =>
  box(x + 9, 149, 17, 28, ink, 8) +
  box(x + 12, 152, 11, 20, white, 6) +
  box(x, 161, 35, 41, gold, 3) +
  dot(x + 18, 182, 8, rose);
const pair = (pose = 'hold') => person(141, 218, 1, 1, pose) + person(264, 218, 0, 1, pose, true);
const screen =
  box(180, 33, 150, 98, ink, 6) +
  box(186, 39, 138, 86, blue) +
  dot(254, 84, 34, sky) +
  path('M226 70L247 52L273 68L253 78L264 94L249 114L242 91Z', mint) +
  box(186, 111, 138, 14, rose);
const food = repeat(
  2,
  (i) =>
    box(137 + 83 * i, 148, 48, 9, white, 4) +
    dot(156 + 83 * i, 144, 9, rose) +
    dot(165 + 83 * i, 145, 8, gold) +
    box(115 + 161 * i, 133, 15, 24, jade, 3),
);
function action(p) {
  switch (p) {
    case 'car':
    case 'bus':
    case 'train':
    case 'plane':
    case 'boat':
      return vehicle(p);
    case 'empty':
      return '';
    case 'meal':
    case 'laugh':
      return pair('sit') + table + food;
    case 'picnic':
      return (
        box(60, 185, 280, 46, rose, 11) +
        repeat(8, (i) => box(70 + i * 35, 185, 12, 46, '#ffc5b2')) +
        pair('sit') +
        group(66, 90, 0.68, food)
      );
    case 'chess':
      return (
        pair('sit') +
        table +
        repeat(
          12,
          (i) =>
            box(151 + i * 9, 149, 9, 9, i % 2 ? white : ink) +
            dot(155 + i * 9, 144 - (i % 3) * 3, 5, i < 6 ? ink : white),
        )
      );
    case 'game':
      return (
        screen +
        person(139, 219, 0, 1, 'sit') +
        box(150, 138, 44, 21, ink, 8) +
        dot(160, 148, 4, white) +
        dot(185, 147, 4, rose)
      );
    case 'news':
      return screen + person(117, 218, 1, 1, 'sit');
    case 'paper':
      return (
        screen +
        person(138, 222, 1, 1, 'sit') +
        group(-25, 0, 1, book + line('M178 126l15 4m-15 4l15 4M208 127l14-3m-14 11l14-3', ink, 2))
      );
    case 'story':
      return person(154, 217, 1, 1, 'sit') + person(236, 201, 0, 0.74, 'sit', true) + book;
    case 'book':
      return person(159, 215, 0, 1, 'sit') + book;
    case 'map':
      return person(158, 217, 0, 1, 'hike') + book + line('M181 140l7-13 21 15 13-18', jade, 3);
    case 'hike':
    case 'school':
      return person(211, 219, 1, p === 'school' ? 0.78 : 1.06, 'hike');
    case 'run':
      return person(199, 213, 2, 1.14, 'run');
    case 'ball':
    case 'play':
    case 'family':
      return (
        person(116, 212, 0, p === 'play' ? 0.77 : 1, 'run') +
        person(300, 207, 1, p === 'ball' ? 1 : 0.74, 'run', true) +
        ball
      );
    case 'dance':
      return pair('dance');
    case 'gift':
      return (
        pair() +
        box(176, 108, 55, 51, blue, 3) +
        box(172, 108, 63, 12, jade, 3) +
        box(198, 108, 10, 51, gold) +
        line('M203 108Q165 80 203 101Q230 76 203 108', gold, 6)
      );
    case 'flowers':
      return (
        pair() +
        path('M172 114L203 165L234 114Z', white) +
        repeat(8, (i) => dot(180 + (i % 4) * 15, 101 + Math.floor(i / 4) * 15, 10, colors[i % 4]))
      );
    case 'child':
      return (
        person(126, 217, 2, 1, 'sit') +
        person(270, 221, 1, 0.67, 'hold', true) +
        repeat(5, (i) =>
          box(i < 3 ? 174 + i * 23 : 191 + (i - 3) * 23, i < 3 ? 199 : 176, 22, 22, colors[i], 3),
        )
      );
    case 'dog':
      return (
        person(155, 215, 0, 1, 'stand') +
        line('M178 166L225 174', ink, 2) +
        box(219, 175, 57, 29, wood, 12) +
        line('M224 192v20M264 192v20M271 182l18-17', wood, 9) +
        dot(219, 170, 18, gold) +
        dot(232, 167, 9, wood) +
        dot(212, 168, 3, ink) +
        dot(202, 177, 5, ink)
      );
    case 'horse':
      return (
        person(184, 171, 0, 0.91, 'sit') +
        box(118, 112, 135, 55, wood, 27) +
        line('M137 143v65M160 143l7 64M214 144l-7 63M235 147l12 60', wood, 13) +
        line('M230 132l30-55 33 18', wood, 29) +
        path('M246 85L258 47L278 80Z', wood) +
        dot(269, 80, 4, ink) +
        line('M125 127q-21 1-27 55', ink, 10)
      );
    case 'bike':
      return (
        [117, 277].map((x) => dot(x, 178, 44, ink) + dot(x, 178, 39, sky)).join('') +
        line('M117 178L162 114L196 178H117M196 178L250 110H162M277 178L240 86H257', rose, 7) +
        line('M149 114h25', ink, 7)
      );
    case 'music':
      return (
        person(166, 216, 0, 1, 'sit') +
        line('M182 153L270 106', wood, 13) +
        dot(164, 157, 29, gold) +
        dot(192, 144, 22, gold) +
        dot(184, 148, 11, ink) +
        line('M257 86V54l28-7v32', ink, 4) +
        dot(250, 85, 9, ink) +
        dot(278, 79, 9, ink)
      );
    case 'letter':
      return (
        person(152, 216, 1, 1, 'sit') +
        table +
        box(171, 142, 56, 16, white) +
        line('M193 149l22-29', ink, 5) +
        box(246, 133, 44, 24, white) +
        line('M246 133l22 15 22-15', blue, 2)
      );
    case 'cook':
      return (
        person(182, 209, 1, 1, 'hold') +
        table +
        box(213, 123, 66, 36, ink, 8) +
        line('M206 123h80M280 132h23', ink, 6) +
        line('M228 111q-13-13 0-25M256 111q-13-13 0-25', white) +
        dot(129, 146, 11, jade) +
        dot(144, 148, 10, rose)
      );
    case 'art':
      return person(121, 216, 1, 1.12);
    case 'group':
    case 'crowd':
      return repeat(p === 'crowd' ? 7 : 3, (i) =>
        person(
          42 + i * (p === 'crowd' ? 52 : 112),
          202 + (i % 2) * 24,
          i,
          0.9 + (i % 2) * 0.15,
          'stand',
          i % 2,
        ),
      );
    case 'paint':
      return (
        line('M213 207L263 50L310 207', wood, 8) +
        frame(197, 57, 1.17) +
        person(152, 217, 1, 1, 'hold') +
        line('M199 147L238 103', ink, 4) +
        dot(238, 103, 6, rose)
      );
    case 'talk':
      return (
        box(42, 24, 145, 100, ink) +
        box(48, 30, 133, 88, white) +
        repeat(4, (i) => box(57 + i * 30, 87 - i * 15, 21, 28 + i * 15, colors[i])) +
        person(209, 198, 1, 1, 'hold', true) +
        person(308, 231, 2, 1.25, 'sit', true)
      );
    case 'dig':
      return (
        person(161, 220, 1, 1, 'hold') +
        line('M178 98l56 105', wood, 7) +
        path('M207 187Q244 251 250 171Z', ink) +
        path('M175 222Q221 184 279 222Z', wood)
      );
    case 'travel':
      return (
        pair('stand') +
        line('M186 169v-20h12v20', ink) +
        box(168, 161, 49, 51, blue, 8) +
        dot(178, 215, 5, ink) +
        dot(207, 215, 5, ink)
      );
    case 'bag':
      return person(182, 213, 1, 1.12) + bag(195);
    case 'bags':
      return pair('stand') + bag(98) + bag(272);
    default:
      throw Error('Unknown scene ' + p);
  }
}
export function scene(id, label) {
  const [place, prop] = id.split(' ');
  return `<svg class="ap-scene" viewBox="0 0 400 240" role="img" aria-label="${label}">${background(place, prop)}${action(prop)}</svg>`;
}
