# Casanova Barbershop: strona koncepcyjna

Strona główna (one-page) dla sieci Casanova Barbershop z Gorzowa Wielkopolskiego, wraz z koncepcją linii perfum. To projekt koncepcyjny do portfolio i demo dla salonu. Nie jest to oficjalna strona marki.

Wzór wyglądu: `docs/referencje/szablon_v3.jpg`. Odwzoruj kolejność sekcji, proporcje i nastrój. Szablon to szkic statyczny, więc jakość wykonania ma być wyższa: typografia, odstępy, światło i ruch.

Oznaczenia: **[Z]** założenie do potwierdzenia, **[DO UZUPEŁNIENIA]** brak danych od salonu (w kodzie zostaw czytelny placeholder i komentarz `TODO`).

---

## 1. Technologia

- Vite + czysty HTML/CSS/JavaScript (bez frameworka). Three.js tylko dla podglądu 3D flakonu, ładowany dynamicznie dopiero po kliknięciu.
- Hosting: GitHub Pages przez GitHub Actions (workflow budujący `dist/`), z `base` ustawionym na nazwę repozytorium.
- Obrazy w `public/` lub `src/assets/`, przekonwertowane do WebP/AVIF w kilku szerokościach (`srcset`). Pliki w `source/` to oryginały. Nie linkuj ich bezpośrednio na stronie.
- `<meta name="robots" content="noindex">` (koncepcja, nie oficjalna strona).
- Bez zewnętrznych trackerów i bez cookies.

## 2. Marka

| Token | Wartość | Użycie |
|---|---|---|
| Czerń | `#0A0A0A`, `#111111` | tła ciemnych sekcji |
| Tło usług | `#0E0E0E` | dopasowane do tła grafik PNG usług |
| Biel ciepła | `#F7F5F1` | tło sekcji Doświadczenie, tekst na ciemnym |
| Beż | `#E3DED6`, `#C8C2B8` | tło opinii, tekst drugorzędny |
| Czerwień | `#C8231F` | wyłącznie przyciski „Zarezerwuj”, akcenty (kreski pod tytułami, aktywna kropka karuzeli, gwiazdki) |

- Fonty [Z]: nagłówki *Cormorant Garamond* (500–600), tekst *Inter* (400–500). Self-host (woff2, `font-display: swap`).
- Ton tekstów: prosty, męski, konkretny. Bez superlatyw i bez emoji.
- Ikony i ilustracje tylko z `source/ilustracje/`. Bez ramek i bez kafelków: grafika leży bezpośrednio na tle sekcji.

## 3. Nawigacja

- Przezroczysta nad hero. Po przewinięciu poniżej hero: tło `#0A0A0A` z delikatnym `backdrop-filter: blur`, płynne przejście 300 ms.
- **Bez logo i bez napisu „CASANOVA” w pasku.** Nazwa marki występuje tylko w hero.
- Linki: Doświadczenie, Perfumy, Usługi, Opinie, Barberzy, Kontakt (Kontakt prowadzi do stopki). Płynne przewijanie do sekcji.
- Po prawej tylko czerwony przycisk „Zarezerwuj” (link do Booksy [DO UZUPEŁNIENIA], na razie `#`). Bez dodatkowych napisów obok przycisku.
- Telefon i tablet (< 1024 px): hamburger, menu na pełny ekran, przycisk „Zarezerwuj” zawsze widoczny w pasku.

## 4. Sekcje (w tej kolejności)

### 4.1 Hero
- Tło: `source/salon/salon_nova_park_1.jpg` (prawdziwe zdjęcie salonu), pełna wysokość ekranu (`100svh`), przyciemnienie radialne (środek ok. 50%, brzegi ok. 90%).
- Na środku: „CASANOVA” (serif, duże, szeroki tracking), pod spodem „BARBERSHOP · GORZÓW WIELKOPOLSKI”, pod nim dwa przyciski: **Zarezerwuj termin** (czerwony) i **Zobacz perfumy** (obramowany, przewija do sekcji perfum).
- Wejście: napis pojawia się z lekkim rozjaśnieniem poświaty (jednorazowy „flicker” podświetlenia), przyciski chwilę później.

