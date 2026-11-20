# Projekt v3: dopracowana makieta z Penpota

Makieta z Penpota z 19–20.11.2026, strona „Casanova v2 — układ jak Hagi”, 8 plansz. Ten dokument jest **źródłem prawdy dla etapu v3**. Ma pierwszeństwo przed `docs/projekt-v2/` i briefami etapów. Z v2 obowiązują dalej: ogólny styl, kolory, kroje, przejścia między podstronami, hero z napisem za fotelem i podstrona `/perfumy/`.

Oznaczenia: **[Z]** założenie, **[DO UZUPEŁNIENIA]** brak danych od salonu, `*` treść fikcyjna, poglądowa.

## Pliki w tym folderze

| Plik | Co pokazuje |
|---|---|
| `00_animacje_i_przejscia.png` | Notatki o ruchu z Penpota. **Uwaga:** część nagłówków na planszy jest zdublowana. Wiążący jest opis w tym README. |
| `01_strona_glowna.png` | `/` |
| `02_o_nas.png` | `/o-nas/` |
| `03_perfumy.png` | `/perfumy/` (zmienia się tylko menu i „Dalej”) |
| `04_uslugi.png` | `/uslugi/` |
| `05_dobierz_fryzure.png` | `/dobierz-fryzure/` (**nowa podstrona**) |
| `06_lokalizacje.png` | `/lokalizacje/` |
| `07_opinie_i_kontakt.png` | `/opinie-i-kontakt/` |
| `zdjecia/porsche_wyciete.png` | Porsche bez tła (PNG z przezroczystością) do O nas |

Plansze mają szerokość 1440 px. Wymiary przeliczaj na `clamp()` i `vw`. Czerwone teksty wersalikami na planszach to notatki dla programisty, nie treść strony.

## 0. Zasady ogólne

- **Czerwień `#C8231F` tylko na przyciskach rezerwacji** (hero, kontakt, „Wybierz salon i termin”). Nigdzie jako akcent: linie, numery, etykiety, pinezki i podkreślenia są w kolorze tekstu (krem na ciemnym, `#161412` na jasnym).
- **Typografia.** Skala: 13 / 15 / 22 / 30 / 44 / 64 px, tytuły podstron 120–240 px. Bodoni Moda dla nagłówków i cytatów, Inter Tight (albo obecny Inter) dla reszty. Wielkie litery tylko w menu, przyciskach i tytułach Bodoni. Etykiety, podpisy i nazwy usług piszemy normalnie, min. 13 px. Bez strzałek „→” w tekstach linków. Numeracja 01–04 tylko tam, gdzie to faktycznie kolejne kroki (sekcja „Liczy się cały proces”).
- **Ruch.** Jeden główny moment: przejście między podstronami (jak w v2) i ruch kamery w hero. Poza tym tylko ruch, który coś znaczy: paski opinii, poziomy „proces”, hover w cenniku, karuzela, parallax Porsche, zakładki barberów. **Bez** wjazdów fade-up na każdej sekcji i bez animacji tekstu słowo po słowie. Wszystko wyłączone przy `prefers-reduced-motion`.
- **Treści fikcyjne** mają gwiazdkę `*` na końcu. Na podstronie, na której występują, pod nawigacją albo przy sekcji dodaj drobny dopisek: „* Treść poglądowa. Do podmiany na dane salonu.” W kodzie dodaj komentarz `TODO: fikcja`.
- Dane salonów (adresy, telefony, godziny, ceny, imiona zespołów, opisy wnętrz) są **prawdziwe**, pochodzą z casanova-barbershop.pl. Nie zmieniaj ich.

## 1. Struktura i nawigacja

| Kolejność | Strona | Ścieżka | „Dalej” prowadzi do |
|---|---|---|---|
| start | Strona główna | `/` | O nas |
| 1 | O nas | `/o-nas/` | Perfumy |
| 2 | Perfumy | `/perfumy/` | Usługi |
| 3 | Usługi | `/uslugi/` | Dobierz fryzurę |
| 4 | **Dobierz fryzurę** | `/dobierz-fryzure/` (nowa) | Lokalizacje |
| 5 | Lokalizacje | `/lokalizacje/` | Opinie |
| 6 | Opinie i kontakt | `/opinie-i-kontakt/` | Casanova (strona główna) |

