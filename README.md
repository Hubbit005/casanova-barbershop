# Casanova Barbershop: strona koncepcyjna (wersja 2)

Projekt koncepcyjny strony Casanova Barbershop z Gorzowa Wielkopolskiego z zapowiedzią linii perfum **Kolekcja Nº**. **Nie jest to oficjalna strona marki.** Strony mają `noindex`, nie używają cookies ani trackerów.

- Specyfikacja: `CLAUDE.md`, brief: `docs/brief/` (pełny, etap 1, etap 2)
- Oryginalne materiały: `source/` (nie są linkowane na stronie)
- Generacje Higgsfield i prompty: `source/higgsfield/PROMPTY.md`

## Stan: etap v2 (strona wielostronicowa, układ w stylu Hagi)

Źródło prawdy: `docs/projekt-v2/README.md` i plansze PNG w tym folderze (makieta z Penpota).

| Strona | Adres (dev) | Co jest |
|---|---|---|
| Strona główna | `/casanova-barbershop/` | Hero z napisem CASANOVA (Bodoni Moda) za fotelem i ruchem kamery, kremowe pasmo „Doświadczenie Casanova” (lista z linią, hover: czerwona linia), KOLEKCJA Nº na zdjęciu flakonów, opinie z dwoma paskami bez końca i trzema cytatami. |
| O nas | `/o-nas/` | CASANOVA i BARBERSHOP na zdjęciu salonu, historia, wnętrze, „Cztery salony. Jeden standard.”, BARBERZY (placeholdery), „Dalej: Perfumy”. |
| Perfumy | `/perfumy/` | Lot flakonów z etapu 1 bez zmian; nowa nawigacja i stopka. |
| Usługi | `/uslugi/` | USŁUGI, lista z cenami, okrągłe zdjęcie usługi przy kursorze, „Pełny cennik”. |
| Lokalizacje | `/lokalizacje/` | NASZE SALONY, karuzela zdjęć (przeciąganie, przewijanie w bok), NoVa Park + salony 2–4, „Dalej: Opinie”. |
| Opinie i kontakt | `/opinie-i-kontakt/` | 5,0 i pięć opinii, czarny blok kontaktu z przyciskiem Booksy. |

Ruch (README v2, sekcja 5, punkty 1–15): przejścia między podstronami (View Transitions, awaryjnie GSAP), tytuły wstające z przechylenia, zdjęcia odsłaniane od dołu z paralaksą wewnętrzną, tekst linijka po linijce, linie rysowane od lewej, „Dalej” przewijaniem, pasek chowany przy przewijaniu w dół, Lenis wszędzie. Telefon: lżejsze wersje. `prefers-reduced-motion`: bez przejść, paralaksy i ruchu pasków.

## Uruchomienie

Wymagany Node.js 20+ (testowane na 22).

```bash
npm install
```

```bash
npm run dev       # http://localhost:5173/casanova-barbershop/
```

```bash
npm run build     # build produkcyjny do dist/ (6 stron)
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
| `scripts/salon_images.py` | Warianty zdjęć salonu NoVa Park z `source/salon/` (AVIF/WebP/JPEG) dla stron v2. |
| `scripts/shots.mjs`, `scripts/shots-perfume.mjs` | Zrzuty kadrów (Playwright) w punktach przewijania i kluczowych momentach podstrony perfum. |

## Struktura

```
index.html, o-nas/, perfumy/, uslugi/, lokalizacje/, opinie-i-kontakt/   strony (index.html w każdym folderze)
vite.config.js              wejścia stron + plugin wstawek HTML (<!-- @include nav active="o-nas" -->)
src/
  partials/                 head, nav, footer, dalej: wspólne kawałki HTML (bez kopiowania między stronami)
  pages/                    wejście JS każdej strony (home, o-nas, perfumy, uslugi, lokalizacje, opinie-i-kontakt)
  js/
    common.js               wspólny start: style bazowe, Lenis, nawigacja, stopka, przejścia, wejścia treści
    motion.js               Lenis + ScrollTrigger, jedno wygaszanie (power3.out), reduced motion
    transitions.js          przejścia między podstronami, „Dalej” przewijaniem
    reveal.js               tytuły z przechylenia, zdjęcia od dołu, linie tekstu, linie 1 px, paralaksa
    nav.js                  kolor paska wg sekcji, chowanie przy przewijaniu, menu pełnoekranowe
    hero.js                 wjazd kamery w salon, paralaksa kursora
    marquee.js              paski opinii
    hover-media.js          okrągłe zdjęcie przy kursorze (Usługi)
    salon-carousel.js       karuzela salonów
    newsletter.js, toast.js zapis e-mail w stopce, linki demo
    perfume/                lot flakonów i formularz (etap 1)
  styles/                   fonts, base (tokeny, motywy), nav, components, footer, transitions + po pliku na stronę
