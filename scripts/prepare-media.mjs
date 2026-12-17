import { paperThreeGroups } from '../dist/client/features/exams/paper-three/index.mjs';
import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// The Git checkout carries archives. A prebuilt site may already include all MP3s.
const restore = fileURLToPath(new URL('../tools/prepare_media.py', import.meta.url));
if (existsSync(restore)) {
  let result;
  for (const cmd of process.platform === 'win32'
    ? ['py', 'python', 'python3']
    : ['python3', 'python']) {
    result = spawnSync(cmd, [restore], { stdio: 'inherit' });
    if (result.error?.code !== 'ENOENT') break;
  }
  if (result.status !== 0) throw Error('Cần Python 3 để khôi phục âm thanh từ thư mục media.');
}
for (const [name, count] of Object.entries({
  audio: 1234,
  'audio-exam': 182,
  'audio-aptis': 316,
})) {
  const dir = new URL('../dist/client/' + name + '/', import.meta.url);
  if (!existsSync(dir) || readdirSync(dir).filter((x) => x.endsWith('.mp3')).length < count)
    throw Error('Thiếu tệp MP3 trong ' + name + '. Kiểm tra gói học liệu trước khi chạy lại.');
}

for (const { id, speech } of paperThreeGroups) {
  if (speech && !existsSync(new URL('../dist/client/audio-exam/' + id + '.mp3', import.meta.url))) {
    throw Error('Thiếu âm thanh Đề luyện 03: ' + id);
  }
}
