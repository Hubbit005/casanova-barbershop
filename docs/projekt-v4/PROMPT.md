# Prompt dla Claude Code — Casanova v4 (poprawki 20.11.2026)

Repozytorium: `Hubbit005/casanova-barbershop`, gałąź `claude/v3-penpot`. Pracuj na nowej gałęzi `claude/v4-poprawki` utworzonej z `claude/v3-penpot`.

Najpierw przeczytaj `CLAUDE.md` i `docs/projekt-v4/README.md`. Projekt w Penpocie (strona „Casanova v2 — układ jak Hagi”) jest wzorem; eksporty plansz są w `docs/projekt-v4/`. Nie uruchamiaj testów w trakcie pracy. Na koniec: `npm run build`, sprawdzenie 1440 px, 768 px i 390 px, lista zmian.

## 1. Strona główna: „Liczy się cały proces” (`src/js/process.js`, `index.html`, `src/styles/home.css`)

Wzór: `docs/projekt-v4/01_proces.png`.

- Usuń przypięcie sekcji i jazdę kart w lewo. Usuń napis „Przewiń”.
- Cztery karty widoczne naraz w siatce 4 kolumn (1440 px: karty po 296 px, odstęp 32 px, margines 80 px). Karta: tło `#121110`, ramka 1 px krem 12%, w środku cyfra (Bodoni 120 px), linia, tytuł (Bodoni 22 px, wersaliki), opis (Inter 14 px).
- Wejście (ScrollTrigger, raz, start „top 75%”): karty wysuwają się od dołu jedna po drugiej (y 80 → 0, opacity 0 → 1, stagger 0,12 s, 0,9 s, power3.out). Po każdej karcie z opóźnieniem wjeżdżają jej cyfra (maska od dołu, yPercent 100 → 0), tytuł i opis (y 16 → 0).
- Podświetlenie (scrub, od wejścia sekcji do jej wyjścia z ekranu): postęp przewijania wybiera aktywną kartę 01 → 04. Aktywna karta: tło `#1C1916`, ramka krem 45%, linia krem 90%, cyfra pełna biel z poświatą `--glow`, delikatny cień `0 0 60px rgba(255,207,150,.10)`. Nieaktywne: cyfra krem 38% bez poświaty, tytuł 60%, opis 70%. Przejścia stanów 0,5 s (CSS transition na klasie `.is-active`).
- Tablet (768–1199 px): siatka 2 × 2. Telefon (< 768 px): lista pionowa, każda karta wysuwa się przy wejściu w ekran, podświetlenie ma karta najbliżej środka ekranu.
- `prefers-reduced-motion`: bez animacji, karta 01 aktywna.

## 2. Sekcja „Dalej” na wszystkich podstronach (`src/partials/dalej.html`, `src/styles/components.css`, `src/js/transitions.js`)

Wzór: `docs/projekt-v4/03_perfumy_dalej.png`.

- **Błąd koloru:** na stronie głównej „O NAS” w jasnej sekcji jest kremowe na kremowym. Przyczyna: `body[data-theme="dark"]` i reguła `[data-theme="dark"] .mega` łapie też `.mega` w sekcji `data-theme="light"`. Popraw tak, żeby kolor zależał od najbliższego motywu, np. `.mega { color: var(--fg) }` plus poświata tylko w `[data-theme="dark"] .mega` z nadpisaniem `[data-theme="light"] .mega { text-shadow: none; color: var(--fg) }`. Sprawdź wszystkie 7 podstron w obu motywach.
- **Strzałka:** etykieta „Dalej” dostaje strzałkę po prawej: `Dalej →` (strzałka jako SVG 20 px, linia 1 px w kolorze tekstu, nie znak z fontu). Na hover strzałka przesuwa się o 6 px w prawo.
- **Odstęp:** etykieta wyżej, min. 56 px nad górną krawędzią nazwy. Rozciąganie nazwy przy przewijaniu (`scaleY 1.45`, oś na dole) nie może najechać na etykietę: zwiększ odstęp o wysokość przyrostu albo zmniejsz `scaleY` do 1.25. Sprawdź na „PERFUMY” i „DOBIERZ FRYZURĘ”.

## 3. Ekran ładowania (nowy: `src/partials/loader.html`, `src/styles/loader.css`, `src/js/loader.js`)

Wzór: `docs/projekt-v4/08_loader.png`.

