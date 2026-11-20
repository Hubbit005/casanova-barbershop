"""Warianty zdjęć salonów: AVIF + WebP (+ JPEG jako fallback) w kilku szerokościach.
v2: oryginały w source/salon/ (salon_nova_park_1/2 to duplikaty salon_booksy_stanowiska / salon_lustro_stanowisko).
v3: zdjęcia z casanova-barbershop.pl i dwa wzory z Higgsfield w source/salon/www/ (lista: docs/projekt-v3/README.md, sekcja 10).
    Zdjęcia z casanova-barbershop.pl są własnością salonu i służą tylko w tym demo.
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

# v3: nazwa → szerokości. Pionowe zdjęcia salonów 1103–1703 px szerokości.
PORTRAIT = [480, 800, 1100]
WWW = {
    "nova_wnetrze": PORTRAIT, "nova_sciana": PORTRAIT, "nova_recepcja": PORTRAIT,
    "nova_kosmetyki": PORTRAIT, "nova_narzedzia": PORTRAIT,
    "askana_wnetrze": PORTRAIT, "askana_porsche": PORTRAIT,
    "askana_stanowisko": PORTRAIT, "askana_detale": PORTRAIT,
    "mostowa_zespol": PORTRAIT, "mostowa_wnetrze": PORTRAIT, "mostowa_detale": PORTRAIT,
    "manhattan_wnetrze": PORTRAIT + [1600], "manhattan_rzemioslo": PORTRAIT + [1600],
    "barber_przy_pracy_wzor": [600, 960, 1400],   # O nas, góra (pion 3:4)
    "rzad_foteli_wzor": [800, 1280, 1920],         # O nas, „charakter” (16:9)
}
FALLBACK_W = 800  # JPEG tylko w jednej szerokości, dla przeglądarek bez AVIF/WebP


def export_www():
    src = SRC / "www"
    for name, widths in WWW.items():
        file = next(src.glob(f"{name}.*"))
        img = Image.open(file).convert("RGB")
        slug = name.replace("_", "-")
        for w in widths:
            w = min(w, img.width)
            h = round(img.height * w / img.width)
            r = img.resize((w, h), Image.LANCZOS) if w != img.width else img
            r.save(PUB / f"{slug}-{w}.avif", quality=55)
            r.save(PUB / f"{slug}-{w}.webp", quality=78, method=6)
        fw = min(FALLBACK_W, img.width)
        img.resize((fw, round(img.height * fw / img.width)), Image.LANCZOS).save(
            PUB / f"{slug}-{fw}.jpg", quality=80, optimize=True, progressive=True)
        print(slug, img.size)

    # Porsche bez tła: zachowujemy kanał alfa (AVIF + WebP + PNG fallback)
    car = Image.open(ROOT / "docs" / "projekt-v3" / "zdjecia" / "porsche_wyciete.png").convert("RGBA")
    for w in [640, 960, 1292]:
        r = car.resize((w, round(car.height * w / car.width)), Image.LANCZOS) if w != car.width else car
        r.save(PUB / f"porsche-{w}.avif", quality=60)
        r.save(PUB / f"porsche-{w}.webp", quality=82, method=6)
    car.resize((960, round(car.height * 960 / car.width)), Image.LANCZOS).save(PUB / "porsche-960.png", optimize=True)
    print("porsche", car.size)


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
    export_www()


if __name__ == "__main__":
    main()
