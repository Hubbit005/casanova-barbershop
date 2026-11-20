# Casanova Barbershop: strona koncepcyjna

Strona marki Casanova Barbershop z Gorzowa Wielkopolskiego z zapowiedzią własnej linii perfum. To projekt koncepcyjny do portfolio i demo dla właściciela. Nie jest to oficjalna strona marki.

## Dokumenty (czytaj w tej kolejności)

1. `docs/projekt-v3/README.md` + plansze PNG w tym folderze: **bieżący etap (v3)**. Makieta z Penpota z 20.11.2026. Ma pierwszeństwo przed v2 i briefami etapów.
2. `docs/brief/BRIEF_pelny.md`: pełny brief, czyli cele, grupa docelowa i ton. Dane salonów w v3 README są aktualniejsze.
3. `docs/projekt-v2/README.md`: poprzedni etap. Obowiązuje tylko tam, gdzie v3 nic nie zmienia (przejścia między podstronami, hero, `/perfumy/`).
4. `docs/brief/ETAP_1_hero_i_perfumy.md`, `ETAP_2_reszta_strony.md`: archiwum.

Makieta i brief mają pierwszeństwo przed obecnym kodem. Poprzednia wersja (scena teatralna z kurtynami, jedna strona) jest punktem wyjścia, a nie wzorem do zachowania. Co da się wykorzystać, wykorzystaj: strukturę Vite, nawigację, sekcje Doświadczenie, Usługi, Opinie, stopkę, model 3D flakonu, skrypty obrazów.

Oznaczenia: **[Z]** założenie do potwierdzenia, **[DO UZUPEŁNIENIA]** brak danych od salonu (w kodzie czytelny placeholder i komentarz `TODO`).

## Technologia

- Vite + HTML/CSS/JavaScript bez frameworka. Wiele stron: `index.html`, `o-nas/`, `perfumy/`, `uslugi/`, `dobierz-fryzure/`, `lokalizacje/`, `opinie-i-kontakt/`.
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
| Krem | `#F2EFE9` | tła jasnych podstron (v2) |
| Atrament | `#161412` | tekst na kremowym |
| Czerwień | `#C8231F` | tylko przyciski rezerwacji, nigdy jako akcent |

- Fonty: Bodoni Moda (nagłówki, od v2), Inter (tekst), self-host. Cormorant Garamond tylko tam, gdzie zostaje stary kod.
- Nastrój: luksusowy męski klub. Spokojnie, elegancko, ciemno.
- Teksty po polsku: proste, męskie, konkretne, bez superlatyw i bez emoji.
- Logo: szeryfowy napis CASANOVA, tylko w hero i stopce, nigdy w pasku nawigacji. Pasek: domek, sześć pozycji menu i przycisk „Rezerwacja” w ramce, bez linku „Booksy”.
- Nie wymyślaj danych salonu, opinii ani cen. Treści poglądowe z makiety mają gwiazdkę `*` i komentarz `TODO: fikcja`.

## Higgsfield (generowanie obrazów i wideo): zasady obowiązkowe

1. Zanim wygenerujesz cokolwiek, sprawdź koszt (preflight / `get_cost`) i **zatrzymaj się**. Podaj użytkownikowi: co generujesz, którym modelem, w jakiej rozdzielczości i ile to kosztuje w kredytach. Generuj dopiero po jego zgodzie.
2. **Łączny limit tej sesji: 100 kredytów.** Prowadź sumę wydanych kredytów i podawaj ją przy każdej prośbie o zgodę.
3. Najpierw jedna tania próba kompozycji (niska jakość lub rozdzielczość), dopiero potem wersja finalna.
4. Każdy wygenerowany plik zapisz w `source/higgsfield/` z opisową nazwą, a prompt w `source/higgsfield/PROMPTY.md`.
5. Bez wizerunków prawdziwych osób. Wnętrza mają przypominać salon Casanova (referencje w `source/salon/`).
6. W etapie v3 nie ma żadnych generacji. Zdjęcia: lista w `docs/projekt-v3/README.md` (sekcja 10), `source/salon/` i `docs/projekt-v3/zdjecia/`.

## Jakość

- Responsywność: 375, 414, 768, 1024, 1280, 1440, 1920 px. Telefon i tablet to pełnoprawne wersje.
- Lighthouse mobile: strona główna Performance ≥ 90, podstrona perfum ≥ 80, Accessibility ≥ 95.
- `prefers-reduced-motion` respektowane wszędzie.
- Semantyczny HTML, jeden `h1` na stronę, widoczny fokus, obsługa klawiaturą (flakony jako przyciski).

## Sposób pracy

1. Zacznij od **planu**: co zmieniasz, struktura plików, lista generacji Higgsfield z szacowanym kosztem. Pokaż plan i poczekaj na akceptację.
2. Buduj etapami, z commitem po każdym kroku i czytelnym opisem po polsku.
3. Bez zrzutów ekranu i testów Playwright (oszczędność limitu, decyzja z 18.11.2026). Po każdym kroku napisz w 2–3 zdaniach, co użytkownik zobaczy w `npm run dev` i pod jakim adresem. Ocenia on sam.
4. Na koniec etapu: podsumowanie (co zrobione, wydane kredyty, odchylenia od briefu, znane ograniczenia), aktualny README i lista [DO UZUPEŁNIENIA].
5. Bez sekretów i prywatnych adresów e-mail w repozytorium.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
