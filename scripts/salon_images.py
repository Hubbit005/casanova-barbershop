"""Warianty zdjęć salonów: AVIF + WebP (+ JPEG jako fallback) w kilku szerokościach.
v2: oryginały w source/salon/ (salon_nova_park_1/2 to duplikaty salon_booksy_stanowiska / salon_lustro_stanowisko).
v3: zdjęcia z casanova-barbershop.pl i dwa wzory z Higgsfield w source/salon/www/ (lista: docs/projekt-v3/README.md, sekcja 10).
    Zdjęcia z casanova-barbershop.pl są własnością salonu i służą tylko w tym demo.
v4: 20 zdjęć z Higgsfield (GPT Image 2.6) w source/salon/ai/, na wzór prawdziwych salonów
    (lista i przydział: docs/projekt-v4/PROMPT.md, sekcja 4). Materiał koncepcyjny do czasu sesji zdjęciowej.
Uruchomienie: python3 scripts/salon_images.py            (wszystko)
              python3 scripts/salon_images.py --tylko-ai  (tylko v4)
"""
import sys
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


# v4: nazwa → (szerokości, kadr). Kadr (x0, y0, x1, y1) w ułamkach oryginału albo None.
AI_PORTRAIT = [480, 800, 1100, 1600]          # pion 1360 × 2048
AI_WIDE = [480, 800, 1100, 1600, 2000]        # poziom 2688 × 1520, panorama 2688 × 1152
AI = {
    "nova-wnetrze-ai": (AI_PORTRAIT, None),
    # na recepcji stoi cennik z cenami wymyślonymi przez AI: kadr kończy się nad tablicą
    "nova-recepcja-ai": (AI_PORTRAIT, (0, 0, 1, 0.56)),
    "askana-wnetrze-ai": (AI_PORTRAIT, None),
    "askana-stanowisko-ai": (AI_PORTRAIT, None),
    "mostowa-cegla-ai": (AI_PORTRAIT, None),
    "mostowa-detale-ai": (AI_PORTRAIT, None),
    "manhattan-wnetrze-ai": (AI_PORTRAIT, None),
    "manhattan-rzemioslo-ai": (AI_PORTRAIT, None),
    "karuzela-1-nova-narzedzia": (AI_WIDE, None),
    "karuzela-2-nova-kosmetyki": (AI_WIDE, None),
    "karuzela-3-askana-porsche": (AI_WIDE, None),
    "karuzela-4-askana-plakat": (AI_WIDE, None),
    "karuzela-5-mostowa-barber": (AI_WIDE, None),
    "karuzela-6-mostowa-poczekalnia": (AI_WIDE, None),
    "karuzela-7-manhattan-whisky": (AI_WIDE, None),
    "karuzela-8-manhattan-recznik": (AI_WIDE, None),
    # cennik z cenami AI (x 0,50–0,65, y 0,52–0,82): kadr bez tablicy, tylko maska Martini i korytarz
    "szeroki-nova-martini": (AI_WIDE, (0.05, 0, 0.80, 0.54)),
    "szeroki-askana-sala": (AI_WIDE, None),
    "szeroki-mostowa-sala": (AI_WIDE, None),
    "panorama-kontakt-nova": (AI_WIDE, None),
}


def export_ai():
    src = SRC / "ai"
    for slug, (widths, box) in AI.items():
        img = Image.open(src / f"{slug}.png").convert("RGB")
        if box:
            x0, y0, x1, y1 = box
            img = img.crop((round(x0 * img.width), round(y0 * img.height),
                            round(x1 * img.width), round(y1 * img.height)))
        ws = [w for w in widths if w < img.width] + ([img.width] if max(widths) >= img.width else [])
        for w in ws:
            h = round(img.height * w / img.width)
            r = img.resize((w, h), Image.LANCZOS) if w != img.width else img
            r.save(PUB / f"{slug}-{w}.avif", quality=55)
            r.save(PUB / f"{slug}-{w}.webp", quality=78, method=6)
        h = round(img.height * FALLBACK_W / img.width)
        img.resize((FALLBACK_W, h), Image.LANCZOS).save(
            PUB / f"{slug}-{FALLBACK_W}.jpg", quality=80, optimize=True, progressive=True)
        print(slug, img.size, ws)


def main():
    PUB.mkdir(parents=True, exist_ok=True)
    if "--tylko-ai" in sys.argv:
        export_ai()
        return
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
    export_ai()


if __name__ == "__main__":
    main()
