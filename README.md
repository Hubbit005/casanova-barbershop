# Casanova Barbershop: strona koncepcyjna (wersja 3)

Projekt koncepcyjny strony Casanova Barbershop z Gorzowa Wielkopolskiego z zapowiedzią linii perfum **Kolekcja Nº**. **Nie jest to oficjalna strona marki.** Strony mają `noindex`, nie używają cookies ani trackerów.

- Specyfikacja: `CLAUDE.md`, makieta i źródło prawdy etapu v3: `docs/projekt-v3/README.md` + 8 plansz PNG
- Poprzednie etapy: `docs/projekt-v2/`, brief: `docs/brief/`
- Oryginalne materiały: `source/` (nie są linkowane na stronie)
- Zdjęcia z casanova-barbershop.pl (`source/salon/www/`) są własnością salonu i służą tylko w tym demo.

## Stan: etap v3 (makieta z Penpota z 20.11.2026)

| Strona | Adres (dev) | Co jest |
|---|---|---|
| Strona główna | `/casanova-barbershop/` | Hero z napisem za fotelem i statusem NoVa Park na żywo; „Wybierz swój salon” (4 salony, ocena, status, plaster heksagonalnych lamp); przypięty poziomy „Liczy się cały proces”; manifest; Kolekcja Nº; dwa niezsynchronizowane paski opinii z kolażem 3 zdjęć; duży cytat*; bon podarunkowy z wyborem wariantu*. |
| O nas | `/o-nas/` | CASANOVA / zdjęcie barbera (wzór) / BARBERSHOP, charakter salonów, „Cztery salony. Jeden standard.”, lewitujące Porsche z parallaxą, cztery wartości, zakładki barberów 4 salonów z rezerwacją u konkretnej osoby. |
| Perfumy | `/perfumy/` | Bez zmian treści (lot flakonów z etapu 1); nowe menu, „Dalej: Usługi”, akcenty bez czerwieni. |
| Usługi | `/uslugi/` | Cennik NoVa Park w trzech grupach, jedna linia na wiersz, okrągłe zdjęcie przy kursorze, „Pełny cennik” do Booksy. |
| Dobierz fryzurę | `/dobierz-fryzure/` | **Nowa.** Zgoda, aparat albo zdjęcie, analiza kształtu twarzy lokalnie w przeglądarce (MediaPipe), ręczny wybór z 6 kształtów, 6 fryzur i 4 typy zarostu dla każdego kształtu. |
| Lokalizacje | `/lokalizacje/` | Karuzela zdjęć salonów, cztery salony z prawdziwymi danymi i statusem na żywo, ciemna mapa (Leaflet) z 4 pinezkami powiązanymi z listą. |
| Opinie i kontakt | `/opinie-i-kontakt/` | 5,0, wyróżniona opinia*, ściana opinii* w dwóch rzędach, ciemny blok kontaktu z telefonami 4 salonów. |

`*` treść poglądowa (w kodzie `TODO: fikcja`, na stronie dopisek „* Treść poglądowa. Do podmiany na dane salonu.”).

**Nawigacja:** przezroczysty pasek przyklejony przez cały scroll; kolor napisów zmienia się nad jasnymi i ciemnymi sekcjami (IntersectionObserver, `data-nav-theme` albo `data-theme` sekcji). Domek, sześć pozycji, „Rezerwacja” w ramce (na głównej bez ramki nad hero). „Dalej” na każdej stronie: Główna → O nas → Perfumy → Usługi → Dobierz fryzurę → Lokalizacje → Opinie → Casanova.

**Ruch:** przejścia między podstronami z v2 (View Transitions, awaryjnie GSAP), ruch kamery w hero, paski opinii, poziomy „proces”, hover w cenniku, karuzela, parallax Porsche, przenikanie zakładek barberów, ściana opinii. Bez wjazdów fade-up na każdej sekcji. `prefers-reduced-motion`: wszystko stoi, proces jako siatka, rzędy opinii przewijane ręcznie.

**Rezerwacje:** każdy przycisk z `data-booksy="id-salonu"` otwiera Booksy właściwego salonu w nowej karcie (`src/data/salons.js`); bez wskazanego salonu NoVa Park [Z].

