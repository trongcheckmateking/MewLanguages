// Local-only concurrency check. Never contacts production or uses real identities.
import assert from 'node:assert/strict';
import { openDatabase } from './sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
const levels = process.argv.includes('--scale') ? [100, 1000, 10000] : [100];
for (const count of levels) await check(count);
async function check(count) {
  const { db, binding } = openDatabase();
  const base = 'https://local.invalid',
    times = [],
    concurrency = 20;
  let conflicts = 0;
  async function hit(i, path, payload, ns = '') {
    const start = performance.now();
    const req = new Request(base + '/api/' + path, {
      method: payload ? 'PUT' : 'GET',
      headers: { origin: base, 'content-type': 'application/json', 'x-mochi-learner': ns },
      body: JSON.stringify(payload),
    });
    const r = await handleApi(req, binding, 'test-' + i);
    const data = await r.json();
    times.push(performance.now() - start);
    return { data, status: r.status };
  }
  async function simulate(i) {
    const {
      data: { namespace },
    } = await hit(i, 'me');
    const data = {
      toeic: {
        start: 't0',
        target: 650,
        days: [1, 2, 5],
        minutes: 15,
        by: '',
        method: 'mixed',
        focus: 'auto',
        at: i,
        round: 0,
        reports: [],
      },
    };
    const save = (revision, minutes) =>
      hit(
        i,
        'progress/goals',
        { revision, data: { toeic: { ...data.toeic, minutes } } },
        namespace,
      );
    assert.equal((await save(0, 15)).status, 200);
    const both = await Promise.all([save(1, 30), save(1, 45)]);
    assert.deepEqual(both.map((x) => x.status).sort(), [200, 409]);
    conflicts++;
    const {
      data: { docs },
    } = await hit(i, 'me');
    assert.equal(docs.goals.revision, 2);
    assert.equal(docs.goals.data.toeic.at, i);
  }
  try {
    for (let i = 0; i < count; i += concurrency)
      await Promise.all(Array.from({ length: concurrency }, (_, j) => simulate(i + j)));
    const docs = db
      .prepare('SELECT count(*) AS n, sum(length(content)) AS bytes FROM progress')
      .get();
    assert.equal(docs.n, count);
    times.sort((a, b) => a - b);
    console.log(
      JSON.stringify({
        backend: 'in-process SQLite',
        accounts: count,
        concurrency,
        requests: times.length,
        expectedConflicts: conflicts,
        p95ms: +times[Math.ceil(times.length * 0.95) - 1].toFixed(2),
        goalBytes: docs.bytes,
        databaseBytes: db
          .prepare(
            'SELECT page_size*page_count AS bytes FROM pragma_page_size(),pragma_page_count()',
          )
          .get().bytes,
      }),
    );
  } finally {
    db.close();
  }
}
