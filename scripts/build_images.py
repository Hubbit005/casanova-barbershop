"""Generuje obrazy strony z oryginałów w source/ (AVIF + WebP + JPEG, kilka szerokości).
Uruchomienie: python3 scripts/cut_bottles.py && python3 scripts/build_images.py && python3 scripts/hero_layers.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source"
PUB = ROOT / "public" / "img"
ASSETS = ROOT / "src" / "assets"


def variants(img, name, widths, jpeg=True, q_webp=78, q_avif=55):
    PUB.mkdir(parents=True, exist_ok=True)
    for w in widths:
        if w > img.width:
            continue
        h = round(img.height * w / img.width)
        r = img.resize((w, h), Image.LANCZOS)
        r.save(PUB / f"{name}-{w}.webp", quality=q_webp, method=6)
        r.save(PUB / f"{name}-{w}.avif", quality=q_avif)
        if jpeg and r.mode == "RGB":
            r.save(PUB / f"{name}-{w}.jpg", quality=80, optimize=True, progressive=True)


def main():
    # Hero: warstwy generuje scripts/hero_layers.py (tło B + fotel wycięty z kadru A).
    # Open Graph 1200x630 z kadru hero A (salon z fotelem)
    hero = Image.open(SRC / "higgsfield" / "hero_A_4k.png").convert("RGB")
    og = hero.resize((1200, round(1200 * hero.height / hero.width)), Image.LANCZOS)
    top = (og.height - 630) // 2
    og.crop((0, top, 1200, top + 630)).save(PUB / "og.jpg", quality=82)

    for n in ["N1_barber", "N2_noir", "N3_warta"]:
        im = Image.open(ASSETS / "perfumy" / f"{n}_flakon.png")
        variants(im, n.lower(), [200, 300, 450, 600], jpeg=False, q_webp=86, q_avif=62)

    for n in ["04_strzyzenie", "05_broda"]:
        im = Image.open(SRC / "ilustracje" / f"{n}.png").convert("RGB")
        variants(im, n.split("_", 1)[1], [360, 540, 720], jpeg=False)


if __name__ == "__main__":
    main()
