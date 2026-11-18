# Casanova Barbershop: strona koncepcyjna (wersja 2)

Projekt koncepcyjny strony Casanova Barbershop z Gorzowa Wielkopolskiego z zapowiedzią linii perfum **Kolekcja Nº**. **Nie jest to oficjalna strona marki.** Strony mają `noindex`, nie używają cookies ani trackerów.

- Specyfikacja: `CLAUDE.md`, brief: `docs/brief/` (pełny, etap 1, etap 2)
- Oryginalne materiały: `source/` (nie są linkowane na stronie)
- Generacje Higgsfield i prompty: `source/higgsfield/PROMPTY.md`

## Stan: etap 1 (hero, fundament ruchu, podstrona perfum)

| Część | Co jest |
|---|---|
| Ruch (cała strona) | Lenis (płynne przewijanie) + GSAP ScrollTrigger: wejścia treści, paralaksa, liczniki „5,0” i „8 000”. Na telefonie krótsze sekwencje, przy `prefers-reduced-motion` brak sekwencji i płynnego scrolla. |
| Hero | Kadr salonu z Higgsfield w trzech warstwach: tło, napis CASANOVA (prawdziwy `h1`), fotel na pierwszym planie, którego zagłówek zasłania dół liter. Wejście: powolny zoom, zapalenie napisu, paralaksa kursora. Przewijanie: scena przypięta, kamera wjeżdża w salon (warstwy z różną prędkością), fotel zjeżdża, napis odpływa, a sekcja Doświadczenie nasuwa się na przyciemnioną scenę. |
| Zapowiedź perfum | Trzy flakony na postumentach (CSS + wycinki flakonów), światło z góry, wejście przy przewijaniu, przycisk „Zobacz kolekcję”. |
| `/perfumy/` | Jeden przypięty film sterowany przewijaniem (skill scroll-craft, tryb worldflight, silnik w `src/vendor/scrollcraft/`). Start: trzy flakony na postumentach z czarnego marmuru. Dla każdego zapachu: flakon unosi się i wyjeżdża do widza, zawisa lekko przekrzywiony, obraca się o 360°, obok wjeżdżają nuty, historia, flakon, 100 ml, cena i premiera; potem wraca na postument. Kolejne odcinki łączą wspólne klatki start/koniec i przenikanie. Klik flakonu lub Nº1/Nº2/Nº3 w pasku: szybki skok do obrotu tego flakonu. Na końcu formularz zapisu (walidacja, bez wysyłki). Telefon: film 16:9 w górnej części ekranu, wersje 720p. |

## Uruchomienie

Wymagany Node.js 20+ (testowane na 22).

```bash
npm install
```

```bash
npm run dev       # http://localhost:5173/casanova-barbershop/
```

```bash
npm run build     # build produkcyjny do dist/ (strona główna + perfumy/)
```

```bash
npm run preview   # http://localhost:4173/casanova-barbershop/
```

### Publikacja (GitHub Pages)

Workflow `.github/workflows/deploy.yml` buduje `dist/` i publikuje go przy każdym pushu do `main`. W ustawieniach repozytorium (Settings → Pages → Source) wybierz **GitHub Actions**. `base` w `vite.config.js` to `/casanova-barbershop/`.

### Obrazy (opcjonalnie, gotowe pliki są w repozytorium)

Potrzebne: Python 3 z `pillow` (z AVIF), `numpy`, `scipy`, `opencv-python-headless` oraz Playwright do przycięcia SVG.

```bash
npm run images
```

| Skrypt | Co robi |
|---|---|
| `scripts/flight_media.sh` | Odcinki lotu perfum: kodowanie pod przewijanie (`encode.sh` ze skilla: 1080p GOP 8, 720p GOP 4), powroty jako odwrócone uniesienia, plakaty z zakodowanych plików. |
| `scripts/hero_layers.py` | Warstwy hero z generacji Higgsfield: tło B (bez fotela) + fotel wycięty z kadru A (OpenCV GrabCut z ręcznymi wskazówkami). AVIF/WebP/JPEG w 4 szerokościach, położenie fotela w `src/js/hero-layout.json`. |
| `scripts/build_images.py` | Obraz Open Graph, wycinki flakonów i ilustracje usług (AVIF + WebP, `srcset`). |
| `scripts/cut_bottles.py` | Wycina flakony i etykiety z kart katalogowych (`source/perfumy/`). |
| `scripts/crop_svgs.mjs` | Przycina ilustracje SVG. |
| `scripts/shots.mjs`, `scripts/shots-perfume.mjs` | Zrzuty kadrów (Playwright) w punktach przewijania i kluczowych momentach podstrony perfum. |

## Struktura

```
index.html                  strona główna
perfumy/index.html          podstrona perfum (rozdziały zapachów, formularz)
src/
  main.js, perfumy.js       wejścia obu stron
  js/
    motion.js               Lenis + ScrollTrigger, reduced-motion, wejścia treści, paralaksa
    hero.js                 wjazd kamery w salon, paralaksa kursora
    counters.js, teaser.js  liczniki, zapowiedź perfum
    nav.js, toast.js, carousel.js
    perfumes-data.js        kolory płynów i etykiety do 3D
    perfume/
      app.js                start sceny, przyciski nad flakonami, opisy detali, przełącznik
      scene.js              scena Three.js (postumenty, światła, snopy, kurz)
      bottle.js             model flakonu
      sequence.js           oś czasu przewijania (klatki kluczowe przy panelach, przeloty)
      form.js               formularz zapisu na premierę
  styles/                   base, nav, hero, experience, teaser, services, reviews, footer, perfume-page
public/img/                 obrazy strony (AVIF/WebP/JPEG)
source/higgsfield/          oryginały z Higgsfield + PROMPTY.md (koszty, prompty)
```

