"""Regenerate original Aptis practice audio. Needs Node and ffmpeg with flite and libmp3lame."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import tempfile
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dest = root / 'dist/client/audio-aptis'
dest.mkdir(parents=True, exist_ok=True)
node = """
import {keyData} from './dist/client/key-data.mjs';
import {listening,listeningGroups,audioName} from './dist/client/aptis-audio.mjs';
for(const g of listeningGroups)for(let i=0;i<keyData[g].length;i++){
 for(const m of g==='speakers'?[false,true]:[false])
  console.log(JSON.stringify([audioName(g,i,m),listening(g,i,m).lines]));
}
"""
jobs = [json.loads(x) for x in subprocess.check_output(
    ['node','--input-type=module','-e',node], cwd=root).splitlines()]


def render(job):
    name, lines = job
    with tempfile.TemporaryDirectory() as tmp:
        args = ['ffmpeg','-loglevel','error','-nostdin','-y','-filter_complex_threads','1']
        filters = []
        for i, (voice, phrase) in enumerate(lines):
            path = Path(tmp) / f'{i}.txt'
            path.write_text(phrase, encoding='utf8')
            args.extend(['-f','lavfi','-i',f'flite=textfile={path}:voice={voice}'])
            filters.append(f'[{i}:a]aresample=16000,apad=pad_dur=0.36[s{i}]')
        filters.append(''.join(f'[s{i}]' for i in range(len(lines)))+
                       f'concat=n={len(lines)}:v=0:a=1,atempo=0.94,dynaudnorm=f=120:g=5:p=0.9:m=4[b]')
        subprocess.run([*args,'-filter_complex',';'.join(filters),'-map','[b]','-ar','16000',
                        '-c:a','libmp3lame','-b:a','24k','-threads','1',str(dest/name)],check=True)
    return name


def bundle(files, n):
    with ZipFile(root/'media'/f'aptis-{n:02d}.zip','w') as z:
        for name in files:
            info = ZipInfo('audio-aptis/'+name)
            z.writestr(info, (dest/name).read_bytes(), compress_type=ZIP_DEFLATED)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        files, size, number = [], 0, 1
        for name in pool.map(render, jobs):
            amount = (dest/name).stat().st_size
            if size + amount > 330000:
                bundle(files, number)
                files, size, number = [], 0, number+1
            files.append(name)
            size += amount
        bundle(files, number)
    print('Rendered',len(jobs),'tracks in',number,'archives.')
