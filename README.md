# Casanova Barbershop: strona koncepcyjna

Projekt koncepcyjny strony głównej (one-page) i linii perfum **Kolekcja Nº** dla Casanova Barbershop z Gorzowa Wielkopolskiego. **Nie jest to oficjalna strona marki.** Strona ma `noindex`, nie używa cookies ani zewnętrznych trackerów.

- Specyfikacja: `CLAUDE.md`
- Wzór układu: `docs/referencje/szablon_v3.jpg`
- Oryginalne materiały: `source/` (nie są linkowane na stronie)

## Uruchomienie

Wymagany Node.js 20+ (testowane na 22).

```bash
npm install
```

```bash
npm run dev       # serwer deweloperski: http://localhost:5173/casanova-barbershop/
```

```bash
npm run build     # build produkcyjny do dist/
```

```bash
npm run preview   # podgląd buildu: http://localhost:4173/casanova-barbershop/
```

### Publikacja (GitHub Pages)

Workflow `.github/workflows/deploy.yml` buduje `dist/` i publikuje go na GitHub Pages przy każdym pushu do `main` (albo ręcznie: Actions → „Publikacja na GitHub Pages” → Run workflow). W ustawieniach repozytorium (Settings → Pages → Source) wybierz **GitHub Actions**. `base` w `vite.config.js` jest ustawiony na `/casanova-barbershop/`; po zmianie nazwy repozytorium zmień go też tam.

### Obrazy (opcjonalnie, gotowe pliki są w repozytorium)

Obrazy strony są generowane z `source/` skryptami. Potrzebne: Python 3 z `Pillow`, `numpy`, `scipy` oraz Playwright (Chromium) do przycięcia SVG.

```bash
pip install pillow numpy scipy
```

```bash
npm run images
```

| Skrypt | Co robi |
|---|---|
| `scripts/cut_bottles.py` | Wycina flakony z panelu FRONT kart katalogowych (model tła + matting różnicowy: szkło zostaje półprzezroczyste, etykieta/płyn/zakrętka kryjące, cień ze studia usunięty) i etykiety z panelu LABEL (tekstura do 3D). Wynik: `src/assets/perfumy/`. |
| `scripts/build_images.py` | Hero, scena, flakony, ilustracje usług: AVIF + WebP (+ JPEG) w kilku szerokościach do `public/img/`, obraz Open Graph. |
| `scripts/crop_svgs.mjs` | Przycina `viewBox` ilustracji SVG do zawartości, usuwa prostokąt tła i metadane. Wynik: `src/assets/ilustracje/`. |
| `scripts/screens.mjs` | Zrzuty ekranu całej strony (Playwright) przy działającym `npm run preview`, np. `node scripts/screens.mjs screens 375,768,1440`. |

## Struktura

```
index.html                 cała strona (sekcje w kolejności ze specyfikacji)
vite.config.js             base = nazwa repozytorium
public/
  favicon.svg              monogram „C” na czerni
  img/                     wygenerowane obrazy (AVIF/WebP/JPEG, srcset)
src/
  main.js                  wejście: style + inicjalizacja modułów
  styles/                  base (tokeny, fonty, przyciski), nav, hero, experience,
                           perfumes, viewer, services, reviews, footer
  js/
    nav.js                 pasek: tło po hero, menu pełnoekranowe, aktywna sekcja
    reveal.js              wejście treści przy przewijaniu, pauzowanie pętli poza ekranem
    perfumes.js            scena perfum: wczytanie, reflektor, najechanie, dotyk, tryb przewijany
    dust.js                kurz w snopie reflektora (canvas)
    perfumes-data.js       dane flakonów (opisy, nuty, kolory płynów, ceny [DO UZUPEŁNIENIA])
    viewer.js              okno podglądu (ARIA dialog, animacja wysunięcia), ładowane leniwie
    bottle3d.js            model 3D flakonu (Three.js), ładowany leniwie
    fit.js                 wspólne dopasowanie kadru modelu i animacji
    carousel.js            karuzela opinii
    toast.js               komunikaty dla akcji demo, adres Booksy
  assets/
    fonts/                 Cormorant Garamond 500/600, Inter 400/500 (woff2, latin + latin-ext)
    ilustracje/            przycięte SVG
    perfumy/               wycinki flakonów (PNG z alfą) i etykiety (tekstury 3D)
scripts/                   obróbka obrazów i zrzuty ekranu
.github/workflows/         publikacja na GitHub Pages
```

