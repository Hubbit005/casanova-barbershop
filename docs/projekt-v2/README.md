# Projekt v2: układ w stylu Hagi's Barber Shop

Makieta z Penpota (19.11.2026), plik „Nowy plik 1”, strona „Casanova v2 — układ jak Hagi”. Wzór układu i ruchu: hagisbarbering.com (About, Locations, Treatments).

Ten dokument jest **źródłem prawdy dla etapu v2**. Ma pierwszeństwo przed `docs/brief/ETAP_2_reszta_strony.md` w sprawach układu, nawigacji i ruchu. Dane salonu, ton i zasady z `BRIEF_pelny.md` obowiązują dalej.

Oznaczenia: **[Z]** założenie, **[DO UZUPEŁNIENIA]** brak danych od salonu.

## Pliki w tym folderze

| Plik | Co pokazuje |
|---|---|
| `00_animacje_i_przejscia.png` | Opis ruchu w 8 punktach (pełny tekst niżej) |
| `01_strona_glowna.png` | `index.html` |
| `02_o_nas.png` | `/o-nas/` |
| `03_perfumy.png` | `/perfumy/` (tylko nawigacja i stopka, treść bez zmian) |
| `04_uslugi.png` | `/uslugi/` |
| `05_lokalizacje.png` | `/lokalizacje/` |
| `06_opinie_i_kontakt.png` | `/opinie-i-kontakt/` |

Wszystkie plansze mają szerokość 1440 px. Wymiary niżej podane są w pikselach dla tej szerokości. W kodzie przelicz je na `clamp()` i `vw`, nie na stałe piksele.

## 1. Struktura stron

| Kolejność w menu | Strona | Ścieżka | Tło |
|---|---|---|---|
| (start) | Strona główna | `/` | czarne hero, kremowe „Doświadczenie”, czarne perfumy, kremowe opinie |
| 1 | O nas | `/o-nas/` | czarne |
| 2 | Perfumy | `/perfumy/` | czarne (istniejąca podstrona) |
| 3 | Usługi | `/uslugi/` | kremowe |
| 4 | Lokalizacje | `/lokalizacje/` | kremowe |
| 5 | Opinie i kontakt | `/opinie-i-kontakt/` | kremowe + czarny blok kontaktu |

Podstrona `/perfumy/` zostaje taka, jak jest teraz (lot flakonów, scroll-craft). W tym etapie zmieniasz tam **tylko** nawigację i stopkę, żeby pasowały do reszty. Nowa sekcja perfum powstanie w osobnym etapie.

## 2. Elementy wspólne

### Nawigacja

- Bez logo i bez napisu CASANOVA. Bez linku „Booksy”.
- Środek: `O nas · Perfumy · Usługi · Lokalizacje · Opinie i kontakt`. Inter 500, 11 px, wersaliki, odstęp liter 1,2 px. Pierwsza pozycja zaczyna się ok. 470 px od lewej, odstępy ok. 34 px.
- Aktywna pozycja: linia 1 px pod napisem (y = 62 px).
- Prawa strona: jeden przycisk tekstowy `Rezerwacja` (ta sama typografia), wyrównany do prawej z marginesem 48 px. Prowadzi do Booksy (`data-booksy`).
- Kolor: biel ciepła na ciemnych stronach, `#161412` na kremowych.
- Na telefonie: dotychczasowe menu pełnoekranowe, z tą samą kolejnością pozycji.

### Stopka (wszystkie strony)

- Linia 1 px na górze.
- Lewa kolumna: zdanie Bodoni Moda 26 px, wersaliki, interlinia 1,25, szerokość 560 px: „Chcę jako pierwszy dowiedzieć się o premierze perfum, nowych salonach i wydarzeniach Casanovy.” Pod nim pole e-mail (260 × 44, obramowanie 1 px, 50% krycia) i kwadratowy przycisk OK (44 × 44).
- Prawa część: trzy kolumny linków od x = 820, co 170 px, Inter 11 px, wersaliki, interlinia 20 px: (1) O nas, Perfumy, Usługi, Lokalizacje, Opinie i kontakt; (2) Instagram, Facebook, Booksy; (3) Polityka prywatności.
- Na dole: „© 2026 Casanova Barbershop. Projekt koncepcyjny.” Inter 10 px, 60% krycia.
- Kolor stopki taki jak tło strony (czarna na O nas i Perfumach, kremowa na reszcie).
- Zapis e-mail: na razie bez backendu, komunikat (toast) jak w obecnym formularzu perfum.

### „Dalej” na końcu podstrony

