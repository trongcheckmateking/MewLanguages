import {
  label,
  normalizeCode,
  validCode,
  codeAlphabet,
  subjects,
  sizes,
  MAX_CLUBS,
  week,
} from '../dist/client/features/community/community-model.mjs';

const uuid = () => crypto.randomUUID();
const isId = (v) =>
  typeof v === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);
const fields = {
  create: ['name', 'track', 'goal', 'kind', 'nick', 'consent'],
  preview: ['code'],
  join: ['club', 'code', 'nick', 'consent'],
  rotate: ['club'],
  revoke: ['club'],
  remove: ['club', 'member'],
  cheer: ['club', 'member'],
  leave: ['club'],
  disband: ['club'],
};
function shape(payload) {
  if (!payload || typeof payload.action !== 'string' || !Object.hasOwn(fields, payload.action))
    return false;
  const keys = fields[payload.action];
  if (
    Object.keys(payload).length !== keys.length + 1 ||
    !keys.every((k) => Object.hasOwn(payload, k))
  )
    return false;
  if (
    (keys.includes('club') && !isId(payload.club)) ||
    (keys.includes('member') && !isId(payload.member))
  )
    return false;
  if (keys.includes('consent') && (payload.consent !== true || !label(payload.nick))) return false;
  if (keys.includes('code') && !validCode(payload.code)) return false;
  if (payload.action === 'create')
    return (
      !!label(payload.name, 32) &&
      typeof payload.kind === 'string' &&
      Object.hasOwn(sizes, payload.kind) &&
      typeof payload.track === 'string' &&
      Object.hasOwn(subjects, payload.track) &&
      Number.isInteger(payload.goal) &&
      payload.goal >= 1 &&
      payload.goal <= 7
    );
  return true;
}
async function hashCode(code) {
  const data = new TextEncoder().encode(normalizeCode(code));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function issue() {
  const code = Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (b) => codeAlphabet[b & 31],
  ).join('');
  return { code, digest: await hashCode(code), expires: Math.floor(Date.now() / 1000) + 48 * 3600 };
}
const summary = `c.club,c.name,c.track,c.goal,c.capacity,
   (SELECT count(*) FROM study_club_members m WHERE m.club=c.club) AS size`;
const withinCap = `(SELECT count(*) FROM study_club_members WHERE learner=?)<${MAX_CLUBS}`;

// Scope the score calculation to a single group in this same query. The user's
// private progress JSON, internal id, namespace and dates never reach clients.
async function list({ db, id, url, json, fail }) {
  const selected = url.searchParams.get('club');
  if (selected !== null && !isId(selected)) return fail('payload', 400);
  const { results: clubs } = await db
    .prepare(
      `SELECT ${summary},c.owner=? AS owner,
   CASE WHEN c.owner=? AND c.valid_until>unixepoch() THEN c.valid_until ELSE 0 END AS inviteUntil
   FROM study_club_members mine JOIN study_clubs c ON c.club=mine.club
   WHERE mine.learner=? ORDER BY mine.joined DESC,c.name,c.club`,
    )
    .bind(id, id, id)
    .all();
  const club = selected ? clubs.find((c) => c.club === selected) : clubs[0];
  if (!club && selected) return fail('unavailable', 404);
  const dates = week();
  if (!club) return json({ clubs: [], members: [], dates });
  const { results: members } = await db
    .prepare(
      `WITH roster AS (
   SELECT m.learner,m.member,m.nick,m.joined,mine.member AS self,c.owner=m.learner AS owner
   FROM study_club_members mine JOIN study_club_members m ON m.club=mine.club
   JOIN study_clubs c ON c.club=m.club WHERE mine.club=? AND mine.learner=?
 ), activity AS (
   SELECT r.member,count(DISTINCT d.key) AS days,max(d.key=?) AS today FROM roster r
   JOIN progress p ON p.learner_id=r.learner AND p.kind='study'
   JOIN json_each(p.content,'$.days') d
   WHERE d.type='object' AND d.key BETWEEN ? AND ? AND length(d.key)=10 AND date(d.key)=d.key
     AND d.key>=date(r.joined,'unixepoch','+7 hours')
     AND EXISTS (SELECT 1 FROM json_each(CASE d.type WHEN 'object' THEN d.value ELSE '{}' END) a WHERE a.type='true')
   GROUP BY r.member
 )
 SELECT r.member,r.nick,r.owner,r.self=r.member AS me,
    coalesce(a.days,0) AS days,coalesce(a.today,0) AS today,
    (SELECT count(*) FROM study_club_cheers WHERE club=? AND recipient=r.member AND day=?) AS cheers,
    EXISTS (SELECT 1 FROM study_club_cheers WHERE club=? AND sender=r.self AND recipient=r.member AND day=?) AS sent
 FROM roster r LEFT JOIN activity a ON a.member=r.member ORDER BY r.joined,r.member`,
    )
    .bind(
      club.club,
      id,
      dates.day,
      dates.monday,
      dates.day,
      club.club,
      dates.day,
      club.club,
      dates.day,
    )
    .all();
  if (!members.length) return fail('unavailable', 404);
  return json({ clubs, selected: club.club, members, dates });
}