public/img/                 obrazy strony (AVIF/WebP/JPEG)
source/                     oryginały (nie są linkowane)
```

## Higgsfield

Prompty, pliki i koszty: `source/higgsfield/PROMPTY.md`. Łącznie wydane **629 kredytów** (saldo 661,83 → 32,83). Etap v2: **0 kredytów** (bez generacji, tylko zdjęcia z repozytorium).

| Co | Model | Kredyty |
|---|---|---|
| Hero salonu (próba, kadr A, tło B) | Nano Banana 2.1 | 12 |
| Scena perfum, klatki Nº1, film Nº1 360° (wersja z rozdziałami, zastąpiona) | Nano Banana 2.1, Seedance 2.0 | 50 |
| Lot perfum: klatki zawisu, 6 odcinków + powtórki | Nano Banana 2.1 4K, Kling 3.0 4K, Seedance 2.0 1080p | 567 |

## Do uzupełnienia przez salon

W kodzie każde miejsce ma komentarz `TODO [DO UZUPEŁNIENIA]` i czytelny placeholder.

| Co | Gdzie |
|---|---|
| Link do profilu Booksy (Rezerwacja, Zarezerwuj, Pełny cennik, wiersze usług) | `BOOKSY_URL` w `src/js/toast.js` |
| Adresy profili Instagram i Facebook, polityka prywatności | `src/partials/footer.html`, `opinie-i-kontakt/` |
| Usługa zapisu e-mail w stopce i zgoda RODO | `src/js/newsletter.js`, `src/partials/footer.html` |
| Cena usługi „Broda i golenie” | `uslugi/index.html` |
| Prawdziwe opinie z Booksy (3 na stronie głównej, 5 na Opiniach) | `index.html`, `opinie-i-kontakt/index.html` |
| Rok założenia i historia salonu | `o-nas/index.html` |
| Barberzy: zdjęcia, imiona, role, opisy | `o-nas/index.html` |
| NoVa Park: opis, adres, telefon, godziny | `lokalizacje/index.html` |
| Salony 2–4: nazwy, zdjęcia, opisy, adresy, telefony, godziny, mapy | `lokalizacje/index.html`, `opinie-i-kontakt/index.html` |
| Telefon i e-mail kontaktowy | `opinie-i-kontakt/index.html` |
| Perfumy: cena, rabat premierowy, termin premiery, nuty, administrator danych | `perfumy/index.html`, `src/js/perfume/form.js` |
| Zgoda właściciela na użycie marki i realistycznych wizualizacji salonu | — |

## Odchylenia od makiety v2 i decyzje [Z]

- **Napis CASANOVA w hero w Bodoni Moda** (decyzja z 19.11.2026). Linia bazowa wyliczona z metryk fontu: oparcie fotela zasłania dolną 1/3 wersalików.
- **Pasek nawigacji** chowa się przy przewijaniu w dół i wraca w górę z tłem w kolorze sekcji pod nim (punkt 14). Kolor napisów zmienia się sam nad czarnymi i kremowymi sekcjami.
- **Powrót na stronę główną**: pasek nie ma logo, więc link jest w menu na telefonie („Strona główna”) i w stopce („Casanova Barbershop”) [Z].
- **Małe teksty**: opisy w nawiasach 10 px zamiast 9 px, szare etykiety w kolorze `#6B655D` / 64% bieli zamiast 60–70% krycia (kontrast WCAG AA).
- **Karuzela salonów**: trzy zdjęcia (dwa prawdziwe z NoVa Park + wizualizacja wnętrza z hero, opisana w `alt` jako wizualizacja). Innych zdjęć salonów nie ma.
- **„Zobacz na mapie” dla NoVa Park** otwiera wyszukiwanie „NoVa Park Gorzów Wielkopolski” w Mapach Google (bez wymyślonego adresu) [Z]. Salony 2–4: toast.
- **Salony 2–4** w układzie NoVa Park, ale bez zdjęcia na pełną szerokość (brak materiału).
- **Paski opinii**: jedna fraza przejeżdża w ok. 40 s [Z]; przy szybkim przewijaniu do ok. 4× szybciej.
- **Zapis e-mail w stopce**: tylko walidacja i komunikat, bez zgody RODO (nic nie jest wysyłane). Przed wdrożeniem trzeba dodać zgodę i usługę.
- **Bez formularza kontaktowego** na Opiniach i kontakcie [Z] (jak w makiecie).
- Etykiety projektanta z makiety (np. „pasek 1 jedzie powoli w lewo”) nie trafiły na stronę.

## Znane ograniczenia

- **Etap v2 sprawdzony tylko przez `npm run build`**, bez przeglądarki, zrzutów i Lighthouse (decyzja z 18.11.2026). Odstępy i nachodzenie zdjęć na tytuły są przeliczone z makiety i mogą wymagać dostrojenia na żywo.
- **Przejście View Transitions** działa w przeglądarkach z obsługą `@view-transition` między dokumentami (Chrome/Edge 126+, Safari 18.2+). W pozostałych (np. Firefox) działa wersja GSAP. Wykrywanie opiera się na `CSSViewTransitionRule`.
- **„Dalej” przewijaniem** reaguje na kółko i trackpad; z klawiatury i na dotyku działa klik.
- **Podstrona perfum**: wysokość paska nawigacji v2 jest większa (ok. 96 px przy 1440), teksty lotu zachowują stare odstępy.
- Strona perfum waży ok. 42 MB wideo na komputerze (ok. 18 MB na telefonie); każdy odcinek ładuje się dopiero w pobliżu.
- W obrotach Nº1 i Nº3 przez ok. 1 s ścianka szkła robi się jasna od odblasku (etap 1).
