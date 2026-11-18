# Etap 2: Pozostałe sekcje, wersja angielska i wykończenie

Uruchamiany dopiero po odbiorze etapu 1. Pełny kontekst: `docs/brief/BRIEF_pelny.md`.

---

## 1. Doświadczenie Casanova
- Bez zmian koncepcji: opis po lewej, trzy wyróżniki z ilustracjami po prawej, tło z zanikających sześciokątów.
- Dopracować ruch sekcji do poziomu etapu 1 (wejścia sterowane przewijaniem, liczniki z etapu 1).

## 2. Usługi
- Trzy główne usługi z ceną „od”: Strzyżenie (od 75 zł), Broda i golenie ([DO UZUPEŁNIENIA]), Pakiet Casanova (do 220 zł).
- Ilustracje bez ramek, na tle sekcji. Link „Pełny cennik” do Booksy.

## 3. Opinie
- Karuzela przesuwająca się sama, z pauzą po najechaniu i swipe'em.
- Prawdziwe opinie z Booksy [DO UZUPEŁNIENIA]. Placeholdery czytelne, bez wymyślonych opinii.

## 4. Barberzy
- Na razie tylko nagłówek.
- Przygotować komponent karty na przyszłość (ukryty): zdjęcie, imię, specjalizacja, przycisk „Zarezerwuj u …” (link do Booksy).

## 5. Galeria z Instagrama
- Siatka 6–9 ostatnich zdjęć. Na razie placeholdery i `TODO` do integracji, np. przez eksport ręczny lub widżet.

## 6. Salony
- Jedna mapa z czterema pinezkami (Leaflet + OpenStreetMap, bez cookies).
- Po kliknięciu pinezki: adres, godziny, przycisk rezerwacji. Dane [DO UZUPEŁNIENIA], znany tylko NoVa Park.
- Pozycja: przed stopką. W nawigacji link „Salony”.

## 7. Karty podarunkowe
- Krótka sekcja z opisem vouchera i przyciskiem „Kup kartę podarunkową”. Sposób sprzedaży [DO UZUPEŁNIENIA].

## 8. FAQ
- 6 pytań w akordeonie: spóźnienia, płatności, strzyżenie dzieci, czas wizyty, parking w NoVa Park, karty podarunkowe. Odpowiedzi [DO UZUPEŁNIENIA] lub ogólne [Z].

## 9. Wersja angielska
- Przełącznik PL/EN w nawigacji. Ścieżka `/en/` lub słownik w JS, wybierz prostsze w utrzymaniu.
- Tłumaczenie naturalne, nie dosłowne.

## 10. Analityka
- Plausible lub Umami (bez cookies, bez banera). Na razie tylko miejsce na skrypt i `TODO`.

## 11. Kryteria odbioru etapu 2
- Wszystkie sekcje z briefu obecne, kolejność: Hero → Doświadczenie → Perfumy (zapowiedź) → Usługi → Opinie → Barberzy → Galeria → Karty podarunkowe → FAQ → Salony → Stopka.
- PL/EN działa na każdej sekcji.
- Lighthouse mobile strony głównej: Performance co najmniej 90, Accessibility co najmniej 95.
- README z aktualną listą [DO UZUPEŁNIENIA].
