# Etap 1: Hero, ruch i podstrona perfum

Cel etapu: część strony, która ma robić największe wrażenie. Po tym etapie strona ma wyglądać jak marka premium od pierwszego ekranu, a podstrona perfum jak interaktywna reklama luksusowych perfum.

Pełny kontekst: `docs/brief/BRIEF_pelny.md`.

---

## 1. Fundament ruchu (cała strona)

- **Płynne przewijanie:** Lenis.
- **Animacje sterowane przewijaniem:** GSAP + ScrollTrigger.
- Elementy sekcji wyjeżdżają, przesuwają się i nakładają przy przewijaniu. Przejścia między sekcjami płynne.
- Poziom ruchu: dużo, efekt „wow”, ale w spokojnym, luksusowym tempie. Bez szarpnięć i bez efektów dla samych efektów.
- **Liczniki:** „5,0” i „8 000” w sekcji Doświadczenie odliczają się przy wejściu w ekran.
- **Telefon:** ten sam pomysł w lżejszej wersji (mniej warstw, krótsze sekwencje).
- **`prefers-reduced-motion`:** bez sekwencji przewijania i bez płynnego scrolla, treść widoczna od razu.

## 2. Hero (strona główna)

- **Kadr:** szeroki widok całego wnętrza salonu: sześciokątne lampy LED na suficie, fotele barberskie, lustra, motoryzacyjne akcenty, ciemny, ciepły nastrój. Maksymalnie realistyczny obraz wygenerowany w Higgsfield. Prawdziwe zdjęcia salonu (`source/salon/`) służą jako referencja wyglądu wnętrza.
- **Warstwy (efekt głębi):**
  1. tło: wnętrze salonu,
  2. napis CASANOVA (serif, bardzo duży),
  3. pierwszy plan: fotel barberski, którego oparcie zasłania dół liter.
  Fotel na pierwszym planie to osobny obraz z przezroczystym tłem (osobna generacja lub wycięcie), dopasowany perspektywą i światłem do tła.
