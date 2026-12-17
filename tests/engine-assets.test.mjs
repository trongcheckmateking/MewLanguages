import test from 'node:test';
import assert from 'node:assert/strict';
import { splitEngineResponse } from '../server/features/engine/asset.mjs';

const url = 'https://mew.example/engine/stockfish-19-single.wasm';
const data = Uint8Array.from([0, 97, 115, 109, 1, 0, 0, 0]); // An empty, valid WASM module.
function fixture({ incomplete = false } = {}) {
  const calls = [];
  return {
    calls,
    fetch: async (request) => {
      calls.push(request.url);
      switch (new URL(request.url).pathname.split('.').at(-2)) {
        case 'parts':
          return Response.json([5, 3]);
        case 'part-0':
          return new Response(data.subarray(0, 5));
        case 'part-1':
          return new Response(data.subarray(5, incomplete ? 7 : 8));
        default:
          return new Response(null, { status: 404 });
      }
    },
  };
}

test('cloud asset route streams valid WASM with correct headers; HEAD does not fetch binary parts', async () => {
  const assets = fixture();
  const head = await splitEngineResponse(new Request(url, { method: 'HEAD' }), assets);
  assert.equal(head.headers.get('content-length'), '8');
  assert.equal(head.body, null);
  assert.equal(assets.calls.length, 1);
  const response = await splitEngineResponse(new Request(url), assets);
  assert.equal(response.headers.get('content-type'), 'application/wasm');
  assert.ok((await WebAssembly.instantiateStreaming(response)).instance);
  assert.ok(assets.calls.every((url) => url.startsWith('https://mew.example/')));
});

test('asset route ignores unrelated paths and refuses truncated data', async () => {
  const assets = fixture({ incomplete: true });
  assert.equal(
    await splitEngineResponse(new Request('https://mew.example/index.html'), assets),
    null,
  );
  assert.equal(assets.calls.length, 0);
  const response = await splitEngineResponse(new Request(url), assets);
  await assert.rejects(response.arrayBuffer(), /Incomplete engine asset/);
});