### 4.2 Doświadczenie Casanova
- Tło `#F7F5F1`. Bezpośrednio po ciemnym hero: duży kontrast, bez przerwy między sekcjami.
- Tło dekoracyjne: siatka sześciokątów (cienkie linie `#B9B2A6`, jak lampy LED na suficie salonu), wygaszona maską radialną ku brzegom. Bardzo subtelny, powolny dryf lub lekkie „oddychanie” jasności linii.
- Układ desktop: po lewej kolumna (ok. 400 px) z nagłówkiem „Doświadczenie Casanova”, krótkim opisem i przyciskiem „Zarezerwuj termin”. Po prawej, po wyraźnym odstępie, trzy wyróżniki obok siebie.
- Wyróżnik = ilustracja (ok. 200–240 px) + tytuł wersalikami + krótka czerwona kreska + 2 zdania. Bez ramek.
  1. `01_wnetrze.svg`: **Wnętrze premium**. „Skóra, drewno i światło jak w dobrym klubie. Kawa przy wejściu, spokój na fotelu.”
  2. `02_barberzy.svg`: **Doświadczeni barberzy**. „Klasyczne cięcia, fade i golenie brzytwą. Jeden standard w każdym salonie.”
  3. `03_booksy_50.svg`: **5,0 na Booksy**. „Ok. 8 000 opinii klientów. Najlepsza rekomendacja to ta, która wraca co miesiąc.”
- Pliki SVG mają wbudowane tło `#F7F5F1` i niejednolite kadrowanie (np. odznaka 5,0 i barber wychodzą małe). Przytnij `viewBox` do zawartości, żeby wszystkie trzy miały optycznie równą wielkość, i usuń prostokąt tła, jeśli się da.
- Opis lewej kolumny: „Barbershop dla mężczyzn, którzy cenią dobrą robotę i swój czas. Cztery salony w Gorzowie, zespół, który zna swój fach, i wizyta, po której wychodzisz gotowy na wszystko.”
- Tablet: lewa kolumna nad wyróżnikami. Telefon: wszystko w jednej kolumnie.

### 4.3 Perfumy: Kolekcja Nº (NOWOŚĆ)
To najważniejsza sekcja wizualnie. Musi być **oddalona od reszty**: nad nią i pod nią czarny odstęp (min. 200 px na desktopie), a sama scena wygasza się do czerni od góry i od dołu (gradient lub maska). Scena **płynnie się wczytuje** przy wejściu w ekran: opacity i lekki zoom tła 1.04 → 1.0, a potem zapala się reflektor.

