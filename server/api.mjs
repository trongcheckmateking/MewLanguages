import { handleVoice } from './features/access/voice.mjs';
import { handleMembership } from './features/access/memberships.mjs';
import { splitEngineResponse } from './features/engine/asset.mjs';
import { handleAdmin, handlePublished } from './admin.mjs';
import { handleCommunity } from './community.mjs';
import { rooms } from './rooms.mjs';
import { mentorApi } from './mentor.mjs';
import { readStored, examWireLimit } from '../dist/client/features/exams/exam-storage.mjs';
import {
  equal,
  storeContent,
  validDocument,
} from '../dist/client/features/account/transfer-model.mjs';
import { limits, valid } from '../dist/client/progress-schema.mjs';
import { handleTransfers } from './transfers.mjs';
import glyphs from '../dist/client/data/hanzi/chars.json' with { type: 'json' };
import { configured, assess } from './tutor.mjs';
import {
  prependAttempts,
  examHistoryPage,
  loadProgress,
  writeExamDocument,
} from './features/exams/repository.mjs';
import { grade, bank } from './grading.mjs';
const hanzi = new Set(glyphs);
// Only the Sites gateway may provide identity. Local adapters call handleApi
// with their own authenticated principal and ignore all visitor ID headers.
const apiHeaders = {
  'cache-control': 'private, no-store',
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff',
  'cross-origin-resource-policy': 'same-origin',
  'referrer-policy': 'same-origin',
};
const json = (value, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: apiHeaders });
const fail = (message, status) => json({ error: message }, status);
const record = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const encoder = new TextEncoder();

async function parseBody(request, limit, onLimit) {
  if (Number(request.headers.get('content-length')) > limit) {
    onLimit?.();
    return null;
  }
  if (!request.body || Number(request.headers.get('content-length')) > limit) return null;
  const reader = request.body.getReader();
  let size = 0,
    body = '';
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        onLimit?.();
        try {
          await reader.cancel();
        } catch {}
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode(), (key, value) => {
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') throw Error();
      return value;
    });
  } catch {
    return null;
  }
}

async function identityKey(id) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(id));
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
}

async function learner(db, id) {
  const find = () =>
    db.prepare('SELECT namespace FROM learners WHERE learner_id = ?').bind(id).first();
  const existing = await find();
  if (existing) return existing;
  await db
    .prepare('INSERT OR IGNORE INTO learners (learner_id, namespace) VALUES (?, ?)')
    .bind(id, crypto.randomUUID())
    .run();
  return find();
}

async function getDocument(db, id, kind) {
  const row = await db
    .prepare('SELECT revision, content FROM progress WHERE learner_id = ? AND kind = ?')
    .bind(id, kind)
    .first();
  return row
    ? { revision: row.revision, data: readStored(kind, row.content) }
    : { revision: 0, data: null };
}