## Do uzupełnienia przez salon

W kodzie każde miejsce ma komentarz `TODO [DO UZUPEŁNIENIA]` i czytelny placeholder na stronie.

| Co | Gdzie |
|---|---|
| Link do profilu Booksy (wszystkie przyciski „Zarezerwuj”, „Pełny cennik”, Booksy w stopce) | `BOOKSY_URL` w `src/js/toast.js` (albo `href` elementów `[data-booksy]` w `index.html`) |
| Cena usługi „Broda i golenie” | `index.html`, sekcja Usługi |
| Ceny perfum i pojemność sprzedażowa | `src/js/perfumes-data.js`, `src/js/viewer.js` |
| Opisy i nuty perfum (obecnie propozycja [Z]) | `src/js/perfumes-data.js` |
| 5 prawdziwych opinii z Booksy (treść, imię, za zgodą autorów) | `index.html`, sekcja Opinie |
| Karty barberów (zdjęcie, imię, salon) | `index.html`, kontener `[data-barbers]` |
| Nazwy i adresy salonów 2–4 | `index.html`, stopka |
| Telefon, Instagram, Facebook | `index.html`, stopka |
| Fonty (założenie [Z]: Cormorant Garamond + Inter) | `src/styles/base.css` |

## Odchylenia od specyfikacji

- **Czerwień małego tekstu na czerni**: ceny usług, numer flakonu i odznaka NOWOŚĆ na ciemnym tle używają rozjaśnionej czerwieni `#E5423C` zamiast `#C8231F`. Powód: `#C8231F` na `#0E0E0E` ma kontrast ok. 3,4:1, poniżej WCAG AA (4,5:1) dla małego tekstu. Przyciski, kreski, kropki i gwiazdki mają czerwień marki.
- **Podstawa flakonów na y = 61,3%** zamiast 60,4%: pomiar obrazu pokazał, że 60,4% to tylna krawędź blatu (linia LED), a górna powierzchnia półki to 60,7–61,8%. Flakon stoi w połowie głębokości blatu, więc nie „wisi” nad półką. Środki półek zmierzone: 24,62% / 50,08% / 75,22%.
- **Telefon: przewijanie poziome sceny ze zbliżeniem** (scroll-snap) zamiast samego przełącznika. Daje większe flakony (ok. 200 px wysokości na 375 px) i naturalny swipe. Przełącznik Nº1/2/3 i przycisk „Zobacz w 3D” są dodatkowo pod sceną. Ten sam tryb działa na małym tablecie (< 820 px).
- **Mapa otoczenia 3D**: zamiast gotowego `RoomEnvironment` prosta „studyjna” mapa z kilku paneli świetlnych na czerni (jak w pliku referencyjnym). Jasny pokój dawał mleczne refleksy na szkle.
- **Tło sceny 3D jest nieprzezroczyste** (ciepła poświata przechodząca w kolor tła okna). Przy przezroczystym płótnie Three.js wypełnia bufor transmisji bielą i szkło wychodzi mleczne.

## Znane ograniczenia

- Model 3D jest uproszczony: korpus z fazowanymi krawędziami, płyn jako bryła wewnątrz, sznurek z prostych rurek. Etykieta 3D to tekstura z panelu LABEL, nie wektor.
- `OrbitControls` pozwala obejrzeć flakon z każdej strony (dookoła i od góry do dołu), ale nie przekręca go „przez biegun”; to celowe ograniczenie tej kontrolki.
- Koszyk jest demonstracyjny: „Dodaj do koszyka” pokazuje komunikat.
- Animacja wysunięcia flakonu przechodzi ze zdjęcia w model 3D przez przenikanie; zdjęcie i model nie są identyczne co do piksela.
- Snop reflektora i ciemna nakładka używają `mix-blend-mode` i masek; w bardzo starych przeglądarkach (bez `container queries` / `mask-composite`) scena wyświetli się prościej.
- Lighthouse liczony lokalnie (`vite preview`, emulacja mobile): Performance 100, Accessibility 100, Best Practices 100. SEO jest niższe celowo (`noindex`). Wynik na GitHub Pages może się nieco różnić.
- Pliki `src/assets/perfumy/*_flakon.png` to pośrednie wycinki (źródło dla `build_images.py`); strona używa wersji z `public/img/`.