- Słowo „Dalej” (Bodoni Moda 22 px, wyśrodkowane), a pod nim nazwa następnej strony Bodoni Moda 150 px, wersaliki, odstęp liter -3 px, wyśrodkowana. Całość jest linkiem.
- Tylko na: O nas → **Perfumy**, Lokalizacje → **Opinie**. Usługi, Perfumy i Opinie i kontakt nie mają „Dalej”.

### Wielkie tytuły stron

- Bodoni Moda 400, wersaliki, 190–240 px przy 1440 px (ok. 13–17 vw), odstęp liter -4 do -5 px, wyśrodkowane, zajmują ok. 80% szerokości.
- Na ciemnym tle mają **poświatę jak hero**: `text-shadow: 0 0 .12em rgba(255,228,190,.55), 0 0 .4em rgba(255,205,150,.22)` (te same wartości co `.hero__word` w `hero.css`).
- Na kremowym tle bez poświaty [Z].

## 3. Tokeny

| Token | Wartość | Użycie |
|---|---|---|
| Czerń | `#0A0A0A` | tła ciemnych stron i sekcji |
| Krem | `#F2EFE9` | tła jasnych stron (nowy token) |
| Biel ciepła | `#F7F5F1` | tekst na ciemnym |
| Atrament | `#161412` | tekst na kremowym |
| Szary tekst | `#6B655D` | etykiety drugorzędne na kremowym |
| Czerwień | `#C8231F` | przyciski rezerwacji, linia hover, etykiety „Nowość” |

- Nagłówki: **Bodoni Moda** 400 (licencja OFL, self-host, woff2 z podzbiorem latin-ext) [Z]. Zastępuje Cormorant Garamond w nagłówkach.
- Tekst i UI: Inter 400/500 (bez zmian).
- Przyciski obrysowe: 44–48 px wysokości, obramowanie 1 px, 60% krycia, Inter 500 11 px, wersaliki, odstęp liter 1,5 px.

## 4. Strony

### 4.1 Strona główna (`01_strona_glowna.png`)

1. **Hero (900 px).** Zostaje obecne hero: tło salonu, napis CASANOVA schowany za oparciem fotela, ruch kamery. Zmiany:
   - napis CASANOVA podniesiony tak, żeby zagłówek fotela zasłaniał tylko środek liter i widać było ok. 2/3 ich wysokości (w makiecie górna krawędź liter ok. 358 px, oparcie od 533 px),
   - usunięty podpis „Barbershop · Gorzów Wielkopolski”,
   - na fotelu zostają tylko dwa przyciski: `Zarezerwuj` (czerwony) i `Perfumy` (obrys),
   - napis ma poświatę jak dotąd.
2. **Doświadczenie Casanova (kremowe, ok. 520 px).** Pasmo w stylu listy usług, bez zdjęcia:
   - nagłówek Bodoni 30 px w dwóch liniach: „Doświadczenie / Casanova”,
   - 3 wiersze co 44 px: nazwa (Inter 500 13 px, wersaliki) + opis w nawiasie (Inter 9 px, 70% krycia) + linia 1 px od x = 640 do 1220 + wartość po prawej (Inter 500 13 px):
     - Wnętrze premium (skóra, drewno i światło jak w dobrym klubie): kawa przy wejściu
     - Doświadczeni barberzy (klasyczne cięcia, fade, golenie brzytwą): jeden standard
     - 5,0 na Booksy (najlepsza rekomendacja to ta, która wraca co miesiąc): ok. 8 000 opinii
   - hover wiersza: linia zmienia kolor na czerwony,
   - przycisk obrysowy `Zarezerwuj termin`.
3. **Perfumy (czarne).** Etykieta „Nowość · przedsprzedaż” (czerwona), tytuł „KOLEKCJA Nº” (Bodoni 190 px, poświata). **Pod tytułem** zdjęcie trzech flakonów na postumentach (`scena-perf`, 1120 × 626, start 110 px poniżej góry tytułu). Napis leży **na** zdjęciu i jest czytelny w całości. Krawędzie zdjęcia mocno wtopione w czerń ze wszystkich stron (maska `radial-gradient` albo cztery gradienty o szerokości ok. 200–320 px). Pod spodem przycisk obrysowy `Zobacz kolekcję` → `/perfumy/`.
4. **Casanova w opiniach (kremowe).** Etykieta, dwa wiersze wielkiego tekstu „5,0 na Booksy · ok. 8 000 opinii ·” (Bodoni 110 px) przesuwające się bez końca: **górny w lewo, dolny w prawo**, powoli (ok. 40 s na pełny przebieg [Z]). Pod spodem 3 opinie w kolumnach (linia, cytat Bodoni 24 px, podpis Inter 11 px) i przycisk `Wszystkie opinie` → `/opinie-i-kontakt/`.
5. Stopka.

