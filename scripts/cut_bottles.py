"""Wycina flakon (panel FRONT) i etykietę (panel LABEL) z kart katalogowych.

Tło studyjne jest szare z łagodnym gradientem. Model tła: wielomian 2. stopnia
dopasowany do pikseli poza obrysem flakonu. Alfa: matting różnicowy wobec modelu
tła, wewnątrz sylwetki minimalna alfa dla szkła (szkło zostaje półprzezroczyste).
Uruchomienie: python3 scripts/cut_bottles.py
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source" / "perfumy"
OUT = ROOT / "src" / "assets" / "perfumy"
DEBUG = Path(sys.argv[1]) if len(sys.argv) > 1 else None

# Panel FRONT (lewy górny) i LABEL (prawy dolny) w pikselach karty 3840x2160
FRONT = (13, 12, 785, 960)
LABEL = (3010, 1080, 3828, 2040)
GLASS_ALPHA = 0.20


def fit_background(img, mask_bg):
    h, w, _ = img.shape
    yy, xx = np.mgrid[0:h, 0:w]
    x = xx / w - 0.5
    y = yy / h - 0.5
    A = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    Ab = A[mask_bg]
    B = np.zeros_like(img)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(Ab, img[..., c][mask_bg], rcond=None)
        B[..., c] = A @ coef
    return B


def cut(name):
    card = Image.open(SRC / f"{name}_karta.png").convert("RGB")
    img = np.asarray(card.crop(FRONT)).astype(np.float64)
    h, w, _ = img.shape

    # 1. zgrubny obrys: piksele wyraźnie inne niż mediana tła
    border = np.concatenate([img[:20].reshape(-1, 3), img[:, :20].reshape(-1, 3), img[:, -20:].reshape(-1, 3)])
    med = np.median(border, 0)
    rough = np.abs(img - med).max(-1) > 18
    rough = ndi.binary_dilation(rough, iterations=25)
    B = fit_background(img, ~rough)

    D = np.abs(img - B).max(-1)
    # 2. sylwetka: próg + wypełnienie wierszami (flakon jest wypukły w poziomie)
    core = D > 10
    core = ndi.binary_opening(core, iterations=2)
    lab, n = ndi.label(core)
    sizes = ndi.sum(core, lab, range(1, n + 1))
    core = lab == (np.argmax(sizes) + 1)
    sil = np.zeros_like(core)
    for yy in range(h):
        xs = np.where(core[yy])[0]
        if len(xs):
            sil[yy, xs[0]:xs[-1] + 1] = True
    # przytnij do kolumn korpusu (usuwa cień rzucany na podłogę studia obok flakonu)
    ys = np.where(sil.any(1))[0]
    mid = sil[ys[0] + int(0.45 * len(ys)): ys[0] + int(0.7 * len(ys))]
    cols = np.where(mid.mean(0) > 0.5)[0]
    bx0, bx1 = cols[0], cols[-1]
    sil[:, :max(0, bx0 - 2)] = False
    sil[:, bx1 + 3:] = False
    # krawędzie sylwetki odrobinę miękkie
    sil = ndi.binary_closing(sil, iterations=3)
    soft = np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))) / 255.0

    # 3. alfa: różnica od tła (nieprzezroczyste części) albo minimalna alfa szkła
    a_diff = np.clip((D - 6) / 60.0, 0, 1)
    # duże kryjące obszary (etykieta, płyn, zakrętka, kołnierz) = pełna alfa; cienkie refleksy szkła odpadają w otwarciu
    solid = ndi.binary_closing(D > 28, iterations=3)
    solid = ndi.binary_opening(solid, iterations=10) & sil
    solid_soft = np.asarray(Image.fromarray((solid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))) / 255.0
    alpha = np.maximum(np.maximum(a_diff, GLASS_ALPHA), solid_soft) * soft
    alpha = np.clip(alpha, 0, 1)

    # 4. odmieszanie koloru: F = (I - (1-a) B) / a ; dla szkła nie pozwalamy na szary nalot
    a = np.maximum(alpha, 1e-3)[..., None]
    F = (img - (1 - a) * B) / a
    # tam, gdzie szkło jest bliskie tłu, kolor = jasny chłodny połysk zamiast szarości
    F = np.clip(F, 0, 255)

    rgba = np.dstack([F, alpha * 255]).astype(np.uint8)
    ys, xs = np.where(alpha > 0.02)
    y0, y1 = ys.min(), ys.max() + 1
    cx = (bx0 + bx1) / 2
    half = max(cx - xs.min(), xs.max() + 1 - cx)
    x0, x1 = int(round(cx - half)), int(round(cx + half))
    pad = 4
    # dół bez marginesu: dolna krawędź obrazka = dno flakonu
    rgba = rgba[max(0, y0 - pad):y1, max(0, x0 - pad):x1 + pad]
    out = Image.fromarray(rgba, "RGBA")
    OUT.mkdir(parents=True, exist_ok=True)
    out.save(OUT / f"{name}_flakon.png", optimize=True)

    # etykieta: kremowy prostokąt w panelu LABEL
    lab_img = np.asarray(card.crop(LABEL)).astype(np.float64)
    cream = (lab_img.min(-1) > 185) & (lab_img.max(-1) - lab_img.min(-1) < 40)
    rows = np.where(cream.mean(1) > 0.6)[0]
    y0, y1 = rows.min(), rows.max()
    cols = np.where(cream[y0:y1].mean(0) > 0.6)[0]
    runs = np.split(cols, np.where(np.diff(cols) > 12)[0] + 1)
    run = max(runs, key=len)  # najdłuższy ciągły zakres = etykieta
    x0, x1 = run[0], run[-1]
    m = 4
    label = card.crop((LABEL[0] + x0 + m, LABEL[1] + y0 + m, LABEL[0] + x1 - m, LABEL[1] + y1 - m))
    label.save(OUT / f"{name}_etykieta.jpg", quality=88)

    if DEBUG:
        for bg, nm in [((0, 0, 0), "black"), ((90, 60, 45), "brown")]:
            base = Image.new("RGBA", out.size, bg + (255,))
            base.alpha_composite(out)
            base.convert("RGB").save(DEBUG / f"{name}_{nm}.jpg")
    print(name, out.size, label.size)


if __name__ == "__main__":
    for n in ["N1_barber", "N2_noir", "N3_warta"]:
        cut(n)