- Tło: `source/scena/scena_perfumy.jpg` (5504×3072, kamienna ściana, trzy podświetlone półki, czerwone kurtyny). Nad sceną mała odznaka „NOWOŚĆ” (czerwona ramka), nagłówek „Kolekcja Nº” i podtytuł „TRZY ZAPACHY Z SALONU CASANOVA”.
- **Flakony stoją dokładnie na środku swojej półki i nie lewitują.** Pozycje liczone w procentach obrazu sceny (zweryfikuj, mierząc obraz): środki półek x ≈ 24,7% / 50,0% / 75,3%, górna powierzchnia półek y ≈ 60,4%. Scena i flakony muszą być w jednym kontenerze o proporcjach obrazu (`aspect-ratio: 5504/3072`), żeby flakony nie odjeżdżały od półek przy żadnej szerokości ekranu. Dodaj miękki cień kontaktowy pod każdym flakonem.
- Wycinki flakonów: z kart katalogowych `source/perfumy/N*_karta.png` (3840×2160, siatka 5×2, ujęcie **FRONT** to lewy górny panel) wytnij flakon i usuń szare tło studyjne (Python + Pillow/numpy albo `rembg`, jeśli da się zainstalować). Zachowaj przezroczystość szkła na krawędziach i grube szklane dno. Zapisz jako PNG/WebP z kanałem alfa. Sprawdź wynik na czarnym tle: bez szarych lub kolorowych obwódek.
- Oświetlenie: cała scena przyciemniona, jeden okrągły reflektor z góry (snop światła + drobinki kurzu w snopie, canvas). Bez najechania światło stoi na Nº2. Nieoświetlone flakony to sylwetki (brightness ok. 0,25, niska saturacja).
- **Najechanie kursorem:** reflektor płynnie przesuwa się na ten flakon, flakon **unosi się** ok. 14–18 px nad półkę i delikatnie się kołysze, cień pod nim rośnie i blednie.
- **Kliknięcie:** tło ciemnieje, flakon wysuwa się do przodu w powiększeniu i zamienia się w **model 3D (Three.js), który użytkownik obraca myszką lub palcem w każdym kierunku** (OrbitControls, tłumienie, bez przesuwania, zoom w rozsądnym zakresie). Model: prostokątny blok grubego szkła z bardzo grubym dnem, płyn w kolorze wariantu, srebrny kołnierz, matowa czarna prostokątna zakrętka, czerwony sznurek na szyjce, kremowa etykieta z teksturą wyciętą z panelu **LABEL** karty katalogowej. Szkło: `MeshPhysicalMaterial` z transmisją, IOR ok. 1,5, prosta mapa otoczenia. Punkt wyjścia: `docs/referencje/flakon_3d_test.html`. Obok modelu panel: numer, nazwa, opis, nuty, cena, przycisk „Dodaj do koszyka” (demo, bez prawdziwego koszyka). Zamknięcie: ✕, Esc, klik w tło. Fokus pułapkowany w oknie, ARIA dialog.
- Dane flakonów [Z: opisy i nuty to propozycja, ceny DO UZUPEŁNIENIA]:
  - **Nº1 BARBER**: płyn bursztynowo-koniakowy. Nuty: bergamotka, tytoń, skóra, wanilia.
  - **Nº2 NOIR**: płyn dymnie czarny z fioletowym odblaskiem. Nuty: czarny pieprz, oud, kadzidło, ambra.
  - **Nº3 WARTA**: płyn jasnooliwkowy. Nuty: zielona trawa, wetiwer, mech dębowy, piżmo.
- Telefon: scena w kontenerze o proporcjach obrazu przewijanym poziomo z przyciąganiem do flakonów (scroll-snap) **albo** zbliżenie na półki z przełącznikiem 1/2/3. Wybierz rozwiązanie, które daje większe flakony. Dotknięcie = wybór (reflektor), drugie dotknięcie lub przycisk „Zobacz” = widok 3D.

### 4.4 Usługi
- Tło `#0E0E0E` (dopasowane do tła ilustracji PNG, więc ilustracje nie mogą tworzyć widocznych kafelków). Dodatkowo maska radialna na krawędziach ilustracji, żeby zlewały się z tłem.
- Nagłówek „Usługi”, podtytuł „CENY 75–220 ZŁ · REZERWACJA PRZEZ BOOKSY”.
- Trzy kolumny: ilustracja (ok. 320–360 px) + nazwa + cena (czerwona, wersaliki) + jedno zdanie.
  1. `04_strzyzenie.png`: **Strzyżenie**, OD 75 ZŁ. „Konsultacja, strzyżenie, mycie i stylizacja.”
  2. `05_broda.png`: **Broda i golenie**, [CENA DO UZUPEŁNIENIA]. „Trymowanie, kontur, gorący ręcznik i brzytwa.”
  3. `06_pakiet.svg`: **Pakiet Casanova**, DO 220 ZŁ. „Włosy, broda i pełna pielęgnacja w jednej wizycie.” Korona może delikatnie świecić (pulsująca poświata).
- Pod spodem link „Pełny cennik” (Booksy, [DO UZUPEŁNIENIA]).
- Tablet: 3 kolumny węższe lub 2+1. Telefon: jedna kolumna.

### 4.5 Opinie
- Tło `#E3DED6`. Nagłówek „Casanova w opiniach”, pod nim „★ 5,0 · OK. 8 000 OPINII NA BOOKSY”.
- **Karuzela przesuwająca się sama** (co ok. 5 s, płynnie), pauza po najechaniu i przy fokusie, przeciąganie i swipe, strzałki i kropki (aktywna kropka wydłużona, czerwona). Desktop: 3 karty widoczne, skrajne częściowo i przygaszone. Telefon: 1 karta.
- 5 kart: gwiazdki, treść, imię + „Booksy”. Treści [DO UZUPEŁNIENIA]: wstaw czytelne placeholdery, nie wymyślaj opinii udających prawdziwe.
- Karty pojawiają się przy wejściu w ekran (stagger).

