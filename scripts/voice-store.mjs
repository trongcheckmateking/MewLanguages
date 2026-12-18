import { AwsClient } from 'aws4fetch';
// Server-only. No client-controlled endpoints, paths or redirects.
export function voiceStore(env, client) {
  const {
    MEW_R2_ACCOUNT: account,
    MEW_R2_BUCKET: bucket,
    MEW_R2_KEY: accessKeyId,
    MEW_R2_SECRET: secretAccessKey,
  } = env;
  if (![account, bucket, accessKeyId, secretAccessKey].some(Boolean)) return undefined;
  if (
    !/^[0-9a-f]{32}$/.test(account || '') ||
    !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket || '') ||
    !accessKeyId ||
    !secretAccessKey
  )
    throw Error('Incomplete private R2 configuration');
  const aws =
    client ??
    new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: 'auto', retries: 0 });
  async function send(method, key, init = {}) {
    if (!/^voice\/[a-f0-9]{64}\/[123]$/.test(key)) throw Error('Invalid voice key');
    const response = await aws.fetch(
      `https://${account}.r2.cloudflarestorage.com/${bucket}/${key}`,
      { ...init, method, redirect: 'error', signal: AbortSignal.timeout(15000) },
    );
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 404 && method === 'GET') return null;
      throw Error('Voice storage unavailable');
    }
    if (method === 'GET')
      return {
        body: response.body,
        httpMetadata: { contentType: response.headers.get('content-type') },
      };
    await response.body?.cancel();
  }
  return {
    get: (key) => send('GET', key),
    delete: (key) => send('DELETE', key),
    put: (key, body, options) =>
      send('PUT', key, { body, headers: { 'Content-Type': options.httpMetadata.contentType } }),
  };
}
