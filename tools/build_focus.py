"""Render original mini-set scripts using the existing two Flite voices."""
import json
import subprocess
import zipfile
from concurrent.futures import ThreadPoolExecutor

from build_listening import ROOT, record


def build():
    js = """import {bonusSets} from './dist/client/bonus-exams.mjs';
    console.log(JSON.stringify(bonusSets.flatMap(s=>s.groups.filter(g=>g.part===4)
        .map((g,i)=>({...g,id:s.id+'-'+i})))));"""
    groups = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))
    assert len(groups) == 20
    with ThreadPoolExecutor(max_workers=3) as pool:
        clips = list(pool.map(record, enumerate(groups)))
    for start in range(0, len(clips), 4):
        with zipfile.ZipFile(ROOT / "media" / f"focus-{start//4+1:02d}.zip", "w") as out:
            for name, data in clips[start:start+4]:
                out.writestr(zipfile.ZipInfo("audio-exam/" + name + ".mp3"), data, compress_type=zipfile.ZIP_DEFLATED)


if __name__ == "__main__":
    build()
