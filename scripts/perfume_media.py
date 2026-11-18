"""Media podstrony perfum z generacji Higgsfield (source/higgsfield/).

- scena trzech flakonów: public/img/scena-perf-<w>.{avif,webp,jpg}
- plakat rozdziału (pierwsza klatka / wycinek sceny): public/media/<id>/poster-<w>.{avif,webp}
- klatki filmu do odtwarzania przewijaniem: public/media/<id>/d/NNN.webp (komputer, 1280 px)
  i public/media/<id>/m/NNN.webp (telefon, 720 px)
- manifest: src/js/perfume/media.json (liczba klatek, czy jest film)

Uruchomienie: python3 scripts/perfume_media.py   (wymaga pillow z AVIF i ffmpeg)
"""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HF = ROOT / "source" / "higgsfield"
PUB = ROOT / "public"
FRAMES = 120  # klatek na film (płynne przewijanie przy rozsądnej wadze)

# położenie środka flakonu w scenie (ułamki szerokości / wysokości kadru scena_4k.png)
PERFUMES = [
    {"id": "n1", "x": 0.216, "film": "n1_film.mp4", "poster": "n1_klatka_2k.png"},
    {"id": "n2", "x": 0.500, "film": "n2_film.mp4", "poster": "n2_klatka_2k.png"},
    {"id": "n3", "x": 0.784, "film": "n3_film.mp4", "poster": "n3_klatka_2k.png"},
]


def save_variants(img, out_base, widths, jpeg=False, q_avif=58, q_webp=80):
    out_base.parent.mkdir(parents=True, exist_ok=True)
    for w in widths:
        if w > img.width:
            continue
        r = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
        r.save(f"{out_base}-{w}.avif", quality=q_avif)
        r.save(f"{out_base}-{w}.webp", quality=q_webp, method=6)
        if jpeg:
            r.save(f"{out_base}-{w}.jpg", quality=82, optimize=True, progressive=True)


def poster_from_scene(scene, x):
    # wycinek 16:9 wokół flakonu (gdy nie ma osobnej klatki z Higgsfield)
    W, H = scene.size
    cw = int(W * 0.5)
    ch = round(cw * 9 / 16)
    cx = int(W * x)
    x0 = max(0, min(W - cw, cx - cw // 2))
    y0 = max(0, min(H - ch, int(H * 0.47) - ch // 2))
    return scene.crop((x0, y0, x0 + cw, y0 + ch))


def frames(video, out_dir, width, quality):
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True)
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)]).strip())
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([
            "ffmpeg", "-v", "error", "-i", str(video), "-vf", f"fps={FRAMES / dur},scale={width}:-2:flags=lanczos",
            "-frames:v", str(FRAMES), f"{tmp}/%03d.png"], check=True)
        files = sorted(Path(tmp).glob("*.png"))
        for i, f in enumerate(files):
            Image.open(f).convert("RGB").save(out_dir / f"{i:03d}.webp", quality=quality, method=6)
        return len(files)


def main():
    scene = Image.open(HF / "scena_4k.png").convert("RGB")
    save_variants(scene, PUB / "img" / "scena-perf", [960, 1440, 1920, 2752], jpeg=True)
    manifest = {}
    for p in PERFUMES:
        d = PUB / "media" / p["id"]
        src = HF / p["poster"]
        poster = Image.open(src).convert("RGB") if src.exists() else poster_from_scene(scene, p["x"])
        save_variants(poster, d / "poster", [720, 1280, 1920])
        n = 0
        film = HF / p["film"]
        if film.exists():
            n = frames(film, d / "d", 1280, 72)
            frames(film, d / "m", 720, 68)
        manifest[p["id"]] = {"frames": n}
        print(p["id"], "klatki:", n)
    (ROOT / "src" / "js" / "perfume" / "media.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