export async function handleApi(request, db, principal, env = {}) {
  const url = new URL(request.url);
  const method = request.method;
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail('origin', 403);
  if (url.pathname === '/api/grade') {
    if (method !== 'POST') return fail('method', 405);
    if (
      request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type') !== 'application/json'
    )
      return fail('origin', 403);
    const result = grade(await parseBody(request, 50000));
    return result ? json(result) : fail('invalid_submission', 400);
  }
  if (url.pathname === '/api/content') return handlePublished({ request, db, url, json, fail });
  if (method === 'GET' && url.pathname === '/api/me' && !principal)
    return json({ signedIn: false });
  if (!principal) return fail('sign_in', 401);
  const id = await identityKey(principal);
  if (method === 'GET' && url.pathname === '/api/me') {
    const account = await learner(db, id);
    const docs = await loadProgress(db, id, null, url.searchParams.get('exam') === 'preview');
    return json({
      signedIn: true,
      namespace: account.namespace,
      docs,
      examChanges: true,
      ...(configured(env) ? { ai: true } : {}),
    });
  }
  if (url.pathname === '/api/exams/history') {
    if (method !== 'GET') return fail('method', 405);
    const account = await db
      .prepare('SELECT namespace FROM learners WHERE learner_id=?')
      .bind(id)
      .first();
    if (!account || account.namespace !== request.headers.get('x-mochi-learner'))
      return fail('account_changed', 403);
    const offset = Number(url.searchParams.get('offset')),
      revision = Number(url.searchParams.get('revision'));
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 100000 ||
      !Number.isSafeInteger(revision) ||
      revision < 1
    )
      return fail('payload', 400);
    const page = await examHistoryPage(db, id, revision, offset);
    return page ? json(page) : fail('changed', 409);
  }
  if (url.pathname === '/api/transfers' || url.pathname === '/api/transfers/undo') {
    return handleTransfers({ request, db, id, url, json, fail, parseBody, hanzi, bank });
  }
  if (
    [
      '/api/admin/membership',
      '/api/admin/content',
      '/api/community',
      '/api/rooms',
      '/api/dialogue',
      '/api/mentor',
      '/api/account/overview',
      '/api/admin/overview',
      '/api/admin/reports',
    ].includes(url.pathname) ||
    url.pathname.startsWith('/api/account/voice/')
  ) {
    const account = await db
      .prepare('SELECT namespace FROM learners WHERE learner_id=?')
      .bind(id)
      .first();
    if (!account || account.namespace !== request.headers.get('x-mochi-learner'))
      return fail('account_changed', 403);
    if (url.pathname.startsWith('/api/account/voice/'))
      return handleVoice({ request, url, id, db, env, json, fail });
    if (url.pathname === '/api/admin/membership')
      return handleMembership({ request, url, account, id, env, db, json, fail, parseBody });
    if (url.pathname === '/api/admin/content')
      return handleAdmin({ request, db, id, url, account, json, fail, parseBody, env });
    if (url.pathname === '/api/community')
      return handleCommunity({ request, db, id, url, account, json, fail, parseBody, env });
    if (url.pathname === '/api/rooms')
      return rooms({ db, id, request, url, json, fail, parseBody });
    return mentorApi({ db, id, env, request, url, account, json, fail, parseBody });
  }
  if (url.pathname === '/api/reports') {
    const account = await db
      .prepare('SELECT namespace FROM learners WHERE learner_id=?')
      .bind(id)
      .first();
    if (!account || account.namespace !== request.headers.get('x-mochi-learner'))
      return fail('account_changed', 403);
    if (method === 'GET') {
      const { results } = await db
        .prepare(
          'SELECT ticket,category,content,elapsed_ms,created_at,status,changed_at FROM learner_reports WHERE learner_id=? ORDER BY created_at DESC LIMIT 10',
        )
        .bind(id)
        .all();
      return json({ reports: results });
    }
    if (method !== 'POST') return fail('method', 405);
    if (
      request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type') !== 'application/json'
    )
      return fail('origin', 403);
    const body = await parseBody(request, 6000);
    if (
      !record(body) ||
      typeof body.ticket !== 'string' ||
      !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(body.ticket) ||
      !['bug', 'lesson', 'idea'].includes(body.category) ||
      typeof body.content !== 'string' ||
      body.content.trim().length < 5 ||
      body.content.length > 1000 ||
      body.content.includes('\0') ||
      (body.elapsed_ms != null &&
        (!Number.isInteger(body.elapsed_ms) || body.elapsed_ms < 0 || body.elapsed_ms > 600000)) ||
      Object.keys(body).some((k) => !['ticket', 'category', 'content', 'elapsed_ms'].includes(k))
    )
      return fail('payload', 400);
    const { meta } = await db
      .prepare(
        `INSERT OR IGNORE INTO learner_reports(learner_id,ticket,category,content,elapsed_ms)
        SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM learner_reports WHERE learner_id=? AND created_at>=unixepoch()-86400)<20`,
      )
      .bind(id, body.ticket, body.category, body.content.trim(), body.elapsed_ms ?? null, id)
      .run();
    if (!meta.changes) {
      const old = await db
        .prepare(
          'SELECT category,content,elapsed_ms FROM learner_reports WHERE learner_id=? AND ticket=?',
        )
        .bind(id, body.ticket)
        .first();
      if (!old) return fail('too_many', 429);
      if (
        old.category !== body.category ||
        old.content !== body.content.trim() ||
        old.elapsed_ms !== (body.elapsed_ms ?? null)
      )
        return fail('conflict', 409);
    }
    return json({ ticket: body.ticket }, meta.changes ? 201 : 200);
  }
  if (url.pathname === '/api/grade/ai') {
    if (!configured(env)) return fail('ai_disabled', 503);
    if (
      method !== 'POST' ||
      request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type') !== 'application/json'
    )
      return fail('origin', 403);
    const account = await db
      .prepare('SELECT namespace FROM learners WHERE learner_id=?')
      .bind(id)
      .first();
    if (!account || account.namespace !== request.headers.get('x-mochi-learner'))
      return fail('account_changed', 403);
    if (Number(request.headers.get('content-length')) > 7750000) return fail('size', 413);
    const input = await parseBody(request, 7750000);
    const [status, result] = await assess(input, env, db, id);
    return status === 200 ? json(result) : fail('assessment_unavailable', status);
  }
  const kind = url.pathname.match(/^\/api\/progress\/([a-z]+)$/)?.[1];
  if (!Object.hasOwn(limits, kind)) return fail('route', 404);
  const patch = kind === 'exams' && method === 'PATCH';
  if (method !== 'PUT' && !patch) return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  )
    return fail('origin', 403);
  // Prevent a tab left open under one account writing into a later session.
  const account = await db
    .prepare('SELECT namespace FROM learners WHERE learner_id = ?')
    .bind(id)
    .first();
  if (!account || request.headers.get('x-mochi-learner') !== account.namespace)
    return fail('account_changed', 403);
  let tooLarge = false;
  const body = await parseBody(
    request,
    (kind === 'exams' ? examWireLimit : limits[kind]) + 256,
    () => {
      tooLarge = true;
    },
  );
  if (tooLarge) return fail('size', 413);
  if (
    !body ||
    !Number.isSafeInteger(body.revision) ||
    body.revision < 0 ||
    !valid(kind, body.data, hanzi)
  )
    return fail('payload', 400);
  if (kind === 'exams') {
    // Keep this code for malformed over-cap clients so the sync banner remains
    // actionable, without mistaking an otherwise valid large document for loss.
    if (!validDocument(kind, body.data, { hanzi, bank })) {
      return fail(
        'payload',
        encoder.encode(JSON.stringify(body.data)).length > limits.exams ? 413 : 400,
      );
    }
    if (patch) {
      const items = body.data.history;
      if (
        body.revision < 1 ||
        items.length > 32 ||
        new Set(items.map((a) => a.id)).size !== items.length
      )
        return fail('payload', 400);
      const digest = await identityKey(JSON.stringify([id, body.revision, body.data]));
      return (await prependAttempts(db, id, body.revision, body.data, digest))
        ? json({ revision: body.revision + 1 })
        : fail('conflict', 409);
    }
    if (await writeExamDocument(db, id, body.revision, body.data))
      return json({ revision: body.revision + 1 });
    const current = (await loadProgress(db, id, 'exams')).exams || { revision: 0, data: null };
    return equal(current.data, body.data)
      ? json({ revision: current.revision })
      : json(current, 409);
  }
  const content = storeContent(kind, body.data, bank);
  if (content === null) return fail('size', 413);
  // A single conditional statement keeps concurrent tabs from overwriting a newer revision.
  const result =
    body.revision === 0
      ? await db
          .prepare(
            'INSERT OR IGNORE INTO progress (learner_id,kind,revision,content) VALUES (?,?,1,?)',
          )
          .bind(id, kind, content)
          .run()
      : await db
          .prepare(
            'UPDATE progress SET revision=revision+1, content=?, updated_at=unixepoch() WHERE learner_id=? AND kind=? AND revision=?',
          )
          .bind(content, id, kind, body.revision)
          .run();
  if (result.meta.changes !== 1) {
    const current = await getDocument(db, id, kind);
    if (storeContent(kind, current.data, bank) === content)
      return json({ revision: current.revision });
    return json(current, 409);
  }
  return json({ revision: body.revision + 1 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (env.ASSETS) {
        try {
          return (await splitEngineResponse(request, env.ASSETS)) || env.ASSETS.fetch(request);
        } catch {
          return new Response('Engine unavailable', { status: 503 });
        }
      }
      return new Response('Not found', { status: 404 });
    }
    try {
      return await handleApi(
        request,
        env.DB,
        request.headers.get('oai-authenticated-user-id'),
        env,
      );
    } catch {
      return fail('storage_unavailable', 503);
    }
  },
};