### 4.2 O nas (`02_o_nas.png`, czarne)

1. Tytuł „CASANOVA” (Bodoni 210 px, poświata). Zdjęcie salonu (640 × 820, wyśrodkowane, od y ≈ 300) leży **pod** napisem: napis najeżdża na górną część zdjęcia.
2. Pod zdjęciem drugi napis „BARBERSHOP” (190 px, poświata), nachodzi na dolną krawędź zdjęcia.
3. Etykieta „Od 20XX roku · Gorzów Wielkopolski” [DO UZUPEŁNIENIA rok] i akapit historii (Bodoni 26 px, wyśrodkowany, 720 px) [DO UZUPEŁNIENIA].
4. Tekst po lewej (Bodoni 30 px) + zdjęcie po prawej (720 × 520).
5. Hasło „Cztery salony. Jeden standard.” (Bodoni 80 px), pod nim zdjęcie na pełną szerokość (820 px wysokości).
6. Tytuł „BARBERZY” (190 px, poświata), a pod nim dwa bloki barberów na zmianę stron: zdjęcie 560 × 720 i tekst (imię, rola, opis). Zdjęcia i teksty [DO UZUPEŁNIENIA]: elegancki placeholder, bez wymyślonych osób.
7. „Dalej: Perfumy”, stopka.

### 4.3 Perfumy (`03_perfumy.png`)

Obecna podstrona zostaje. Zmieniasz tylko nawigację (nowa, z aktywną pozycją „Perfumy”) i stopkę.

### 4.4 Usługi (`04_uslugi.png`, kremowe, wąska strona)

1. Tytuł „USŁUGI” (Bodoni 240 px).
2. Nagłówek „Usługi / Master Barber” (Bodoni 30 px), lista 3 wierszy jak w punkcie 4.1.2, ale z cenami po prawej:
   - Strzyżenie (konsultacja, mycie, stylizacja): od 75 zł
   - Broda i golenie (trymowanie, kontur, gorący ręcznik, brzytwa): [cena DO UZUPEŁNIENIA]
   - Pakiet Casanova (włosy, broda i pełna pielęgnacja): do 220 zł
3. **Hover wiersza:** przy kursorze pojawia się **okrągłe, lekko przezroczyste** zdjęcie usługi (300 px, krycie 0,85), które podąża za kursorem z małym opóźnieniem. Linia wiersza robi się czerwona. Zdjęcia: strzyżenie → `strzyzenie`, broda → `broda`, pakiet → `06_pakiet.svg` na czarnym tle. Na telefonie zdjęcie aktywnego wiersza pokazuje się nad listą.
4. Przycisk obrysowy `Pełny cennik` (Booksy).
5. Stopka. Bez „Dalej”.

### 4.5 Lokalizacje (`05_lokalizacje.png`, kremowe)

1. Tytuł w dwóch liniach „NASZE / SALONY” (210 px).
2. Karuzela zdjęć: środkowe 1040 × 520, sąsiednie wystają z boków. Przesuwanie przeciągnięciem i w bok.
3. Blok salonu: linia, nad nią po lewej „Zarezerwuj wizytę”, po prawej „Zobacz na mapie”. Nazwa salonu (Bodoni 170 px), zdjęcie 560 × 700 + opis (Bodoni 30 px) + tabela „Info” (adres, telefon, godziny), potem zdjęcie na pełną szerokość.
4. Kolejne salony w tym samym układzie, zdjęcie i tekst na zmianę stron. NoVa Park + 3 salony [DO UZUPEŁNIENIA].
5. „Dalej: Opinie”, stopka.

### 4.6 Opinie i kontakt (`06_opinie_i_kontakt.png`)

1. Tytuł „OPINIE / I KONTAKT” (220 px).
2. Po lewej „5,0” (Bodoni 120 px) i podpis „Średnia ocen na Booksy · ok. 8 000 opinii klientów”. Po prawej 5 opinii jako wiersze z linią [DO UZUPEŁNIENIA treść].
3. Czarny blok kontaktu: zdanie „Najszybciej zarezerwujesz przez Booksy. W innych sprawach zadzwoń lub napisz.”, czerwony przycisk `Zarezerwuj`, siatka 2 × 2: Telefon, E-mail, Instagram, Salony [DO UZUPEŁNIENIA]. Bez formularza kontaktowego [Z].
4. Stopka.

## 5. Ruch (pełny tekst z planszy 00)