**Statusy „otwarte”:** jedna funkcja `getStatus(salon, now)` w `src/js/hours.js`, strefa `Europe/Warsaw`, odświeżanie co minutę. Krótka przerwa (Mostowa 14:00–14:30) pokazywana jako „przerwa”. W niedziele handlowe NoVa Park pokazuje „sprawdź w Booksy” (kalendarz niedziel handlowych liczony w kodzie [Z]).

### Mapa

Domyślnie **Leaflet + kafle CARTO `dark_all`** (bez klucza API, `src/js/salon-map.js`). Leaflet ładuje się dopiero, gdy sekcja mapy zbliża się do ekranu. Zamiana na Google Maps JS API: w `build()` zamiast `L.map` i `L.tileLayer` utwórz `new google.maps.Map(canvas, { styles: <ciemny styl> })` z kluczem w skrypcie `https://maps.googleapis.com/maps/api/js?key=…`, a pinezki jako `google.maps.Marker` z tymi samymi współrzędnymi i tym samym `highlight(id)` w zdarzeniu `click`. Klucza nie trzymamy w repozytorium.

### Dobierz fryzurę: analiza zdjęcia

- `@mediapipe/tasks-vision` ładuje się dopiero po zaznaczeniu zgody (osobny fragment JS). Pliki WASM i model `face_landmarker.task` (ok. 3,6 MB) są w `public/mediapipe/`, więc strona nie łączy się z CDN Google.
- Heurystyka (opisana w `src/js/face/analyze.js`): proporcje długości twarzy, szerokości czoła, kości policzkowych i żuchwy z punktów siatki MediaPipe → jeden z 6 kształtów. Wynik orientacyjny.
- Obraz z aparatu albo pliku trafia tylko na `<canvas>` w tej karcie. Nic nie jest wysyłane ani zapisywane.
- Przy braku twarzy, odmowie aparatu albo błędzie wczytania pojawia się komunikat i podpowiedź, żeby wybrać kształt ręcznie.

## Uruchomienie

Wymagany Node.js 20+ (testowane na 22).

```bash
npm install
```

```bash
npm run dev       # http://localhost:5173/casanova-barbershop/
```

```bash
npm run build     # build produkcyjny do dist/ (7 stron)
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
| `scripts/salon_images.py` | Warianty zdjęć salonów: v2 z `source/salon/`, v3 z `source/salon/www/` (16 zdjęć z sekcji 10 README v3) i Porsche bez tła z kanałem alfa. |
| `scripts/shots.mjs`, `scripts/shots-perfume.mjs` | Zrzuty kadrów (Playwright) w punktach przewijania i kluczowych momentach podstrony perfum. |

## Struktura

```
index.html, o-nas/, perfumy/, uslugi/, dobierz-fryzure/, lokalizacje/, opinie-i-kontakt/   strony
vite.config.js              wejścia stron + plugin wstawek HTML (<!-- @include nav active="o-nas" -->)
src/
  partials/                 head, nav, footer, dalej: wspólne kawałki HTML
  pages/                    wejście JS każdej strony
  data/
    salons.js               dane 4 salonów (adresy, telefony, godziny, Booksy, współrzędne, opisy)
    barbers.js              składy barberów (specjalności poglądowe *)
    face-shapes.js          6 kształtów twarzy × 6 fryzur i 4 typy zarostu
  js/
    common.js               wspólny start: style bazowe, Lenis, nawigacja, statusy, przejścia
    motion.js               Lenis + ScrollTrigger, jedno wygaszanie (power3.out), reduced motion
    transitions.js          przejścia między podstronami, „Dalej” przewijaniem
    nav.js                  kolor paska wg sekcji (IntersectionObserver), ramka „Rezerwacja”, menu pełnoekranowe
    hours.js, status.js     status „otwarte / zamknięte” na żywo
    toast.js                przyciski Booksy (data-booksy), linki do uzupełnienia
    hero.js                 ruch kamery w hero (bez przypinania), paralaksa kursora
    honeycomb.js            plaster heksagonalnych lamp (SVG)
    process.js              poziomy „Liczy się cały proces”
    marquee.js              paski opinii (różne tempo i przyspieszenie)
    gift.js                 bon podarunkowy
    barbers.js              zakładki barberów
    car.js                  parallax Porsche
    hover-media.js          okrągłe zdjęcie przy kursorze (Usługi)
    salon-carousel.js       karuzela salonów
    salon-map.js            mapa Leaflet z pinezkami
    face/analyze.js         MediaPipe Face Landmarker + heurystyka kształtu
    reveal.js               paralaksa [data-speed] (główna, O nas, perfumy) i wejścia treści na /perfumy/
    newsletter.js           zapis e-mail w stopce (demo)
    perfume/                lot flakonów i formularz (etap 1)
  styles/                   fonts, base, nav, components, footer, transitions + po pliku na stronę