- **Ruch na wejściu:** powolny ruch kamery lub zoom tła, warstwy delikatnie przesunięte względem siebie (paralaksa).
- **Pierwsze przewinięcie:** kamera „wjeżdża” w głąb salonu (skala i przesunięcie warstw z różną prędkością), napis odpływa, scena płynnie przechodzi w sekcję Doświadczenie.
- **Wzór efektu:** końcowe hero ze strony z filmu Kyle'a Skelly'ego „Build Cinematic Websites with Claude Code FAST” (https://www.youtube.com/watch?v=F7ygmxQxwWM). Dokładny opis efektu [DO UZUPEŁNIENIA]. Do tego czasu zastosuj opis z tego punktu.
- **Pod napisem:** „BARBERSHOP · GORZÓW WIELKOPOLSKI”, przyciski „Zarezerwuj termin” (czerwony) i „Zobacz perfumy” (obramowany, prowadzi na podstronę perfum).
- **Nawigacja:** bez logo i bez napisu CASANOVA w pasku. Linki: Doświadczenie, Perfumy, Usługi, Opinie, Barberzy, Kontakt. Po prawej tylko przycisk „Zarezerwuj”.

## 3. Sekcja perfum na stronie głównej (zapowiedź)

- Zastępuje obecną scenę teatralną. Kurtyn, kamiennej ściany i półek nie używamy.
- Krótka, efektowna zapowiedź: odznaka „NOWOŚĆ”, nagłówek „Kolekcja Nº”, trzy flakony w nowej, minimalistycznej scenerii (jak na podstronie), przycisk „Zobacz kolekcję” prowadzący na podstronę.

## 4. Podstrona perfum (`/perfumy/`)

### Sceneria
- Minimalistyczna, elegancka przestrzeń w stylu reklam marek perfumeryjnych premium: ciemne, matowe tło, miękkie światło, minimalistyczne postumenty lub półeczki.
- Tło sceny generowane w Higgsfield albo zbudowane w 3D, w zależności od tego, co da lepszy i lżejszy efekt. Uzasadnij wybór w planie.
- **Trzy flakony stoją obok siebie jak trzy równorzędne pomniki,** każdy na swoim postumencie, pięknie podświetlony od góry i z boku. Flakony stoją stabilnie na postumentach, nie lewitują.

### Interakcja
1. **Start:** trzy flakony obok siebie, krótki tekst wprowadzający, podpowiedź „Wybierz zapach”.
2. **Najechanie:** flakon delikatnie się rozjaśnia.
3. **Kliknięcie:** wybrany flakon unosi się nad postumentem i zaczyna lewitować, pozostałe przygasają.
4. **Przewijanie po wyborze:** flakon przesuwa się po ekranie, przybliża i obraca w 3D. W rytmie przewijania pojawiają się kolejne informacje:
   - nuty głowy, serca i bazy (osobno, z krótkim opisem),
   - opis i historia zapachu (tekst do przeczytania, 3–5 zdań),
   - flakon: szkło z grubym dnem, matowa czarna zakrętka, czerwony jedwabny sznurek, etykieta,
   - pojemność 100 ml, cena (przedział 199–299 zł, dokładna kwota [DO UZUPEŁNIENIA]),
   - informacja o premierze („Wkrótce”).
5. **Przejście do kolejnego zapachu:** płynne, sterowane przewijaniem, jak przejścia między szczytami w filmie referencyjnym. Można też wrócić do widoku trzech flakonów.
6. **Na końcu:** formularz zapisu na premierę.

### Model 3D flakonu
- Three.js. Punkt wyjścia: obecny `src/js/bottle3d.js` i `docs/referencje/flakon_3d_test.html`.
- Prostokątny blok grubego szkła z bardzo grubym dnem, płyn w kolorze wariantu, srebrny kołnierz, matowa czarna prostokątna zakrętka, czerwony sznurek, kremowa etykieta z teksturą z kart katalogowych (`source/perfumy/`).
- Szkło: `MeshPhysicalMaterial` z transmisją, realistyczne odbicia (mapa otoczenia). Jakość na poziomie reklamy, nie dema.
- Ładowanie leniwe, dopiero przy wejściu na podstronę lub w sekcję.

### Dane zapachów

| Zapach | Kolor płynu | Nuty [Z] |
|---|---|---|
| Nº1 Barber | bursztynowo-koniakowy | bergamotka, tytoń, skóra, wanilia |
| Nº2 Noir | dymnie czarny z fioletowym odblaskiem | czarny pieprz, oud, kadzidło, ambra |
| Nº3 Warta | jasnooliwkowy | zielona trawa, wetiwer, mech dębowy, piżmo |

Opisy i historie zapachów napisz sam (oznacz w kodzie jako [Z]): prosto, męsko, bez superlatyw.

### Formularz zapisu na premierę
- Pola: e-mail, wybór zapachu (Nº1, Nº2, Nº3, „wszystkie”), zgoda na kontakt (RODO).
- Komunikat: rabat premierowy dla zapisanych (wysokość [DO UZUPEŁNIENIA]).
- W demo formularz nie wysyła danych: walidacja i komunikat „Dziękujemy, damy znać o premierze”. Miejsce na późniejszą integrację oznacz `TODO`.

## 5. Kryteria odbioru etapu 1

- Hero: napis wyraźnie schowany za fotelem, warstwy dopasowane, wjazd kamery płynny przy przewijaniu.
- Podstrona perfum: wybór flakonu, lewitacja, obrót 3D i odkrywanie informacji działają płynnie myszką i dotykiem.
- Działa na 375, 768, 1440 i 1920 px.
- Lighthouse mobile: Performance co najmniej 80 na podstronie perfum i co najmniej 90 na stronie głównej.
- Zrzuty ekranu (Playwright) kluczowych momentów: hero, hero po przewinięciu, wybrany flakon, nuty, formularz. Zapisz je w `docs/zrzuty/etap1/`.
