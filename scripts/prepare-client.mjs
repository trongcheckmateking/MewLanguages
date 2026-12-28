import { build } from 'esbuild';
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const client = 'dist/client/',
  outdir = client + 'assets/packed';
const { outputFiles, metafile } = await build({
  absWorkingDir: root,
  entryPoints: { app: client + 'app.js', ui: client + 'styles.css' },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  outdir,
  external: ['/assets/*'],
  chunkNames: 'part-[hash]',
  write: false,
  metafile: true,
});
const files = new Map(
  outputFiles.map((f) => [relative(root, f.path).split('\\').join('/'), f.contents]),
);
// Count the static dependency graph only. On-demand lessons remain separate.
function startup(graph, roots, contents) {
  const seen = new Set();
  let bytes = 0,
    zipped = 0;
  function visit(path) {
    if (seen.has(path)) return;
    seen.add(path);
    const data = contents(path);
    bytes += data.length;
    zipped += gzipSync(data).length;
    for (const ref of graph[path].imports)
      if (!ref.external && ref.kind !== 'dynamic-import' && ref.kind !== 'url-token')
        visit(ref.path);
  }
  roots.forEach(visit);
  return { requests: seen.size, bytes, gzipBytes: zipped };
}
const before = startup(
  metafile.inputs,
  [client + 'app.js', ...metafile.inputs[client + 'styles.css'].imports.map((r) => r.path)],
  (path) => readFileSync(resolve(root, path)),
);
const after = startup(metafile.outputs, [outdir + '/app.js', outdir + '/ui.css'], (path) =>
  files.get(path),
);
console.log('Startup (JS + CSS, separate gzip files)', JSON.stringify({ before, after }));
if (after.requests >= before.requests || after.gzipBytes >= before.gzipBytes)
  throw Error('Client assets did not reduce startup requests and size');
const target = resolve(root, outdir);
mkdirSync(target, { recursive: true });
for (const f of outputFiles) writeFileSync(f.path, f.contents);
for (const name of readdirSync(target)) {
  if (/^part-[A-Z0-9]+\.js$/.test(name) && !files.has(outdir + '/' + name))
    unlinkSync(resolve(target, name));
}
