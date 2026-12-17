"""Optional authoring command. The prebuilt archives are restored by prepare_media.py."""
import json
from pathlib import Path
import subprocess
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parents[1]
def record(job):
    i, group = job
    with tempfile.TemporaryDirectory() as folder:
        text = Path(folder, "line.txt")
        def segment(line, voice):
            if line[:3] in ["A. ", "B. ", "C. ", "D. "]:
                line = "Option " + line[:1] + ". " + line[3:]
            text.write_text(line, encoding="utf-8")
            return subprocess.check_output(["ffmpeg", "-loglevel", "error", "-f", "lavfi",
                "-i", f"flite=textfile={text}:voice={voice}", "-ar", "16000", "-ac", "1", "-f", "s16le", "-"])
        part = group["part"]
        sound = bytes(12000)
        for n, line in enumerate(group["stimulus"].splitlines()):
            speaker = i % 2
            if part == 2 and n > 0:
                speaker = 1 - speaker
            if part == 3:
                speaker = (i+n) % 2
            sound += segment(line, ("slt", "rms")[speaker]) + bytes(15000 if part < 3 else 8200)
        assert len(sound) > 32000*5
        mp3 = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", "16000", "-ac", "1",
             "-i", "-", "-b:a", "40k", "-f", "mp3", "-"], input=sound)
        return group["id"], mp3

def build():
    js = "import {listening} from './dist/client/paper-listening.mjs';console.log(JSON.stringify(listening))"
    groups = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))
    with ThreadPoolExecutor(max_workers=3) as pool:
        clips = list(pool.map(record, enumerate(groups)))
    assert len(clips) == 54
    for start in range(0,len(clips),4):
        with zipfile.ZipFile(ROOT/"media"/f"toeic02-{start//4+1:02d}.zip","w") as out:
            for name,data in clips[start:start+4]:
                out.writestr(zipfile.ZipInfo("audio-exam/"+name+".mp3"),data,compress_type=zipfile.ZIP_DEFLATED)

if __name__ == "__main__":
    build()