- **Pasek nawigacji jest przezroczysty i przyklejony** (`position: fixed`) przez cały scroll, bez tła. Kolor napisów zmienia się płynnie zależnie od sekcji pod spodem: **na ciemnych sekcjach biały `#F7F5F1`, na jasnych (kremowych) ciemny `#161412`**. Zrób to przez `IntersectionObserver` i atrybut `data-nav-theme="dark|light"` na sekcjach.
- Kolejność w menu: **domek · O nas · Perfumy · Usługi · Dobierz fryzurę · Lokalizacje · Opinie i kontakt**. Domek to mała ikona (16 px, kontur) przed „O nas”, prowadzi na stronę główną. Aktywna pozycja ma linię 1 px pod spodem.
- **„Rezerwacja”** po prawej ma cienką ramkę 1 px w kolorze napisów. Na stronie głównej, dopóki widać hero (tam rezerwacja jest na fotelu), ramki nie ma, a pojawia się płynnie po zjechaniu poniżej hero.
- **Bez pływającego przycisku rezerwacji** w rogu ekranu.
- **„Dalej” na każdej podstronie** (wg tabeli), nad stopką. Całość jest linkiem, przejście jak w v2. Długie nazwy (np. „DOBIERZ FRYZURĘ”) zmniejsz tak, żeby mieściły się w jednej linii.
- Menu na telefonie: pełnoekranowe, ta sama kolejność.

## 2. Strona główna `/`

Kolejność sekcji (zob. `01_strona_glowna.png`):

1. **Hero** jak w v2: napis CASANOVA za fotelem, przyciski „Zarezerwuj” (czerwony) i „Perfumy”. Pod przyciskami **status na żywo**: „● Otwarte · zamykamy o 21:00” albo „Zamknięte · otwieramy jutro o 9:00”, liczony z godzin NoVa Park (sekcja 9), strefa `Europe/Warsaw`. Kropka bez animacji.
   - **BŁĄD DO NAPRAWY:** pod hero pojawia się pusty czarny pas, który znika dopiero po dłuższym scrollu. Sekcja pod hero ma być widoczna od razu. Sprawdź `pin` / `ScrollTrigger` hero, `pinSpacing` i wysokości. Napraw u źródła.
2. **„Wybierz swój salon”** (kremowa). Nagłówek Bodoni „WYBIERZ SWÓJ / SALON”. Cztery wiersze w układzie lista z linią: nazwa · (adres) · linia · „ocena Google · status na żywo”:
   - NoVa Park (Przemysłowa 2) · 5,0 · otwarte do 21:00
   - Askana (Al. Konstytucji 3 Maja 102) · 4,9 · otwarte do 21:00
   - Mostowa (Mostowa 1) · 4,9 · otwarte do 20:00
   - Manhattan (Obrońców Pokoju 31) · 5,0 · otwarte do 20:00

   Status liczony z godzin w sekcji 9. Hover pogrubia linię wiersza, klik przenosi do salonu na `/lokalizacje/#nazwa`. Przycisk „Zarezerwuj termin” (obramowany) otwiera Booksy NoVa Park.
   - **Tło: plaster heksagonalnych lamp** jak na suficie salonu. Na całą szerokość sekcji, nieregularny (część komórek pominięta), **ostre kontury**, ciepły złoty `#C8A15A`, krycie ok. 45%, najmocniejszy w środku i zanikający do krawędzi. Zrób jako SVG z `mask-image` (gradient radialny) albo z różnym `stroke-opacity` na komórkach. Bez rozmycia.
