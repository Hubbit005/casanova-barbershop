"""Warianty zdjęć salonu NoVa Park (z Booksy) dla stron v2: AVIF + WebP + JPEG w kilku szerokościach.
Oryginały w source/salon/ (salon_nova_park_1/2 to duplikaty salon_booksy_stanowiska / salon_lustro_stanowisko).
Uruchomienie: python3 scripts/salon_images.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source" / "salon"
PUB = ROOT / "public" / "img"

JOBS = {
    # stanowiska z lustrami, logo Martini w tle (1875 × 1250)
    "salon-stanowiska": ("salon_booksy_stanowiska.jpg", [640, 960, 1440, 1875]),
    # lustro i stanowisko (1320 × 1914, pion)
    "salon-lustro": ("salon_lustro_stanowisko.jpg", [640, 960, 1320]),
}


def main():
    PUB.mkdir(parents=True, exist_ok=True)
    for name, (file, widths) in JOBS.items():
        img = Image.open(SRC / file).convert("RGB")
        for w in widths:
            if w > img.width:
                continue
            h = round(img.height * w / img.width)
            r = img.resize((w, h), Image.LANCZOS) if w != img.width else img
            r.save(PUB / f"{name}-{w}.avif", quality=58)
            r.save(PUB / f"{name}-{w}.webp", quality=80, method=6)
            r.save(PUB / f"{name}-{w}.jpg", quality=82, optimize=True, progressive=True)
        print(name, img.size)


if __name__ == "__main__":
    main()
