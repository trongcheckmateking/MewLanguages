import { fileURLToPath } from 'node:url';
import { DatabaseSync, backup } from 'node:sqlite';
import { chmod, copyFile, link, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';

async function checksum(file) {
  const hash = createHash('sha256');
  for await (const part of createReadStream(file)) hash.update(part);
  return hash.digest('hex');
}
function checkAndInvalidate(file) {
  const copy = new DatabaseSync(file);
  try {
    copy.exec('PRAGMA secure_delete=ON;PRAGMA journal_mode=DELETE');
    for (const table of ['auth_sessions', 'oauth_requests', 'auth_limits']) {
      if (copy.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?").get(table))
        copy.exec('DELETE FROM ' + table);
    }
    copy.prepare('SELECT learner_id FROM learners LIMIT 1').get();
    copy.prepare('SELECT content FROM progress LIMIT 1').get();
    if (
      copy.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
      copy.prepare('PRAGMA foreign_key_check').get()
    )
      throw Error('SQLite validation failed');
  } finally {
    copy.close();
  }
}

export async function snapshot(source, folder) {
  const live = new DatabaseSync(source, { readOnly: true });
  let dir;
  try {
    await mkdir(folder, { recursive: true, mode: 0o700 });
    dir = await mkdtemp(join(folder, 'mew-' + Date.now() + '-'));
    const path = join(dir, 'study.sqlite');
    await backup(live, path);
    await chmod(path, 0o600);
    checkAndInvalidate(path);
    await writeFile(join(dir, 'sha256'), await checksum(path), { flag: 'wx', mode: 0o600 });
    return dir;
  } catch (e) {
    if (dir) await rm(dir, { recursive: true, force: true });
    throw e;
  } finally {
    live.close();
  }
}
export async function restore(dir, destination) {
  const temp = await mkdtemp(join(dirname(destination), '.restore-'));
  try {
    const file = join(temp, 'copy.sqlite');
    await copyFile(join(dir, 'study.sqlite'), file);
    await chmod(file, 0o600);
    if ((await checksum(file)) !== (await readFile(join(dir, 'sha256'), 'utf8')))
      throw Error('Checksum mismatch');
    checkAndInvalidate(file);
    // Never replace a database, even if another restore finished concurrently.
    await link(file, destination);
    return destination;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
if (fileURLToPath(import.meta.url) === resolve(process.argv[1] || '')) {
  const [, , command, source, target] = process.argv;
  if (!source || !target || !['snapshot', 'restore'].includes(command))
    throw Error('snapshot <sqlite> <directory> | restore <snapshot-directory> <new-file>');
  console.log(await (command === 'snapshot' ? snapshot : restore)(source, target));
}