3. **„Liczy się cały proces”** (ciemna). Etykieta „Jak pracujemy”. Cztery kroki z dużymi cyframi: 01 Konsultacja, 02 Rzemiosło, 03 Standard obsługi, 04 Efekt (teksty na planszy). Sekcja przypięta: przy scrollu karty jadą poziomo w lewo, jasna linia nad aktywnym krokiem. Na telefonie zwykła lista pionowa.
4. **Manifest** (kremowa): „Więcej niż / dobre *strzyżenie.*”, słowo „strzyżenie.” kursywą (Bodoni italic), ten sam kolor. Pod nim krótka linia i zdanie: „Rzemiosło i wysoki standard obsługi. Dopasowana fryzura, komfortowa wizyta i detale, dla których chce się wracać.” Bez animacji tekstu.
5. **„Kolekcja Nº”** jak w v2, przycisk „Zobacz kolekcję” prowadzi na `/perfumy/`.
6. **Opinie: dwa paski napisu** „5,0 NA BOOKSY · OK. 8 000 OPINII ·” [DO UZUPEŁNIENIA: liczba opinii do potwierdzenia]. **Oba jadą w lewo, każdy w innym tempie** (np. 40 s i 55 s na cykl). Przy scrollu każdy przyspiesza z inną siłą i lekkim opóźnieniem, potem wraca do swojego tempa. Niezsynchronizowane.
   - Pod paskami **kolaż 3 zdjęć** jak u Hagiego: środkowe za drugim rzędem napisu (z-index niżej), lewe i prawe niżej, nachodzą na środkowe. Zdjęcia: środek `nova_wnetrze`, lewe `askana_wnetrze`, prawe `mostowa_wnetrze`.
7. **Duży cytat** (ciemna): po lewej ilustracja `04_strzyzenie.png`, po prawej znak cudzysłowu i jedna opinia Bodoni 40 px: „Chodzę do Casanovy od trzech lat. Za każdym razem wychodzę z dokładnie tą fryzurą, o którą prosiłem.*”, podpis „Michał · Booksy · ★★★★★*”. Przycisk „Wszystkie opinie” prowadzi do `/opinie-i-kontakt/`.
8. **Bon podarunkowy** (ciemna). Etykieta „Bon podarunkowy”, nagłówek „Prezent, który / dobrze wygląda.”, opis z planszy*. Dwa warianty jako wybieralne wiersze: „Strzyżenie · 80 zł” i „Strzyżenie + Casanova Nº1 · 260 zł*”. Jasny przycisk „Kup bon”. Na razie prowadzi do `/opinie-i-kontakt/#kontakt` [Z]. Po prawej karta bonu z logo CASANOVA, flakonem Nº1 i numerem bonu.
9. „Dalej: O NAS” i stopka.

## 3. O nas `/o-nas/` (ciemna)

1. Góra jak w v2: CASANOVA, zdjęcie, BARBERSHOP. **Zdjęcie: `barber_przy_pracy_wzor.png`** (dłonie barbera z maszynką, rozmyte lampy heksagonalne). To wzór, autor zrobi później własne zdjęcie w salonie. Pod spodem: „Barber w Gorzowie Wielkopolskim” i akapit: „Nasze salony znajdziesz w Askanie, przy Mostowej, na Manhattanie i w NoVa Park. Łączymy rzemiosło, indywidualne podejście i obsługę na najwyższym poziomie.”
2. Akapit „Każdy salon ma swój charakter: industrialna Askana, ceglana Mostowa, drewniany Manhattan i motoryzacyjny NoVa Park.” i obok zdjęcie **`rzad_foteli_wzor.png`** (16:9).
3. „CZTERY SALONY. / JEDEN STANDARD.”
4. **Porsche, które lewituje:** `docs/projekt-v3/zdjecia/porsche_wyciete.png` na czarnym tle, szerokość ok. 86% ekranu. Pod autem rozmyty, eliptyczny cień (`radial-gradient` albo blur 20–30 px). Przy scrollu auto przesuwa się lekko w poziomie (parallax, ±40 px), cień zostaje w miejscu. Bardzo delikatna ciepła poświata za autem.
5. Cztery wartości w kolumnach, bez numerów: Dopasowanie, Zespół, Obsługa, Rezerwacja (teksty na planszy).
6. **BARBERZY: zakładki i karty. Ma działać.**
   - Wstęp: „Wybierz salon, poznaj barberów i zarezerwuj wizytę u konkretnej osoby.”
   - Zakładki (`role="tablist"`, obsługa klawiaturą): **NoVa Park · 5**, **Askana · 9**, **Mostowa · 2**, **Manhattan · 4**. Aktywna wypełniona kremem.
   - Klik w zakładkę płynnie podmienia karty (krótkie przenikanie). Domyślnie NoVa Park.
   - Karta: miejsce na portret (3:4; na razie ciemne tło z dużym inicjałem Bodoni i podpisem „zdjęcie barbera”), imię Bodoni 30 px, 2–3 słowa specjalności `*`, obramowany przycisk **„Zarezerwuj u {imię w dopełniaczu}”** prowadzący do Booksy danego salonu (sekcja 9).
   - Składy (prawdziwe, z casanova-barbershop.pl i Booksy):
     - NoVa Park: Sebastian, Kuba, Oliwia, Maciek, Gabrysia
     - Askana: Alicja, Kasia, Natalia, Hania, Marek, Kamil, Iga, Magda, Ewelina
     - Mostowa: Ania, Kasia
     - Manhattan: Roksana, Mateusz, Wika, Ola
   - Specjalności wymyśl krótko (np. „Skin fade i krótkie formy*”) i oznacz `*`. Dane trzymaj w jednym pliku `src/data/barbers.js`.
   - Siatka: 5 kart w rzędzie na desktopie, zawijanie. Na telefonie karty przewijane poziomo (scroll-snap).
