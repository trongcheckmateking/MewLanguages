import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const client = new URL('../dist/client/', import.meta.url);
const folder = new URL('features/', client);
const stylesheet = /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["']/g;
const moduleRef =
  /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"](\.{1,2}\/[^'"]+\.m?js(?:\?[^'"]+)?)['"]/g;

function* modules(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) yield* modules(new URL(entry.name + '/', dir));
    else if (/\.m?js$/.test(entry.name)) yield new URL(entry.name, dir);
  }
}

test('index styles and nested feature imports point to files that exist', () => {
  const html = readFileSync(new URL('index.html', client), 'utf8');
  const links = [...html.matchAll(stylesheet)].map(([, path]) => path);
  assert.deepEqual(links, ['/assets/packed/ui.css']);
  const manifest = readFileSync(new URL('styles.css', client), 'utf8');
  const layers = [...manifest.matchAll(/@import ['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(layers.length > 15);
  assert.equal(new Set(layers).size, layers.length);
  for (const path of layers) assert.ok(existsSync(new URL(path, client)), path);
  assert.equal(layers.at(-1), './features/daily/daily.css');
  assert.ok(html.includes('src="/assets/packed/app.js"'));
  assert.ok(existsSync(new URL('assets/packed/app.js', client)));
  for (const path of links) assert.ok(existsSync(new URL('.' + path, client)), path);
  let count = 0;
  for (const file of modules(folder)) {
    const source = readFileSync(file, 'utf8');
    for (const [, path] of source.matchAll(moduleRef)) {
      assert.ok(existsSync(new URL(path, file)), file.pathname + ' -> ' + path);
    }
    count++;
  }
  assert.ok(count >= 5);
});