1. **Przejście między podstronami.** Klik w menu: obecna strona jedzie w górę i znika (ok. 0,6 s). Nowa wysuwa się od dołu. Tytuł strony wjeżdża ostatni, z lekkim przechyleniem w 3D (rotateX ok. 40–60°, origin na dole), i prostuje się na miejscu. Potem po kolei pojawiają się linia, podtytuł i zdjęcie. Technicznie: View Transitions API między dokumentami (`@view-transition { navigation: auto; }`), a tam, gdzie nie działa, GSAP: animacja wyjścia, potem `location.href`, a na nowej stronie animacja wejścia.
2. **Wielki tytuł i zdjęcie, które na niego nachodzi.** Przy przewijaniu zdjęcie jedzie szybciej niż tytuł (paralaksa), więc odsłania się od dołu. Dotyczy O nas, perfum na stronie głównej i salonów w Lokalizacjach.
3. **„Dalej”.** Klik przenosi tym samym przejściem co w punkcie 1.
4. **Listy z hoverem:** na `/uslugi/` jak w 4.4.3 (okrągłe zdjęcie przy kursorze i czerwona linia). Pasmo „Doświadczenie” na stronie głównej jest bez zdjęcia: hover zmienia tylko linię wiersza na czerwoną.
5. **Karuzela salonów:** przeciąganie myszą i palcem, przewijanie w bok.
6. **Pasek opinii:** dwa rzędy, górny w lewo, dolny w prawo, bez końca. Przy szybkim przewijaniu strony lekko przyspiesza.
7. **Poświata** dużych jasnych napisów jak w hero, jakby świeciły jak LED-y z sufitu salonu.
8. `prefers-reduced-motion`: bez przejść 3D, bez paralaksy, paski opinii stoją.

### Szczegóły ruchu podpatrzone u Hagi

9. **Tytuł wjeżdża także przy przewijaniu**, nie tylko przy wejściu na stronę. Każdy wielki tytuł sekcji (BARBERZY, KOLEKCJA Nº, nazwy salonów, „Usługi / Master Barber”) przy wejściu w ekran wstaje z przechylenia: `rotateX` ok. 50° → 0°, lekki ruch w górę, origin na dole, ok. 1 s, `power3.out`.
10. **„Dalej” jako przejście przewijaniem.** Gdy użytkownik dojeżdża do końca strony, wielki napis następnej strony rozciąga się i pochyla w perspektywie (`skew` i `scaleY` rosną z postępem przewijania). Po dojechaniu do końca i jeszcze jednym ruchu kółkiem następuje przejście z punktu 1. Klik działa zawsze.
11. **Zdjęcia odsłaniają się od dołu:** `clip-path: inset(100% 0 0 0)` → `inset(0)` i jednocześnie skala 1,15 → 1, ok. 1,2 s. Przy dalszym przewijaniu zdjęcie wewnątrz ramki jedzie wolniej niż ramka (paralaksa wewnętrzna 10–15%).
12. **Tekst wchodzi linijka po linijce:** każda linia akapitu w masce, wjazd od dołu o 100% wysokości linii, 0,06 s opóźnienia między liniami.
13. **Linie 1 px rysują się od lewej do prawej** (`scaleX` 0 → 1), etykiety pojawiają się chwilę po linii.
14. **Pasek nawigacji** chowa się przy przewijaniu w dół i wraca przy przewijaniu w górę. Na górze strony zawsze widoczny.
15. **Płynne przewijanie Lenis na wszystkich stronach**, z tym samym wygaszaniem (easing) we wszystkich animacjach.

Na telefonie punkty 9, 11 i 12 w lżejszej wersji (bez `rotateX`, tylko przesunięcie i przezroczystość), punkt 10 tylko jako klik.

## 6. Zdjęcia

Makieta używa zdjęć, które są już w repo (`public/img/`, `source/salon/`). Nowych generacji w Higgsfield w tym etapie **nie ma**.

| Miejsce | Zdjęcie |
|---|---|
| Hero | `hero-wide-bg` + `hero-wide-fotel` (bez zmian) |
| Perfumy na stronie głównej | `scena-perf` |
| O nas, zdjęcie pod napisem | `source/salon/` (stanowiska z lustrami, logo Martini w tle) |
| O nas, zdjęcie przy tekście | `hero-wide-bg` |
| O nas, pełna szerokość | `source/salon/` (lustro i stanowisko) |
| Barberzy | [DO UZUPEŁNIENIA] |
| Lokalizacje | zdjęcia z `source/salon/`; salony 2–4 [DO UZUPEŁNIENIA] |
| Usługi, hover | `strzyzenie`, `broda`, `06_pakiet.svg` |