7. „Dalej: PERFUMY” i stopka.

## 4. Perfumy `/perfumy/`

Treść bez zmian. Zmień tylko menu (nowa kolejność, domek, ramka „Rezerwacja”) i dodaj „Dalej: USŁUGI”.

## 5. Usługi `/uslugi/` (kremowa)

- Tytuł USŁUGI, pod nim nagłówek **„CENNIK / NOVA PARK”**.
- Lista w grupach (mała linia nad nazwą grupy), wiersz: nazwa · opis · linia · cena. **Jedna linia na wiersz** (w v2 była podwójna, usuń).
  - Włosy: Strzyżenie klasyczne (Konsultacja, mycie, precyzyjne strzyżenie i stylizacja.) 80 zł · Strzyżenie długich włosów (Praca nad długością, kształtem i ułożeniem fryzury.) 100 zł · Strzyżenie z wzorkami (Strzyżenie połączone z indywidualnie ustalonym wzorem.) 100 zł
  - Broda i kolor: Strzyżenie brody (Strzyżenie brody z goleniem, nadanie kształtu i dopracowanie konturu.) 80 zł · Odsiwianie lub farbowanie (Naturalny efekt, dobrany indywidualnie do włosów lub brody.) 80 zł
  - Pakiety: Combo (Kompleksowa usługa dla włosów i zarostu.) 160 zł · Combo Premium (Strzyżenie włosów i brody oraz odsiwianie.) 220 zł
- Pod listą: „Ceny dotyczą salonu NoVa Park. Ceny pozostałych salonów sprawdzisz w Booksy po wybraniu lokalizacji.”
- Hover wiersza jak w v2: okrągłe, lekko przezroczyste zdjęcie przy kursorze, linia wiersza się pogrubia.
- Przycisk „Pełny cennik” prowadzi do Booksy NoVa Park. Potem „Dalej: DOBIERZ FRYZURĘ”.

## 6. Dobierz fryzurę `/dobierz-fryzure/` (nowa, kremowa)

Wzór funkcji: casanova-barbershop.pl/dobierz-fryzure. Nasza wersja w naszym stylu (`05_dobierz_fryzure.png`). **Ma działać.**

1. Tytuł „DOBIERZ / FRYZURĘ”, wstęp i zdanie o prywatności (teksty na planszy).
2. Lewo: „Trzy kroki” (1 Zgoda, 2 Zdjęcie albo kształt, 3 Propozycje). Prawo: ciemny panel narzędzia:
   - checkbox zgody (bez zgody przyciski aparatu i zdjęcia są nieaktywne),
   - „Uruchom aparat” (`getUserMedia`) i „Wybierz zdjęcie” (`input type=file accept=image/*`),
   - podgląd z przerywanym owalnym obrysem twarzy, podpowiedź „Ustaw twarz w obrysie, patrz prosto w obiektyw”.
   - **Analiza lokalnie w przeglądarce:** MediaPipe Face Landmarker (`@mediapipe/tasks-vision`, ładowany leniwie dopiero po zgodzie). Z punktów twarzy policz proporcje (szerokość czoła, kości policzkowych, żuchwy, długość twarzy) i przypisz jeden z 6 kształtów. Prosta, opisana w komentarzu heurystyka wystarczy. Zdjęcie nigdzie nie wychodzi, nic nie zapisujemy.
   - Jeśli analiza się nie uda (brak twarzy, odmowa kamery): czytelny komunikat i podpowiedź, żeby wybrać kształt ręcznie.
