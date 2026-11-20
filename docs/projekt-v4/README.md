# Projekt v4 — poprawki z 20.11.2026

Źródło: Penpot, strona „Casanova v2 — układ jak Hagi”. Prompt wykonawczy: `projekty/casanova/casanova_prompt_v4.md` (lokalnie u Huberta), treść wklejona do Claude Code.

## Plansze
- `01_proces.png` — strona główna; sekcja „Liczy się cały proces”: 4 karty widoczne naraz, karta 02 pokazana w stanie aktywnym.
- `03_perfumy_dalej.png` — przykład sekcji „Dalej →” (etykieta ze strzałką, wyżej nad nazwą).
- `08_loader.png` — ekran ładowania: słup barberski, napis CASANOVA, linia postępu.
- `09_zdjecia_pionowe.png`, `10_zdjecia_poziome.png` — podgląd 20 nowych zdjęć.

## Zdjęcia
Pliki w `source/salon/ai/`. Wygenerowane w Higgsfield (GPT Image 2.6) na podstawie prawdziwych zdjęć salonów z casanova-barbershop.pl. Każde zdjęcie występuje na stronie raz; przydział w prompcie, sekcja 4. Do czasu własnej sesji zdjęciowej traktować jako materiał koncepcyjny.

## Uwaga
Zdjęcie `szeroki-nova-martini` zawiera cennik z cenami wygenerowanymi przez AI. Kadr (`object-position`) ustawić tak, żeby cennik nie był czytelny, albo zastąpić zdjęcie.

## Wykonane
Gałąź `claude/v4-poprawki` (z `claude/v3-penpot`), 20.11.2026.

1. **„Liczy się cały proces”** (`index.html`, `src/styles/home.css`, `src/js/process.js`): bez przypinania, jazdy w lewo i napisu „Przewiń”. Cztery karty w siatce 4 kolumn (tablet 768–1199 px: 2 × 2, telefon: lista). Wejście raz przy „top 75%”: karty od dołu ze staggerem 0,12 s, potem cyfra z maski, tytuł i opis. Aktywną kartę wybiera postęp przewijania sekcji (telefon: karta przy środku ekranu), stany przez `.is-active` (0,5 s). Reduced motion: bez ruchu, aktywna karta 01.
2. **„Dalej”** (`src/partials/dalej.html`, `src/styles/components.css`, `src/js/transitions.js`): kolor i poświata `.mega` i `.glow` zależą od najbliższego `[data-theme]` (zmienne `--theme-title`, `--theme-glow`), więc „O NAS” na stronie głównej nie jest już kremowe na kremowym. Etykieta „Dalej” ze strzałką SVG 20 px (linia 1 px, hover +6 px). Odstęp: 56 px plus zapas na rozciągnięcie nazwy, `scaleY` zmniejszone z 1.45 do 1.25.
3. **Ekran ładowania** (`src/partials/loader.html`, `src/styles/loader.css`, `src/js/loader.js`): słup barberski, napis CASANOVA z poświatą, linia postępu (fonty i zdjęcia nad zgięciem, 0,6–3 s), odjazd w górę 0,8 s, potem tytuł strony i wejścia treści. CSS loadera jest wklejany inline w `<head>` (`{{css:loader.css}}` w `vite.config.js`), znacznik jest pierwszym elementem `<body>`. Wszystkie arkusze stron są podłączone przez `<link rel="stylesheet">` zamiast importów w JS. Przejście między podstronami to kurtyna loadera (0,5 s); View Transitions i dawna animacja wyjścia GSAP są wyłączone. bfcache: loader ukryty od razu. Reduced motion: słup stoi, przenikanie 0,2 s. Zabezpieczenie: bez JS loader się nie pokazuje, a przy błędzie skryptu znika po 6 s.
4. **20 zdjęć AI** (`scripts/salon_images.py --tylko-ai`, `public/img/`): przydział jak w PROMPT.md, sekcja 4, każde zdjęcie dokładnie raz (karuzela i salony w `/lokalizacje/`, kolaż i duży cytat w czerni i bieli na stronie głównej, pas zdjęcia w `/opinie-i-kontakt/`). Polskie `alt`, `width`/`height`, `object-position`. Stare pliki zostały w repo, odłączone od stron.

**Odchylenia i uwagi**
- Cennik z cenami AI jest wycięty już w eksporcie, nie tylko przez `object-position`. Kadr `.salon__wide` ma ok. 1,9 : 1, więc samo przesunięcie nie ukryłoby tablicy. `szeroki-nova-martini`: kadr x 5–80%, y 0–54% oryginału (maska Martini i korytarz). **Ten sam cennik był też na `nova-recepcja-ai`**: kadr y 0–56%, czyli tylko ściana z maską.
- Pionowe oryginały mają 1360 px szerokości, więc zamiast wariantu 1600 jest 1360 (bez powiększania). JPG tylko w szerokości 800 jako zapas, tak jak w v3.
- Na prośbę Huberta bez zrzutów ekranu i bez testów, wykonano tylko `npm run build` (bez błędów). Kadrów (`object-position`) przy 1440 i 390 px nie sprawdzono wizualnie: do oceny w `npm run dev`.
