import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { openDatabase } from './sqlite.mjs';
import assert from 'node:assert/strict';
const schema = readFileSync(new URL('../ops/postgres.sql', import.meta.url), 'utf8');
const columns = {
  learners: 'learner_id,namespace,created_at',
  progress: 'learner_id,kind,revision,content,updated_at',
  exam_attempts: 'learner_id,attempt_id,position,content',
  memberships: 'learner_id,revision,expires_at,change_id',
  membership_events: 'learner_id,revision,actor,action,expires_at,created_at',
  ai_usage: 'day,owner,calls',
};
const pending = [
  'learner_reports',
  'progress_transfers',
  'progress_snapshots',
  'exam_attempt_snapshots',
  'study_rooms',
  'chess_results',
  'study_clubs',
  'study_club_members',
  'study_club_cheers',
  'study_club_limits',
  'account_access',
  'access_events',
  'admin_questions',
  'admin_question_versions',
];
const excluded = ['auth_sessions', 'oauth_requests', 'auth_limits', 'migrations'];
export async function rehearse(db, pg) {
  const totals = {};
  db.exec('BEGIN');
  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map((t) => t.name);
    assert.deepEqual(
      tables.filter((name) => !excluded.includes(name)).sort(),
      [...Object.keys(columns), ...pending].sort(),
      'Unmapped table',
    );
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
    await pg.transaction(async (tx) => {
      await tx.exec(schema);
      for (const table of [...Object.keys(columns), ...pending]) {
        const names = columns[table]?.split(',');
        if (names)
          assert.deepEqual(
            db
              .prepare('PRAGMA table_info(' + table + ')')
              .all()
              .map((c) => c.name)
              .sort(),
            [...names].sort(),
          );
        let n = 0;
        for (const row of db.prepare('SELECT * FROM ' + table).iterate()) {
          if (names)
            await tx.query(
              `INSERT INTO mew_stage.${table} (${columns[table]}) VALUES (${names.map((_, i) => '$' + (i + 1))})`,
              names.map((name) => row[name]),
            );
          else
            await tx.query('INSERT INTO mew_stage.pending_modules VALUES ($1,$2)', [
              table,
              JSON.stringify(row),
            ]);
          n++;
        }
        const result = names
          ? await tx.query('SELECT count(*) AS total FROM mew_stage.' + table)
          : await tx.query(
              'SELECT count(*) AS total FROM mew_stage.pending_modules WHERE module=$1',
              [table],
            );
        assert.equal(Number(result.rows[0].total), n);
        totals[table] = n;
      }
    });
    return totals;
  } finally {
    db.exec('ROLLBACK');
  }
}
if (fileURLToPath(import.meta.url) === resolve(process.argv[1] || '')) {
  const { db } = openDatabase();
  const pg = new PGlite();
  try {
    const namespace = crypto.randomUUID();
    db.prepare("INSERT INTO learners(learner_id,namespace) VALUES('test',?)").run(namespace);
    db.exec(`INSERT INTO progress VALUES('test','exams',3,'["exam-rows-2",{"active":null},"demo"]',100);
   INSERT INTO exam_attempts VALUES('test','answer',0,'{"id":"answer","notes":"mèo 猫"}');
   INSERT INTO memberships VALUES('test',1,1000,'00000000-0000-4000-8000-000000000001');
   INSERT INTO membership_events VALUES('test',1,'owner','grant',1000,100);
   INSERT INTO ai_usage VALUES('2026-12-18','test',2);
   CREATE TABLE auth_sessions(secret text);
   INSERT INTO auth_sessions VALUES('ignored');
   INSERT INTO learner_reports(learner_id,ticket,category,content,elapsed_ms) VALUES('test','report1','idea','demo1',1);`);
    db.exec("UPDATE memberships SET change_id='invalid'");
    await assert.rejects(rehearse(db, pg), /uuid/i);
    db.prepare('UPDATE memberships SET change_id=?').run(crypto.randomUUID());
    const totals = await rehearse(db, pg);
    assert.equal(
      Object.values(totals).reduce((a, b) => a + b, 0),
      7,
    );
    assert.equal(
      (await pg.query(`SELECT content->>'notes' AS note FROM mew_stage.exam_attempts`)).rows[0]
        .note,
      'mèo 猫',
    );
    assert.equal(
      (await pg.query(`SELECT to_regclass('mew_stage.auth_sessions') AS table_id`)).rows[0]
        .table_id,
      null,
    );
    await assert.rejects(
      pg.exec(`INSERT INTO mew_stage.progress VALUES ('missing','x',1,'{}',0)`),
      /foreign key/i,
    );
    await assert.rejects(rehearse(db, pg), /already exists/i);
    console.log(
      'PostgreSQL rehearsal OK · 6 typed tables, 14 archived modules · rollback, FK, Unicode, no session import',
    );
  } finally {
    db.close();
    await pg.close();
  }
}
