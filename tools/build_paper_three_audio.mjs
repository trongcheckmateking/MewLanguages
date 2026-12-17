// Rebuild Paper 03 source recordings with FFmpeg + libflite and pack them
// using the same media/ ZIP layout as the other practice papers.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { paperThreeGroups } from '../dist/client/features/exams/paper-three/index.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'mew-paper03-'));
const dir = join(temp, 'audio-exam');
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd: temp });
const files = paperThreeGroups.filter((g) => g.speech);

try {
  mkdirSync(dir);
  ff(['-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', '0.55', 'gap.wav']);
  for (const group of files) {
    const list = [];
    const audioText = (line) =>
      line.text.replaceAll('–', '-').replaceAll('’', "'").replaceAll('…', '.');
    for (const [i, line] of group.speech.entries()) {
      const path = 'line-' + i + '.txt';
      writeFileSync(join(temp, path), audioText(line));
      ff([
        '-f',
        'lavfi',
        '-i',
        'flite=voice=' + line.voice + ':textfile=' + path,
        '-af',
        'atempo=0.92',
        '-ar',
        '22050',
        '-ac',
        '1',
        'line-' + i + '.wav',
      ]);
      if (i !== 0) list.push("file 'gap.wav'");
      list.push("file 'line-" + i + ".wav'");
    }
    writeFileSync(join(temp, 'lines.txt'), list.join('\n'));
    ff([
      '-f',
      'concat',
      '-safe',
      '1',
      '-i',
      'lines.txt',
      '-map_metadata',
      '-1',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '40k',
      join(dir, group.id + '.mp3'),
    ]);
  }
  const zipSource = [
    'import pathlib, sys, zipfile',
    'root, cwd = map(pathlib.Path, sys.argv[1:])',
    'files = sorted((cwd / "audio-exam").glob("*.mp3"))',
    'for i in range(0, len(files), 9):',
    '  with zipfile.ZipFile(root / "media" / f"de-luyen-03-{i // 9 + 1:02}.zip", "w") as out:',
    '    for path in files[i:i+9]:',
    '      entry = zipfile.ZipInfo(path.relative_to(cwd).as_posix())',
    '      out.writestr(entry, path.read_bytes())',
  ].join('\n');
  execFileSync('python3', ['-c', zipSource, root, temp], { stdio: 'inherit' });
  console.log('Paper 03 audio:', files.length, 'clips');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