3. „Albo wybierz kształt twarzy”: 6 kafelków z ikoną SVG (Owalna, Okrągła, Kwadratowa, Prostokątna, Serce, Diament), działają zawsze. Zaznaczony kafelek ma ciemne tło.
4. **Wynik** pojawia się płynnie pod narzędziem po analizie albo wyborze: „Twój kształt twarzy”, nazwa Bodoni 64 px, opis.
5. „Fryzury warte konsultacji”: **6 kart** w siatce 3×2 i „Zarost dopasowany do proporcji”: **4 karty** w rzędzie. Karta: jasne tło, cienka ramka, mały podpis „Propozycja fryzury/zarostu”, duża jasna cyfra 01–06 w prawym górnym rogu, nazwa Bodoni, opis, linia i cechy na dole.
   - Treści dla „Kwadratowej” są na planszy. **Przygotuj zestawy dla wszystkich 6 kształtów** (po 6 fryzur i 4 typy zarostu) w `src/data/face-shapes.js`. Wzoruj się na treściach z casanova-barbershop.pl/dobierz-fryzure, przeredaguj je.
6. Ciemny pasek „Wynik to punkt wyjścia.” z czerwonym przyciskiem „Wybierz salon i termin”, który prowadzi do `/lokalizacje/`. Pod nim zastrzeżenie „Analiza ma charakter orientacyjny…”.
7. „Dalej: LOKALIZACJE” i stopka.

## 7. Lokalizacje `/lokalizacje/` (kremowa)

1. Tytuł „NASZE / SALONY”, karuzela zdjęć jak w v2. Zdjęcia: `mostowa_zespol`, `manhattan_rzemioslo` (środek), `askana_porsche`, a dalej pozostałe zdjęcia salonów.
2. Sekcje salonów w układzie z v2 (zdjęcie i tekst na zmianę stron), **wszystkie cztery**: NoVa Park, Askana, Mostowa, Manhattan. Opisy, adresy, telefony i godziny są w sekcji 9. Mostowa i Manhattan nie mają osobnej planszy, zrób je w tym samym układzie.
3. **Mapa** (ciemna sekcja): po lewej mapa Gorzowa z 4 pinezkami, po prawej „CZTERY ADRESY” i lista salonów ze statusem na żywo i linkiem „Zarezerwuj w tym salonie”. Klik pinezki podświetla salon na liście i odwrotnie.
   - Użyj **osadzonej mapy Google** w ciemnym stylu. Najprostsza i działająca bez klucza jest **Leaflet + kafle CARTO `dark_all`** z 4 markerami (współrzędne w sekcji 9) [Z]. Jeśli wybierzesz Google Maps JS API, potrzebny jest klucz. Wtedy zostaw Leaflet jako domyślną wersję i opisz w README, jak przełączyć.
4. „Dalej: OPINIE” i stopka.

## 8. Opinie i kontakt `/opinie-i-kontakt/`

1. Tytuł, „5,0” z podpisem i wyróżniona opinia* (jak na planszy).
2. **Ściana opinii:** dwa rzędy kart (gwiazdki, treść*, „Imię · Booksy*”), oba jadą powoli w lewo w różnym tempie, krawędzie wygaszone gradientem do tła, najechanie zatrzymuje rząd. Treści kart są na planszy.
3. Ciemny blok kontaktu: „Zarezerwuj wygodnie online. Salon, usługę, barbera i termin wybierzesz w Booksy.”, czerwony „Zarezerwuj”, telefony 4 salonów, e-mail* i Instagram*, pas zdjęcia salonu.
4. „Dalej: CASANOVA” (do strony głównej) i stopka.

## 9. Dane salonów (prawdziwe)

| Salon | Adres | Telefon | Godziny | Booksy | Lat, Lng |
|---|---|---|---|---|---|
| NoVa Park | ul. Przemysłowa 2, I piętro, 66-400 Gorzów Wlkp. | 574 381 541 | pon–sob 9:00–21:00; niedziele niehandlowe zamknięte | https://booksy.com/pl-pl/dl/show-business/359800 | 52.72688, 15.24384 |
| Askana | al. Konstytucji 3 Maja 102 (Galeria Askana) | 534 545 513 | pon–sob 9:00–21:00; niedz. zamknięte | https://booksy.com/pl-pl/239277_casanova-barbershop-askana_barber-shop_17930_gorzow-wielkopolski | 52.73090, 15.22738 |
| Mostowa | ul. Mostowa 1 | 733 348 660 | pon 10:00–18:00; wt–pt 8:00–14:00 i 14:30–20:00; sob 8:00–16:00; niedz. zamknięte | https://booksy.com/pl-pl/36370_casanova-barbershop-mostowa_barber-shop_17930_gorzow-wielkopolski | 52.73064, 15.24003 |
| Manhattan | ul. Obrońców Pokoju 31 | 578 656 989 | pon 8:00–20:00; wt–pt 9:00–20:00; sob–niedz. zamknięte | https://booksy.com/pl-pl/310713_casanova-barbershop-manhattan_barber-shop_17930_gorzow-wielkopolski | 52.76459, 15.26733 |