### 4.6 Barberzy
- Sekcja **pusta**: tylko kotwica `#barberzy`, nagłówek „Barberzy” i pusty kontener na przyszłe karty. Bez placeholderów kart.

### 4.7 Stopka
- Tło `#050505`. Kolumny: CASANOVA (jedyne, poza hero, miejsce z nazwą marki) + jedno zdanie + przycisk „Zarezerwuj”; Salony (NoVa Park, pozostałe [DO UZUPEŁNIENIA]); Strona (linki do sekcji); Kontakt (telefon [DO UZUPEŁNIENIA], Instagram, Facebook, Booksy).
- Dolny pasek: „© 2026 Casanova Barbershop” oraz mała adnotacja „Projekt koncepcyjny. Nie jest oficjalną stroną Casanova Barbershop.”

## 5. Ruch i przejścia

- Przejścia między sekcjami płynne: treść wjeżdża przy wejściu w ekran (opacity + translateY 24 px, 600–800 ms, `cubic-bezier(.2,.7,.2,1)`), z opóźnieniami dla elementów w rzędzie.
- Hero → Doświadczenie: twardy kontrast kolorów, ale płynne wejście treści.
- Perfumy: wydzielone odstępem i wygaszeniem (patrz 4.3).
- Animacje tylko na `transform` i `opacity`. Pętle startują przy wejściu sekcji w ekran (IntersectionObserver) i pauzują poza nim.
- `prefers-reduced-motion: reduce`: bez pętli, bez paralaksy, bez auto-przesuwania karuzeli; stany końcowe od razu.
- Dodatkowe wskazówki dot. światła i kurzu: `docs/referencje/ANIMACJE_13-11.md`. Uwaga: ten plik powstał dla starszej, ołówkowej wersji. Pomiń kurtyny-assety i słupek; obowiązuje realistyczna scena z `source/scena/`.

## 6. Responsywność (wymagana)

Sprawdzaj na szerokościach **375, 414, 768, 1024, 1280, 1440, 1920**. Telefon i tablet to pełnoprawne wersje, nie tylko „zwężony desktop”:
- brak poziomego przewijania strony (poza celowymi karuzelami),
- dotykowe cele min. 44×44 px,
- typografia skalowana `clamp()`,
- hero: `100svh`, napis CASANOVA mieści się w jednej linii na 375 px,
- obrazy z `srcset`/`sizes`, perfumy i 3D działają dotykiem.

## 7. Jakość i dostępność

- Lighthouse (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95. Three.js i podgląd 3D ładowane leniwie.
- Semantyczny HTML, jeden `h1` (CASANOVA), sensowne `alt`, kontrast WCAG AA, widoczny fokus, obsługa klawiaturą (flakony jako przyciski).
- Meta: tytuł, opis, Open Graph z obrazem sceny perfum, favicon (monogram „C” serif na czerni).

## 8. Sposób pracy

1. Zacznij od planu w kilku punktach i struktury plików. Potem buduj etapami: szkielet + nawigacja + hero → Doświadczenie → Perfumy (wycinki, scena, hover) → podgląd 3D → Usługi → Opinie → Barberzy + stopka → responsywność → wydajność.
2. Commit po każdym etapie, czytelne opisy po polsku.
3. Po każdym większym etapie zrób zrzuty ekranu (Playwright) na 375, 768 i 1440 px i porównaj z `docs/referencje/szablon_v3.jpg`. Popraw, zanim pójdziesz dalej.
4. Nie zmieniaj kolejności sekcji ani palety bez wyraźnego powodu. Odchylenia od specyfikacji opisz w podsumowaniu.
5. Na koniec: README (uruchomienie, struktura, lista [DO UZUPEŁNIENIA]), workflow GitHub Pages, podsumowanie zrobionych rzeczy i znanych ograniczeń.
6. Nie umieszczaj w repozytorium sekretów, prywatnych adresów e-mail ani plików z promptami poza tym plikiem.
