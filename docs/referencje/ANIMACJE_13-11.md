# Casanova — specyfikacja ruchu (do CLAUDE.md przy budowie w Claude Code)

Cel: strona ma wyglądać na żywą, ale spokojną. Ruch jest ciągły, wolny i subtelny; nic nie skacze. Wszystko w CSS/JS na assetach z `casanova/assety`, bez plików wideo (lekkość, brak problemu z przezroczystością).

Zasady ogólne
- Animacje ciągłe: tylko `transform` i `opacity` (GPU), bez animowania `top/left/width`.
- Animacje startują, gdy sekcja wchodzi w ekran (IntersectionObserver), i pauzują poza ekranem.
- `prefers-reduced-motion: reduce` → wyłączyć pętle, zostawić stany statyczne.
- Tempo: pętle 4–10 s, `ease-in-out`. Żadnych pętli szybszych niż 2 s poza słupkiem.

1. Słupek barberski (kręcenie)
- Warstwy: pasy pod spodem + `08b_slupek_pusty.png` (obudowa z pustym szkłem) na wierzchu.
- Pasy: `repeating-linear-gradient(-55deg, #C8231F 0 28px, #F7F5F1 28px 56px)` przycięte do kształtu szkła (border-radius), animowane `background-position-x` o jedną długość okresu → pętla bez szwu.
- Prędkość: 1 okres na 1,6 s, `linear`, `infinite`.
- Na pasach lekki cień wewnętrzny (inset shadow) po bokach, żeby walec był okrągły.

2. Światło (widać, że świeci)
- Reflektor nad perfumami: stożek (gradient radialny, `mix-blend-mode: screen`) „oddycha”: opacity 0,85 → 1 → 0,85 w 6 s, plus rzadkie, ledwo widoczne mrugnięcie (opacity −8% przez 120 ms co ok. 9 s), jak żarówka teatralna.
- Kurz w snopie: 25–40 drobinek (canvas), dryf w górę 8–15 px/s, losowe migotanie, tylko wewnątrz stożka.
- LED pod półkami: poświata pulsuje 0,8 → 1 w 4 s, przesunięte w fazie między półkami (0 / 1,3 / 2,6 s).
- Flakony: co 5–7 s przez szkło przechodzi refleks (biały gradient pod kątem 20°, maska do kształtu flakonu, 900 ms).
- Hero: delikatny „flicker” podświetlenia napisu CASANOVA raz przy wejściu, potem stały blask (text-shadow).

3. Kurtyny (minimalne falowanie)
- Każda kurtyna: `transform-origin: top center`, kołysanie `rotate(-0.6deg) → rotate(0.6deg)` + `skewX(±0.4deg)` w 7 s, lewa i prawa w przeciwfazie.
- Fałdy: filtr SVG `feTurbulence` + `feDisplacementMap` (scale 4–6), `baseFrequency` animowane bardzo wolno (12 s) → materiał lekko faluje, góra nieruchoma (maska gradientowa: 0% przy karniszu, 100% przy dole).
- Frędzle lambrekinu: kołysanie ±1,5° w 3 s, każdy fragment z innym opóźnieniem.
- Otwarcie: przy wejściu sekcji kurtyny rozsuwają się z zamkniętego stanu w 1,6 s (`cubic-bezier(.7,0,.2,1)`), potem włącza się reflektor (300 ms po otwarciu).

4. Pozostałe akcenty
- Porsche: przy wejściu wjeżdża z lewej 120 px + lekkie odbicie; koła obracają się podczas wjazdu.
- Głowa jelenia, brzytwa, kask: parallax 0,9–1,1 przy scrollu + subtelne „pływanie” ±4 px w 8 s.
- Tło z desek: powolny dryf w prawo (już w projekcie), 60 s na cykl.

Kolejność wdrażania (od największego efektu): słupek → reflektor i kurz → kurtyny → refleksy na flakonach → reszta.

## Aktualizacja 13.11 — scena perfum („Jeden z dziesięciu”)
- Po rozsunięciu kurtyny stoją po bokach jak w Penpot; widać wszystkie trzy flakony naraz.
- Oświetlenie: cała scena przyciemniona (czarna nakładka ok. 90%) z jednym okrągłym, ostrym otworem reflektora (maska radial-gradient) + snop światła z góry i kurz w snopie.
- Nieoświetlone flakony to sylwetki (brightness 16%, niska saturacja): widać, że coś stoi, ale nie widać, co.
- Najechanie kursorem: reflektor płynnie przesuwa się na ten flakon (interpolacja ok. 12% na klatkę), tylko on i jego półka są oświetlone. Bez najechania światło stoi na Nº2.
- Kliknięcie: tło ciemnieje do ok. 97%, flakon wyjeżdża do przodu w powiększeniu, reflektor rośnie i łapie go w kadr; obok panel: numer, nazwa, opis, nuty, cena, „Dodaj do koszyka”. Zamknięcie: ✕, Esc albo klik w tło.
- Referencja działająca: casanova_podglad_ruchu.html (wzorzec do Claude Code).
