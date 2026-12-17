const enginePath = '/engine/stockfish-19-single.wasm';
const partLimit = 16 * 1024 * 1024;

export async function splitEngineResponse(request, assets) {
  const url = new URL(request.url);
  if (url.pathname !== enginePath || !['GET', 'HEAD'].includes(request.method)) return null;
  const partUrl = (suffix) => new URL(enginePath + suffix, url.origin);
  const manifest = await assets.fetch(new Request(partUrl('.parts.json')));
  if (!manifest.ok || !manifest.headers.get('content-type')?.includes('json')) return null;

  const sizes = await manifest.json();
  if (
    !Array.isArray(sizes) ||
    !sizes.length ||
    sizes.length > 16 ||
    !sizes.every((size) => Number.isSafeInteger(size) && size > 0 && size <= partLimit)
  ) {
    throw new Error('Invalid engine assets');
  }

  const headers = {
    'Content-Type': 'application/wasm',
    'Content-Length': String(sizes.reduce((sum, size) => sum + size, 0)),
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  };
  if (request.method === 'HEAD') return new Response(null, { headers });

  let index = 0;
  let reader;
  let remaining = 0;
  const body = new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          if (!reader) {
            if (index === sizes.length) return controller.close();
            const response = await assets.fetch(new Request(partUrl('.part-' + index + '.bin')));
            if (
              !response.ok ||
              !response.body ||
              response.headers.get('content-type')?.includes('text/html')
            ) {
              throw new Error('Missing engine asset');
            }
            remaining = sizes[index++];
            reader = response.body.getReader();
          }
          const { value, done } = await reader.read();
          if (!done) {
            remaining -= value.byteLength;
            if (remaining < 0) throw new Error('Unexpected engine asset size');
            controller.enqueue(value);
            return;
          }
          reader.releaseLock();
          reader = null;
          if (remaining !== 0) throw new Error('Incomplete engine asset');
        }
      } catch (error) {
        if (reader) await reader.cancel().catch(() => {});
        reader = null;
        controller.error(error);
      }
    },
    async cancel(reason) {
      if (reader) await reader.cancel(reason);
    },
  });
  return new Response(body, { headers });
}
