# Casanova Barbershop: strona koncepcyjna (wersja 2)

Strona marki Casanova Barbershop z Gorzowa Wielkopolskiego z zapowiedzią własnej linii perfum. To projekt koncepcyjny do portfolio i demo dla właściciela. Nie jest to oficjalna strona marki.

## Dokumenty (czytaj w tej kolejności)

1. `docs/brief/BRIEF_pelny.md`: pełny brief, czyli cele, grupa docelowa, ton, wszystkie sekcje i dane.
2. `docs/brief/ETAP_1_hero_i_perfumy.md`: zakres **bieżącego** etapu.
3. `docs/brief/ETAP_2_reszta_strony.md`: zakres kolejnego etapu. Nie realizuj go, dopóki użytkownik o to nie poprosi.

Brief ma pierwszeństwo przed obecnym kodem. Poprzednia wersja (scena teatralna z kurtynami, jedna strona) jest punktem wyjścia, a nie wzorem do zachowania. Co da się wykorzystać, wykorzystaj: strukturę Vite, nawigację, sekcje Doświadczenie, Usługi, Opinie, stopkę, model 3D flakonu, skrypty obrazów.

Oznaczenia: **[Z]** założenie do potwierdzenia, **[DO UZUPEŁNIENIA]** brak danych od salonu (w kodzie czytelny placeholder i komentarz `TODO`).

## Technologia

- Vite + HTML/CSS/JavaScript bez frameworka. Wiele stron: `index.html` i `perfumy/index.html`.
- Ruch: GSAP + ScrollTrigger, płynne przewijanie Lenis. 3D: Three.js, ładowane leniwie.
- Hosting docelowy: GitHub Pages przez GitHub Actions (`base` = `/casanova-barbershop/`). Repo jest na razie prywatne.
- Obrazy: WebP/AVIF w kilku szerokościach (`srcset`). Oryginały w `source/` nie są linkowane bezpośrednio.
- `<meta name="robots" content="noindex">`. Bez trackerów i bez cookies.

## Marka

| Token | Wartość | Użycie |
|---|---|---|
| Czerń | `#0A0A0A`, `#111111` | tła ciemnych sekcji |
| Biel ciepła | `#F7F5F1` | jasne sekcje, tekst na ciemnym |
| Beż | `#E3DED6`, `#C8C2B8` | tło opinii, tekst drugorzędny |
| Czerwień | `#C8231F` | tylko przyciski rezerwacji i drobne akcenty |

- Fonty: Cormorant Garamond (nagłówki), Inter (tekst), self-host.
- Nastrój: luksusowy męski klub. Spokojnie, elegancko, ciemno.
- Teksty po polsku: proste, męskie, konkretne, bez superlatyw i bez emoji.
- Logo: szeryfowy napis CASANOVA, tylko w hero i stopce, nigdy w pasku nawigacji.
- Nie wymyślaj danych salonu, opinii ani cen. Braki oznaczaj [DO UZUPEŁNIENIA].

## Higgsfield (generowanie obrazów i wideo): zasady obowiązkowe

1. Zanim wygenerujesz cokolwiek, sprawdź koszt (preflight / `get_cost`) i **zatrzymaj się**. Podaj użytkownikowi: co generujesz, którym modelem, w jakiej rozdzielczości i ile to kosztuje w kredytach. Generuj dopiero po jego zgodzie.
2. **Łączny limit tej sesji: 100 kredytów.** Prowadź sumę wydanych kredytów i podawaj ją przy każdej prośbie o zgodę.
3. Najpierw jedna tania próba kompozycji (niska jakość lub rozdzielczość), dopiero potem wersja finalna.
4. Każdy wygenerowany plik zapisz w `source/higgsfield/` z opisową nazwą, a prompt w `source/higgsfield/PROMPTY.md`.
5. Bez wizerunków prawdziwych osób. Wnętrza mają przypominać salon Casanova (referencje w `source/salon/`).

## Jakość

- Responsywność: 375, 414, 768, 1024, 1280, 1440, 1920 px. Telefon i tablet to pełnoprawne wersje.
- Lighthouse mobile: strona główna Performance ≥ 90, podstrona perfum ≥ 80, Accessibility ≥ 95.
- `prefers-reduced-motion` respektowane wszędzie.
- Semantyczny HTML, jeden `h1` na stronę, widoczny fokus, obsługa klawiaturą (flakony jako przyciski).

## Sposób pracy

1. Zacznij od **planu**: co zmieniasz, struktura plików, lista generacji Higgsfield z szacowanym kosztem. Pokaż plan i poczekaj na akceptację.
2. Buduj etapami, z commitem po każdym kroku i czytelnym opisem po polsku.
3. Po każdym większym kroku zrób zrzuty ekranu (Playwright) na 375, 768 i 1440 px i sam je oceń. Popraw, zanim pójdziesz dalej.
4. Na koniec etapu: podsumowanie (co zrobione, wydane kredyty, odchylenia od briefu, znane ograniczenia), aktualny README i lista [DO UZUPEŁNIENIA].
5. Bez sekretów i prywatnych adresów e-mail w repozytorium.