public/img/                 obrazy strony (AVIF/WebP/JPEG/PNG)
public/mediapipe/           WASM i model MediaPipe (samodzielny hosting)
source/                     oryginały (nie są linkowane)
```

## Higgsfield

Prompty, pliki i koszty: `source/higgsfield/PROMPTY.md`. Łącznie wydane **629 kredytów** (saldo 661,83 → 32,83). Etapy v2 i v3: **0 kredytów** (bez generacji). Dwa wzory zdjęć do O nas (`barber_przy_pracy_wzor`, `rzad_foteli_wzor`) wygenerował autor poza tą sesją; pobrane z adresów w README v3, sekcja 10.

| Co | Model | Kredyty |
|---|---|---|
| Hero salonu (próba, kadr A, tło B) | Nano Banana 2.1 | 12 |
| Scena perfum, klatki Nº1, film Nº1 360° (wersja z rozdziałami, zastąpiona) | Nano Banana 2.1, Seedance 2.0 | 50 |
| Lot perfum: klatki zawisu, 6 odcinków + powtórki | Nano Banana 2.1 4K, Kling 3.0 4K, Seedance 2.0 1080p | 567 |

## Do uzupełnienia przez salon [DO UZUPEŁNIENIA]

| Co | Gdzie |
|---|---|
| Liczba opinii na Booksy („ok. 8 000”) do potwierdzenia | `index.html`, `opinie-i-kontakt/index.html` |
| Prawdziwe opinie z Booksy (duży cytat, wyróżniona opinia, ściana opinii) za zgodą autorów | `index.html`, `opinie-i-kontakt/index.html` |
| Bon podarunkowy: opis, cena wariantu z Nº1, numer i ważność bonu, sposób zakupu | `index.html` |
| Specjalności barberów i ich zdjęcia (portrety) | `src/data/barbers.js`, `src/js/barbers.js` |
| Własne zdjęcia do O nas zamiast wzorów z Higgsfield (`barber_przy_pracy_wzor`, `rzad_foteli_wzor`) | `source/salon/www/`, `scripts/salon_images.py` |
| E-mail kontaktowy i profil Instagram (na stronie z gwiazdką) | `opinie-i-kontakt/index.html` |
| Adresy profili Instagram i Facebook, polityka prywatności | `src/partials/footer.html` |
| Usługa zapisu e-mail w stopce i zgoda RODO | `src/js/newsletter.js`, `src/partials/footer.html` |
| Godziny NoVa Park w niedziele handlowe | `src/data/salons.js` (teraz „sprawdź w Booksy”) |
| Ceny pozostałych salonów (na stronie tylko NoVa Park) | `uslugi/index.html` |
| Perfumy: cena, rabat premierowy, termin premiery, nuty, administrator danych | `perfumy/index.html`, `src/js/perfume/form.js` |
| Zgoda właściciela na użycie marki, zdjęć z casanova-barbershop.pl i wizualizacji | — |

## Odchylenia od makiety v3 i decyzje [Z]

- **Pusty pas pod hero naprawiony u źródła:** w v2 hero miało 320svh i przypiętą scenę z `pinSpacing: false`; przez pierwsze 120svh scena tylko ciemniała. Teraz hero ma wysokość ekranu i nie jest przypięte; ruch kamery trwa, gdy hero wyjeżdża, więc „Wybierz swój salon” widać od pierwszego ruchu kółkiem. Kamera „wjeżdża” krócej niż w v2.
- **Plansza ruchu (00) a README:** na planszy „Rytuał” ma karty Kawa, Konsultacja, Cięcie, Gorący ręcznik, a manifest hasło „Strzyżemy w Gorzowie od [rok]”. Zgodnie z README i planszą strony głównej są „Konsultacja, Rzemiosło, Standard obsługi, Efekt” oraz „Więcej niż dobre strzyżenie.”.
- **Tekst kroku 04 „Efekt”** jest na planszy ucięty; dopisany: „Fryzura ma dobrze wyglądać po wyjściu z salonu, ale też na co dzień.”
- **„Wszystkie opinie”** stoi w kremowym pasie między cytatem a bonem (jak na planszy).
- **Bon:** domyślnie zaznaczony wariant z Nº1 (karta jak na planszy); wybór wariantu zmienia napis na karcie i pokazuje albo chowa flakon. „Kup bon” prowadzi do `/opinie-i-kontakt/#kontakt` [Z].
- **Rezerwacja bez wskazanego salonu** (pasek, hero, „Zarezerwuj termin”, kontakt, cennik) otwiera Booksy NoVa Park [Z].
- **Ściana opinii:** dwie karty dopisane (pierwsza i ostatnia są na planszy ucięte), wszystkie z gwiazdką.
- **Lokalizacje:** pod NoVa Park, Askaną i Mostową zdjęcie na pełną szerokość (Martini, plakat Porsche 934, zespół Mostowej); Manhattan bez niego, bo zaraz jest mapa. Zdjęcia w karuzeli i przy salonach dobrane z 14 zdjęć salonów.
- **Pinezki mapy** w kolorze tekstu (krem), aktywna wypełniona, z nazwą obok. Kafle CARTO zamiast Google Maps (bez klucza) [Z].
- **Czerwień** tylko na przyciskach rezerwacji; na `/perfumy/` czerwone etykiety i numery zmienione na kolor tekstu (README v3, sekcja 0), treść bez zmian. Obwódka fokusu w kolorze tekstu.
- **Domek na telefonie:** w menu pełnoekranowym ikona z podpisem „Strona główna” jako pierwsza pozycja.
- **Dobierz fryzurę:** podgląd z aparatu lustrzany, przycisk „Zrób zdjęcie” i „Zatrzymaj aparat” na podglądzie (na planszy ich nie ma, są potrzebne do działania). Treści dla 5 kształtów poza „Kwadratową” przeredagowane samodzielnie, bo casanova-barbershop.pl/dobierz-fryzure nie był czytany w tej sesji.
- **Etykiety projektanta** z makiety (czerwone wersaliki) nie trafiły na stronę.