export async function handleCommunity(ctx) {
  const { request, db, id, url, account, json, fail, parseBody } = ctx;
  if (!id || !account?.namespace || request.headers.get('x-mochi-learner') !== account.namespace)
    return fail('account_changed', 403);
  if (url.pathname !== '/api/community') return fail('route', 404);
  if (request.method === 'GET') return list(ctx);
  if (request.method !== 'POST') return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  )
    return fail('origin', 403);
  const data = await parseBody(request, 1024);
  if (!shape(data)) return fail('payload', 400);
  const { action, club, member } = data;
  // Count unsuccessful invitation checks too. Keep a single bounded row per account.
  const quota = await db
    .prepare(
      `INSERT INTO study_club_limits(learner,bucket,hits) VALUES(?,unixepoch()/60,1)
  ON CONFLICT(learner) DO UPDATE SET bucket=excluded.bucket,
    hits=CASE WHEN bucket=excluded.bucket THEN hits+1 ELSE 1 END
  WHERE bucket<>excluded.bucket OR hits<24`,
    )
    .bind(id)
    .run();
  if (!quota.meta.changes) return fail('slow_down', 429);
  const unavailable = () => fail('unavailable', 404);
  const nick = label(data.nick);
  if (action === 'create') {
    const key = uuid(),
      invite = await issue();
    // A full account creates neither a group nor an ownerless membership.
    const [insert] = await db.batch([
      db
        .prepare(
          `INSERT INTO study_clubs(club,owner,name,track,capacity,goal,invitation,valid_until)
       SELECT ?,?,?,?,?,?,?,? WHERE ${withinCap}`,
        )
        .bind(
          key,
          id,
          label(data.name, 32),
          data.track,
          sizes[data.kind],
          data.goal,
          invite.digest,
          invite.expires,
          id,
        ),
      db
        .prepare(
          `INSERT INTO study_club_members(club,learner,member,nick,nick_key)
       SELECT club,owner,?,?,? FROM study_clubs WHERE club=? AND owner=?`,
        )
        .bind(uuid(), nick, nick.toLowerCase(), key, id),
    ]);
    return insert.meta.changes
      ? json({ club: key, code: invite.code, expires: invite.expires }, 201)
      : fail('club_limit', 409);
  }
  if (action === 'preview' || action === 'join') {
    const digest = await hashCode(data.code);
    if (action === 'preview') {
      const row = await db
        .prepare(
          `SELECT ${summary} FROM study_clubs c
       WHERE invitation=? AND valid_until>unixepoch()`,
        )
        .bind(digest)
        .first();
      return row ? json(row) : unavailable();
    }
    const result = await db
      .prepare(
        `INSERT OR IGNORE INTO study_club_members(club,learner,member,nick,nick_key)
     SELECT c.club,?,?,?,? FROM study_clubs c
     WHERE c.club=? AND c.invitation=? AND c.valid_until>unixepoch()
       AND (SELECT count(*) FROM study_club_members m WHERE m.club=c.club)<c.capacity
       AND ${withinCap}`,
      )
      .bind(id, uuid(), nick, nick.toLowerCase(), club, digest, id)
      .run();
    return result.meta.changes ? json({ club }, 201) : fail('join_conflict', 409);
  }
  if (action === 'rotate' || action === 'revoke') {
    const next = action === 'rotate' ? await issue() : { digest: null, expires: 0 };
    const result = await db
      .prepare('UPDATE study_clubs SET invitation=?,valid_until=? WHERE club=? AND owner=?')
      .bind(next.digest, next.expires, club, id)
      .run();
    return result.meta.changes
      ? json({ club, code: next.code, expires: next.expires })
      : unavailable();
  }
  if (action === 'cheer') {
    const day = week().day;
    const result = await db
      .prepare(
        `INSERT INTO study_club_cheers(club,sender,recipient,day)
     SELECT mine.club,mine.member,target.member,? FROM study_club_members mine
     JOIN study_club_members target ON target.club=mine.club
     WHERE mine.club=? AND mine.learner=? AND target.member=? AND target.member<>mine.member
     ON CONFLICT(club,sender,recipient) DO UPDATE SET day=excluded.day WHERE day<>excluded.day`,
      )
      .bind(day, club, id, member)
      .run();
    return result.meta.changes ? json({ club }) : fail('cheer_unavailable', 409);
  }
  if (action === 'remove') {
    // Invalidate the invitation in the same batch to stop re-entry with a saved code.
    const [, result] = await db.batch([
      db
        .prepare(
          `UPDATE study_clubs SET invitation=NULL,valid_until=0
       WHERE club=? AND owner=? AND EXISTS (SELECT 1 FROM study_club_members WHERE club=? AND member=? AND learner<>?)`,
        )
        .bind(club, id, club, member, id),
      db
        .prepare(
          `DELETE FROM study_club_members WHERE club=? AND member=? AND learner<>?
       AND EXISTS (SELECT 1 FROM study_clubs WHERE club=? AND owner=?)`,
        )
        .bind(club, member, id, club, id),
    ]);
    return result.meta.changes ? json({ club }) : unavailable();
  }
  if (action === 'disband') {
    const result = await db
      .prepare('DELETE FROM study_clubs WHERE club=? AND owner=?')
      .bind(club, id)
      .run();
    return result.meta.changes ? json({ removed: true }) : unavailable();
  }
  if (action === 'leave') {
    const result = await db
      .prepare(
        `DELETE FROM study_club_members WHERE club=? AND learner=?
     AND EXISTS (SELECT 1 FROM study_clubs WHERE club=? AND owner<>?)`,
      )
      .bind(club, id, club, id)
      .run();
    return result.meta.changes ? json({ removed: true }) : unavailable();
  }
  return fail('payload', 400);
}