- Czarne tło `#0A0A0A`, na środku mały słup barberski (18 × 70 px, mosiężne kapsle `#B89B6E`, ukośne paski krem/czerń jadące w górę, pętla 1,6 s, CSS), pod nim napis CASANOVA (Bodoni 88 px przy 1440, odstęp liter 4 px, zapala się poświatą), pod napisem linia postępu 260 × 1 px. Bez czerwieni.
- **Zero mignięcia niestylowanej strony.** Loader i jego CSS wstaw inline w `<head>`/na początku `<body>` każdej podstrony (przez wstawkę), tak żeby był pierwszym malowanym kadrem. Główne arkusze CSS podłącz w `<head>` przez `<link rel="stylesheet">`, a nie przez import w JS, bo w `npm run dev` Vite wstrzykuje CSS dopiero po JS i stąd surowy HTML na zrzucie z podstrony „Dobierz fryzurę”.
- Postęp: fonty (`document.fonts.ready`) i zdjęcia nad zgięciem. Minimum 0,6 s, maksimum 3 s. Na końcu linia dochodzi do 100%, ekran odjeżdża w górę (0,8 s, power3.inOut), potem rusza obecna animacja tytułu strony.
- Przejście między podstronami (menu, „Dalej”): kurtyna loadera zjeżdża z góry (0,5 s), potem `location.href`. Na nowej stronie loader startuje zakryty i odjeżdża po załadowaniu. Połącz to z istniejącym `transitions.js`; jeśli przeglądarka obsługuje View Transitions, kurtyna zastępuje obecne przejście, żeby nie było dwóch animacji naraz.
- Powrót z bfcache (`pageshow` z `persisted`): loader ukryty od razu.
- `prefers-reduced-motion`: słup stoi, krótkie przenikanie 0,2 s.

## 4. Nowe zdjęcia (każde miejsce inne zdjęcie, żadnych powtórzeń)

Pliki źródłowe: `source/salon/ai/` (20 plików PNG): 8 pionowych 1360 × 2048 (`*-ai.png`), 11 poziomych 2688 × 1520 (`karuzela-*`, `szeroki-*`) i 1 panorama 2688 × 1152 (`panorama-kontakt-nova`). Dodaj je do `scripts/salon_images.py` (480/800/1100/1600, AVIF, WebP, JPG; poziome także 2000) i podmień ścieżki. Każde zdjęcie występuje na stronie dokładnie raz.

**Karuzela `/lokalizacje/`** (kadr 1040 × 520, `object-fit: cover`, start na slajdzie 3):
1. `karuzela-1-nova-narzedzia`
2. `karuzela-2-nova-kosmetyki`
3. `karuzela-3-askana-porsche` (`data-start`)
4. `karuzela-4-askana-plakat`
5. `karuzela-5-mostowa-barber`
6. `karuzela-6-mostowa-poczekalnia`
7. `karuzela-7-manhattan-whisky`
8. `karuzela-8-manhattan-recznik`

**Sekcje salonów `/lokalizacje/`:**
- NoVa Park: zdjęcie `nova-wnetrze-ai`, szerokie `szeroki-nova-martini`
- Askana: zdjęcie `askana-wnetrze-ai`, szerokie `szeroki-askana-sala`
- Mostowa: zdjęcie `mostowa-cegla-ai`, szerokie `szeroki-mostowa-sala` (zdjęcie zespołu znika)
- Manhattan: zdjęcie `manhattan-wnetrze-ai`

**Strona główna:**
- kolaż przy opiniach: środek `nova-recepcja-ai`, lewo `askana-stanowisko-ai`, prawo `mostowa-detale-ai`,
- duży cytat (`.bigq__art`): `manhattan-rzemioslo-ai` w czerni i bieli (`filter: grayscale(1) contrast(1.05)`); ilustracja strzyżenia zostaje tylko w Usługach.

**Opinie i kontakt:** pas zdjęcia (`.contact__photo`) dostaje `panorama-kontakt-nova` (zdjęcie hero zostaje tylko na stronie głównej).

Dla każdego zdjęcia: polski `alt` opisujący, co widać, poprawne `width`/`height` i `object-position` dobrane tak, żeby główny motyw był w kadrze na 1440 px i 390 px. Stare pliki zostaw w repo, tylko odłącz je od stron.

## 5. Na koniec

- `npm run build` bez błędów.
- Zrzuty 1440 px i 390 px: strona główna (sekcja procesu w 3 stanach przewinięcia), `/lokalizacje/`, loader w trakcie ładowania, sekcja „Dalej” na jasnym i ciemnym tle. Zapisz w `docs/projekt-v4/zrzuty/`.
- Krótka lista zmian w `docs/projekt-v4/README.md` (sekcja „Wykonane”).
- Commit i push na `claude/v4-poprawki`.