## Znane ograniczenia

- **Etap v3 nie był uruchamiany w przeglądarce ani budowany** (zgodnie z ustaleniem: testy i `npm run build` wspólnie na końcu). Odstępy, kolaż, karta bonu i pozycje pinezek są przeliczone z plansz i mogą wymagać dostrojenia na żywo.
- **Analiza twarzy** to prosta heurystyka proporcji; przy bocznym świetle, okularach i obróconej głowie wynik bywa niepewny (komunikat przy obrocie twarzy). MediaPipe wymaga WebAssembly z SIMD (wszystkie aktualne przeglądarki); wariant bez SIMD nie jest dołączony.
- **Aparat** działa tylko przez HTTPS albo `localhost`.
- **Niedziele handlowe** liczone wg zasad z 2025 r. (ostatnia niedziela stycznia, kwietnia, czerwca, sierpnia, Niedziela Palmowa, trzy niedziele przed Wigilią) [Z].
- **Mapa** potrzebuje dostępu do `basemaps.cartocdn.com`; bez sieci zostaje ciemne pole i lista adresów.
- **Przejście View Transitions** działa w przeglądarkach z `@view-transition` między dokumentami (Chrome/Edge 126+, Safari 18.2+); w pozostałych wersja GSAP.
- Strona perfum waży ok. 42 MB wideo na komputerze (ok. 18 MB na telefonie); każdy odcinek ładuje się dopiero w pobliżu.
