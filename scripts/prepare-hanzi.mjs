import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { transformSync } from 'esbuild';
const root = fileURLToPath(new URL('../', import.meta.url));
const target = join(root, 'dist/client/data/hanzi');
const modulePath = (name) => join(root, 'node_modules', name);
const read = (p) => readFileSync(p, 'utf8');
const get = (p) => JSON.parse(read(p));
mkdirSync(target, { recursive: true });
function put(name, s) {
  const path = join(target, name);
  if (!existsSync(path) || read(path) !== s) writeFileSync(path, s);
}
// Serve the writer and stroke data from our own origin. A page needs only
// one small stroke pack at a time, even on a phone with a slow connection.
const source = read(modulePath('hanzi-writer/dist/index.esm.js'));
put('writer.js', transformSync(source, { format: 'esm', minify: true, target: 'es2022' }).code);
put(
  'LICENSE.txt',
  [
    'Hanzi Writer 3.7.3',
    read(modulePath('hanzi-writer/LICENSE')),
    'Hanzi Writer Data 2.0.1',
    read(modulePath('hanzi-writer/COPYING.md')),
    'Mew Languages · 2026-12-15. Original glyph data grouped by first use. No stroke paths modified.',
    read(modulePath('hanzi-writer-data/ARPHICPL.TXT')),
  ].join('\n\n'),
);
const index = {},
  packs = [];
let count = 0;
for (let b = 1; b <= 7; b++) {
  const words = get(join(root, 'dist/client/data/hsk/v' + b + '.json'));
  for (const [i, [, zh]] of words.entries()) {
    for (const ch of zh) {
      if (Object.hasOwn(index, ch)) continue;
      if (!/^\p{Script=Han}$/u.test(ch)) throw Error('Unexpected symbol ' + ch);
      const data = get(modulePath('hanzi-writer-data/' + ch + '.json'));
      if (!data.strokes.length || data.strokes.length !== data.medians.length)
        throw Error('Incomplete glyph ' + ch);
      const group = Math.floor(count++ / 40);
      (packs[group] ??= {})[ch] = data;
      index[ch] = [group, data.strokes.length, b, i];
    }
  }
}
for (const [i, pack] of packs.entries()) put('pack-' + i + '.json', JSON.stringify(pack) + '\n');
put('index.json', JSON.stringify(index) + '\n');
put('chars.json', JSON.stringify(Object.keys(index).join('')) + '\n');
console.log(Object.keys(index).length + ' Hanzi, ' + packs.length + ' stroke packs');
