import { sqliteBinding } from './sqlite.mjs';
// Both runtimes use the same authorization, quota and assessment code.
import { Readable } from 'node:stream';
import { handleApi } from '../dist/server/index.js';
export { parseAssessment } from '../server/tutor.mjs';
export function createGrader(db, origin, env) {
  if (!env.OPENAI_API_KEY) return null;
  const binding = sqliteBinding(db);
  return async (req, res, principal) => {
    const request = new Request(origin + '/api/grade/ai', {
      method: req.method,
      headers: req.headers,
      ...(!['GET', 'HEAD'].includes(req.method) && { body: Readable.toWeb(req), duplex: 'half' }),
    });
    const result = await handleApi(request, binding, principal, env);
    res.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text());
  };
}