Opisy wnętrz: NoVa Park „Drewniane stanowiska, podświetlane lustra i motoryzacyjne detale.”; Askana „Industrialne wnętrze, geometryczne światło i motoryzacyjne detale.”; Mostowa „Cegła, głęboka zieleń i ludzie, którzy tworzą atmosferę tego miejsca.”; Manhattan „Ciepło drewna, klasyczne fotele i codzienne barberskie rzemiosło.”

Status „otwarte” liczy jedna funkcja `getStatus(salon, now)` w `src/js/hours.js`, z danych powyżej, strefa `Europe/Warsaw`. Dla niedziel handlowych w NoVa Park pokaż „sprawdź w Booksy”.

## 10. Zdjęcia do pobrania

Pobierz do `source/salon/www/` i przepuść przez obecny skrypt obrazów (WebP/AVIF, `srcset`):

```
https://casanova-barbershop.pl/wp-content/uploads/2026/11/2026-10-06-4.jpg   nova_wnetrze
https://casanova-barbershop.pl/wp-content/uploads/2026/11/2026-10-06-3.jpg   nova_sciana
https://casanova-barbershop.pl/wp-content/uploads/2026/11/2026-10-06.jpg     nova_recepcja
https://casanova-barbershop.pl/wp-content/uploads/2026/11/2026-10-06-1.jpg   nova_kosmetyki
https://casanova-barbershop.pl/wp-content/uploads/2026/11/2026-10-06-2.jpg   nova_narzedzia
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_0059.jpeg      askana_wnetrze
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_0058.jpeg      askana_porsche
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_0048.jpeg      askana_stanowisko
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_0053.jpeg      askana_detale
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_8779.jpg       mostowa_zespol
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_8769.jpg       mostowa_wnetrze
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_8777.jpg       mostowa_detale
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_4641-scaled.jpg    manhattan_wnetrze
https://casanova-barbershop.pl/wp-content/uploads/2026/09/IMG_4793-scaled.jpeg   manhattan_rzemioslo
https://d8j0ntlcm91z4.cloudfront.net/user_3Gd1eRJIMrn8RB3wTpmNqzhebay/hf_20261120_124948_d04029e9-9a24-41a1-92d4-df2e43d08012.png   barber_przy_pracy_wzor (O nas, góra)
https://d8j0ntlcm91z4.cloudfront.net/user_3Gd1eRJIMrn8RB3wTpmNqzhebay/hf_20261120_124949_85896b1b-84a3-4841-ad7e-63f222164689.png   rzad_foteli_wzor (O nas, „charakter”)
```

Porsche bez tła jest już w repo: `docs/projekt-v3/zdjecia/porsche_wyciete.png`. Zdjęcia z casanova-barbershop.pl są własnością salonu i służą tylko w tym demo.

## 11. Co ma działać (kryteria odbioru)

- Wszystkie linki menu, domek, „Dalej” i stopka prowadzą na właściwe podstrony, z przejściem z v2.
- Wszystkie przyciski „Zarezerwuj…” otwierają właściwy profil Booksy w nowej karcie.
- Zakładki barberów, wybór kształtu twarzy, analiza zdjęcia, karuzela, mapa z pinezkami, statusy „otwarte”, paski opinii i ściana opinii działają.
- Pasek nawigacji zmienia kolor na jasnych i ciemnych sekcjach, ramka „Rezerwacja” na głównej zachowuje się jak w sekcji 1.
- Brak pustego pasa pod hero.
- Responsywność 375–1920 px, `prefers-reduced-motion`, fokus klawiatury, jeden `h1` na stronę.
- `npm run build` przechodzi bez błędów.
