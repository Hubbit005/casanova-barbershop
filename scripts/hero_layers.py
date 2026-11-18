"""Warstwy hero z generacji Higgsfield: czyste tło (B) + fotel wycięty z kadru A.

Kadr A (z fotelem) i B (bez fotela) pochodzą z tej samej sceny, więc fotel wycięty z A ma
perspektywę i światło tła. Wycięcie: OpenCV GrabCut z ręcznymi wskazówkami (prostokąty
w układzie podglądu 1376 px szerokości), liczone w rozdzielczości roboczej.

Uruchomienie: python3 scripts/hero_layers.py [wide|tall ...]
Wymaga: pillow (z AVIF), numpy, opencv-python-headless.
Wynik: source/higgsfield/hero_<wariant>_fotel.png (podgląd wycięcia, RGBA)
       public/img/hero-<wariant>-bg-<w>.{avif,webp,jpg}, hero-<wariant>-fotel-<w>.{avif,webp}
       src/js/hero-layout.json (położenie fotela w % kadru, do pozycjonowania warstw)
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HF = ROOT / "source" / "higgsfield"
PUB = ROOT / "public" / "img"

FG, BG, PR_FG, PR_BG = cv2.GC_FGD, cv2.GC_BGD, cv2.GC_PR_FGD, cv2.GC_PR_BGD

VARIANTS = {
    # kadr szeroki 16:9 (komputer, tablet poziomo)
    "wide": {
        "a": "hero_A_4k.png",
        "b": "hero_B_4k.png",
        "work": 2752,
        "ref": 1376,
        "bg_widths": [960, 1440, 1920, 2752],
        "hints": [
            ((440, 445, 945, 768), PR_BG), ((325, 715, 470, 768), PR_BG), ((915, 715, 1060, 768), PR_BG),
            ((600, 445, 790, 560), PR_FG), ((470, 545, 915, 768), PR_FG),
            ((625, 470, 765, 540), FG), ((490, 580, 900, 768), FG), ((520, 552, 870, 580), FG),
            ((370, 745, 445, 768), FG), ((945, 745, 1015, 768), FG),
            ((325, 640, 455, 722), BG), ((930, 640, 1060, 722), BG),
            ((470, 470, 598, 535), BG), ((792, 470, 920, 535), BG), ((600, 430, 790, 452), BG),
        ],
    },
}


def cut(name, v):
    A = cv2.imread(str(HF / v["a"]))
    H0, W0 = A.shape[:2]
    W = v["work"]
    H = round(H0 * W / W0)
    a = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA)
    k = W / v["ref"]
    m = np.full((H, W), BG, np.uint8)
    for (x0, y0, x1, y1), val in v["hints"]:
        m[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = val
    cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    fg = np.where((m == FG) | (m == PR_FG), 255, 0).astype(np.uint8)
    # tylko duże fragmenty, bez drobnych wysp; dziury wewnątrz fotela wypełnione
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    keep = np.zeros_like(fg)
    for i in range(1, n):
        if st[i][4] > 200 * k * k:
            keep[lab == i] = 255
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(255 - keep)
    for i in range(1, n2):
        x, y, ww, hh, ar = st2[i]
        if ar < 3000 * k * k and x > 0 and x + ww < W and y > 0:
            keep[lab2 == i] = 255
    # miękka krawędź: zwężenie o ~1 px (bez obwódki tła) + rozmycie
    alpha = cv2.erode(keep.astype(np.float32) / 255, np.ones((2, 2), np.uint8))
    alpha = cv2.GaussianBlur(alpha, (0, 0), 1.2)
    alpha[-3:, :] = np.maximum(alpha[-3:, :], alpha[-4:-3, :])  # fotel ucięty dolną krawędzią kadru

    rgb = np.asarray(Image.open(HF / v["a"]).convert("RGB").resize((W, H), Image.LANCZOS))
    ys, xs = np.where(alpha > 0.01)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    rgba = np.dstack([rgb, (alpha * 255).clip(0, 255).astype(np.uint8)])[y0:y1, x0:x1]
    chair = Image.fromarray(rgba, "RGBA")
    chair.save(HF / f"hero_{name}_fotel.png", optimize=True)
    return chair, {"x": x0 / W * 100, "y": y0 / H * 100, "w": (x1 - x0) / W * 100, "h": (y1 - y0) / H * 100,
                   "ratio": W / H}


def export(name, v, chair):
    PUB.mkdir(parents=True, exist_ok=True)
    bg = Image.open(HF / v["b"]).convert("RGB")
    for w in v["bg_widths"]:
        r = bg.resize((w, round(bg.height * w / bg.width)), Image.LANCZOS)
        r.save(PUB / f"hero-{name}-bg-{w}.avif", quality=58)
        r.save(PUB / f"hero-{name}-bg-{w}.webp", quality=80, method=6)
        r.save(PUB / f"hero-{name}-bg-{w}.jpg", quality=82, optimize=True, progressive=True)
        cw = round(chair.width * w / v["work"])
        c = chair.resize((cw, round(chair.height * cw / chair.width)), Image.LANCZOS)
        c.save(PUB / f"hero-{name}-fotel-{cw}.avif", quality=62)
        c.save(PUB / f"hero-{name}-fotel-{cw}.webp", quality=84, method=6)
        print(name, w, "->", f"fotel {cw}")


def main():
    names = sys.argv[1:] or list(VARIANTS)
    layout_path = ROOT / "src" / "js" / "hero-layout.json"
    layout = json.loads(layout_path.read_text()) if layout_path.exists() else {}
    for name in names:
        v = VARIANTS[name]
        chair, box = cut(name, v)
        export(name, v, chair)
        layout[name] = {k: round(val, 4) for k, val in box.items()}
        print(name, layout[name])
    layout_path.write_text(json.dumps(layout, indent=2) + "\n")


if __name__ == "__main__":
    main()
