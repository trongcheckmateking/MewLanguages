// Admin access is checked against the authenticated account in mentorApi.
// A cursor identifies a report, never a learner. Combine it with the ticket
// and revision on writes so a stale UI cannot update a different report.
const states = ['new', 'working', 'resolved'];
const natural = (x) => Number.isSafeInteger(x) && x >= 0;
export async function inboxApi({ db, request, url, json, fail, parseBody }) {
  if (request.method === 'GET') {
    const status = url.searchParams.get('status') ?? 'new';
    const before = url.searchParams.get('before');
    if (!states.includes(status) || (before !== null && !/^[1-9]\d{0,14}$/.test(before)))
      return fail('filter', 400);
    const { results } = await db
      .prepare(
        `SELECT rowid AS id,ticket,category,content,elapsed_ms,created_at,status,revision,changed_at
    FROM learner_reports WHERE status=? AND rowid<? ORDER BY rowid DESC LIMIT 16`,
      )
      .bind(status, before === null ? Number.MAX_SAFE_INTEGER : Number(before))
      .all();
    const reports = results.slice(0, 15);
    return json({ reports, next: results.length > 15 ? reports.at(-1).id : null });
  }
  if (request.method !== 'POST') return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return fail('origin', 403);
  const body = await parseBody(request, 800);
  if (
    !body ||
    Object.keys(body).length !== 4 ||
    !natural(body.id) ||
    !body.id ||
    !natural(body.revision) ||
    !states.includes(body.status) ||
    typeof body.ticket !== 'string' ||
    !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(body.ticket)
  )
    return fail('payload', 400);
  const { meta } = await db
    .prepare(
      `UPDATE learner_reports SET status=?,revision=revision+1,changed_at=unixepoch()
    WHERE rowid=? AND ticket=? AND revision=? AND status<>?`,
    )
    .bind(body.status, body.id, body.ticket, body.revision, body.status)
    .run();
  if (!meta.changes) return fail('conflict', 409);
  return json({ revision: body.revision + 1, status: body.status });
}