## Higgsfield

Prompty, pliki i koszty: `source/higgsfield/PROMPTY.md`. Łącznie wydane **629 kredytów** (saldo 661,83 → 32,83).

| Co | Model | Kredyty |
|---|---|---|
| Hero salonu (próba, kadr A, tło B) | Nano Banana 2.1 | 12 |
| Scena perfum, klatki Nº1, film Nº1 360° (wersja z rozdziałami, zastąpiona) | Nano Banana 2.1, Seedance 2.0 | 50 |
| Lot perfum: klatki zawisu, 6 odcinków + powtórki | Nano Banana 2.1 4K, Kling 3.0 4K, Seedance 2.0 1080p | 567 |

## Do uzupełnienia przez salon

W kodzie każde miejsce ma komentarz `TODO [DO UZUPEŁNIENIA]` i czytelny placeholder.

| Co | Gdzie |
|---|---|
| Link do profilu Booksy (wszystkie „Zarezerwuj”, „Pełny cennik”) | `BOOKSY_URL` w `src/js/toast.js` |
| Dokładna cena perfum (brief: 199–299 zł) | `perfumy/index.html`, panele „Cena” |
| Wysokość rabatu premierowego | `perfumy/index.html`, sekcja Zapis |
| Termin premiery (teraz „Wkrótce”) | `perfumy/index.html` |
| Nuty, opisy i historie zapachów (obecnie propozycja [Z]) | `perfumy/index.html` |
| Gdzie trafiają zapisy na premierę, administrator danych, polityka prywatności | `src/js/perfume/form.js`, `perfumy/index.html` |
| Cena usługi „Broda i golenie” | `index.html`, sekcja Usługi |
| Prawdziwe opinie z Booksy (3–5) | `index.html`, sekcja Opinie |
| Barberzy: imiona, specjalizacje, zdjęcia, linki | `index.html`, `[data-barbers]` |
| Adresy i godziny trzech pozostałych salonów, telefon, Instagram, Facebook | `index.html`, stopka |
| Opis efektu hero z filmu referencyjnego | brief, etap 1 |
| Zgoda właściciela na użycie marki i realistycznych wizualizacji salonu | — |

## Odchylenia od briefu

- **Hero na telefonie** używa tego samego kadru szerokiego, przyciętego do środka (bez osobnej generacji pionowej). Zagłówek fotela wypada wtedy szeroko i nadal zasłania dół liter.
- **Lampy w hero są sześciokątne** (jak w briefie), choć prawdziwy salon ma liniowe lampy w jodełkę; reszta wnętrza wzorowana na zdjęciach z `source/salon/`.
- **Tło B nie pokrywa się z kadrem A piksel w piksel** (model lekko oddalił kadr). Fotel jest ucięty dolną krawędzią, więc nie widać styku z podłogą.
- **Zapowiedź perfum na stronie głównej** jest w CSS z wycinków flakonów, nie w 3D: strona główna nie ładuje Three.js (wydajność).
- **Przewijanie podstrony prowadzi przez wszystkie trzy zapachy po kolei**; kliknięcie flakonu przelatuje do jego rozdziału.
- **Zrzuty w `docs/zrzuty/etap1/` i pomiar Lighthouse nie zostały wykonane** (decyzja w trakcie etapu, żeby oszczędzać limit). Skrypty zrzutów są gotowe.
- Czerwień małego tekstu na czerni: `#E5423C` zamiast `#C8231F` (kontrast WCAG AA).

## Znane ograniczenia

- Podstrona perfum: sprawdzony tylko `npm run build`, bez przeglądarki i zrzutów (decyzja w trakcie pracy). Okna tekstu są przypięte do odcinków filmu wyliczeniowo i mogą wymagać dostrojenia na żywo.
- W obrotach Nº1 i Nº3 przez ok. 1 s ścianka szkła robi się jasna od odblasku (płyn zostaje w kolorze, etykieta ostra). Nie było już kredytów na kolejne powtórki.
- Strona perfum waży ok. 42 MB wideo na komputerze (ok. 18 MB na telefonie); każdy odcinek ładuje się dopiero w pobliżu.

- Scena 3D i sekwencja były oglądane tylko na kilku zrzutach komputerowych (1440 px). Kadrowanie na telefonie i tablecie (pionowo) jest wyliczane, ale nie zostało obejrzane; tak samo poprawki światła (postumenty, posadzka, szkło) po ostatnich zrzutach.
- Lighthouse nie był mierzony. Three.js to ok. 139 KB gzip, ładowany leniwie po wczytaniu strony.
- Przy ograniczonym ruchu i bez WebGL podstrona perfum nie pokazuje 3D: tło jest statyczne, przyciski przewijają do rozdziałów.
- Model flakonu jest uproszczony (bryła płynu, sznurek z rurek, etykieta jako tekstura). Na telefonie szkło bez transmisji.
- Przy zmianie szerokości okna oś czasu podstrony perfum jest przebudowywana; podczas przelotu po kliknięciu przewijanie jest na chwilę wstrzymane.
