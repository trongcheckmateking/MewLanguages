import { mkdir, copyFile, writeFile, readdir, rm } from 'node:fs/promises';
const target = 'dist/client/engine/',
  pkg = 'node_modules/stockfish/';
await mkdir(target, { recursive: true });
const full = 'stockfish-19-single.wasm';
for (const name of await readdir(target)) if (name.startsWith(full + '.')) await rm(target + name);
const split = process.env.MEW_SPLIT_ENGINE === '1';
for (const variant of ['lite-single', 'single'])
  for (const ext of ['js', 'wasm']) {
    const name = 'stockfish-19-' + variant + '.' + ext;
    if (!split || name !== full) await copyFile(pkg + 'bin/' + name, target + name);
  }
await copyFile(pkg + 'Copying.txt', target + 'GPL.txt');
await writeFile(
  target + 'SOURCE.txt',
  [
    'Stockfish.js 19 single and lite single, unmodified from npm stockfish@19.0.2',
    'Copyright 2026 Chess.com, LLC and the Stockfish authors. GPLv3, see GPL.txt.',
    'Corresponding source and compilation instructions',
    'https://github.com/nmrugg/stockfish.js/tree/v19.0.2',
    'https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.2.tar.gz',
    'Build with node build.js --single-threaded -f (add --lite for the light build)',
    '',
  ].join('\n'),
);

if (split) {
  const { open } = await import('node:fs/promises');
  const input = await open(pkg + 'bin/' + full);
  const bytes = 16 * 1024 * 1024;
  const buffer = Buffer.allocUnsafe(bytes);
  const sizes = [];
  try {
    const { size } = await input.stat();
    for (let offset = 0; offset < size; ) {
      const wanted = Math.min(size - offset, bytes);
      let got = 0;
      while (got < wanted) {
        const { bytesRead } = await input.read(buffer, got, wanted - got, offset + got);
        if (!bytesRead) throw new Error('Unexpected end of Stockfish engine');
        got += bytesRead;
      }
      await writeFile(target + full + '.part-' + sizes.length + '.bin', buffer.subarray(0, got));
      sizes.push(got);
      offset += got;
    }
  } finally {
    await input.close();
  }
  if (!sizes.length) throw new Error('Empty Stockfish engine');
  await writeFile(target + full + '.parts.json', JSON.stringify(sizes) + '\n');
  await rm(target + full, { force: true });
}
