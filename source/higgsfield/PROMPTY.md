# Generacje Higgsfield: prompty i koszty

Limit sesji etapu 1: 100 kredytów. Każda generacja zatwierdzona przez użytkownika przed uruchomieniem.
Referencje: `source/salon/salon_nova_park_1.jpg`, `source/salon/salon_nova_park_2.jpg`.

| # | Plik(i) | Model, rozdzielczość | Koszt | Suma |
|---|---|---|---|---|
| 1 | `hero_proba_27c6512a.png`, `hero_proba_2fcaf33b.png`, `hero_proba_87e79de4.png`, `hero_proba_8f192d3f.png` | Nano Banana 2.1, 1K 16:9, 4 warianty, ref. 2 zdjęcia salonu | 6 | 6 |
| 2 | `hero_A_4k.png` (5504×3072) | Nano Banana 2.1, 4K 16:9, edycja wariantu 27c6512a | 3 | 9 |
| 3 | `hero_B_4k.png` (5504×3072) | Nano Banana 2.1, 4K 16:9, edycja kadru A (usunięcie fotela) | 3 | 12 |
| 4 | `scena_proba_c923d702.png`, `scena_proba_68174022.png` | Nano Banana 2.1, 1K 16:9, 2 warianty, ref. przód i 3/4 trzech flakonów | 3 | 15 |
| 5 | `scena_4k.png` (5504×3072) | Nano Banana 2.1, 4K 16:9, edycja wariantu c923d702 + przody flakonów | 3 | 18 |
| 6 | `n1_klatka_2k.png` (2752×1536) | Nano Banana 2.1, 2K 16:9, edycja sceny + przód i etykieta Nº1 | 2 | 20 |
| 7 | `n1_film_proba_480p.mp4` (864×496, 6 s) | Seedance 2.0 fast, 480p, start=end=klatka Nº1, 5 ujęć Nº1 jako referencje | 6 | 26 |
| 8 | `n1_film.mp4` (720p, 8 s) | Seedance 2.0 std, 720p, start=end=klatka Nº1, 5 ujęć Nº1 jako referencje | 36 | 62 |
| 9 | `h1_zawis_4k.png`, `h2_zawis_4k.png`, `h3_zawis_4k.png` | Nano Banana 2.1, 4K, klatki zawisu (H1 powtórzone 2× z powodu złego układu) | 18 | — |
| 10 | `lot/a1.mp4`, `lot/a2.mp4`, `lot/a3.mp4` | Kling 3.0 4K, 5 s, start = scena, koniec = zawis (A3 powtórzone: zbyt gwałtowny tor) | 120 | — |
| 11 | `lot/b1.mp4`, `lot/b2.mp4`, `lot/b3.mp4` | Seedance 2.0 std 1080p, 8 s, start = koniec = zawis, ref. tył, boki, 3/4, etykieta (B2 powtórzone: płyn zmieniał kolor) | 384 | — |
| 12 | (nieużyte) próba B2 w Kling 3.0 4K, 8 s | porównanie modeli | ok. 45 | — |

## 1. Hero, próba kompozycji (16:9, 1K, 4 warianty)

> Photorealistic wide-angle architectural photograph of the interior of a dark, luxurious men's barbershop, in the same style and materials as the reference photos: raw grey concrete plaster walls, tall mirrors in black perforated expanded-metal frames edged with thin white LED strips, warm light-oak shelves on black steel frames with grooming products, a back wall of rusted copper-patina metal panels with white vintage race-car body panels mounted on it decorated with blue and red racing stripes (no text, no logos), a light-oak reception desk, light oak floor. The ceiling is dark and holds a large honeycomb grid of hexagonal LED light tubes glowing soft white. Camera at seated eye level, 24mm lens, symmetrical one-point perspective looking deep into the salon. Foreground: one black leather barber chair seen exactly from behind, centered horizontally, the camera about one metre behind it; its wide tall padded backrest fills the lower third of the frame and spans about one third of the frame width, the top edge of the backrest at about 62 percent of the frame height. The band of the image just above the backrest is calm and slightly darker, without clutter. Moody, warm, low-key cinematic lighting, deep shadows, subtle haze, rich blacks, high detail, sharp focus, no people, no text, no lettering, no watermark.

Wybrany wariant: `27c6512a` (ciepłe światło, najszersze oparcie fotela, symetria).

## 2. Hero A, wersja finalna (4K, edycja wariantu 27c6512a)

> Recreate this exact photograph at maximum detail and sharpness, keeping the identical composition, camera position, perspective, framing, lighting and every object in the same place: the black leather barber chair seen from behind in the centered foreground, the honeycomb hexagonal LED ceiling, the mirrors with LED edges, the oak shelves, the concrete walls and the back wall. Only changes: the white race-car body panels on the back wall must have only clean blue and red racing stripes with absolutely no letters, words or logo on them; product bottles have plain unreadable labels. Photorealistic architectural interior photography, warm low-key cinematic light, rich blacks, fine leather and concrete texture, no people, no text, no watermark.

## 3. Hero B: czyste tło bez fotela (4K, edycja kadru A)

> Edit this exact photograph: completely remove the black leather barber chair in the centered foreground (its headrest, backrest and both armrests at the bottom edge). Fill the area where it stood with the continuation of what is behind it: the light-oak wooden floor of the central aisle receding into the room and the lower part of the oak reception desk, with matching perspective, plank direction, warm lighting and soft shadows. Keep everything else absolutely identical and in the same pixel positions: framing, camera, perspective, ceiling with hexagonal LED lights, mirrors, shelves, the other barber chairs at the sides, walls, colours and exposure. Photorealistic, no people, no text, no watermark.

Uwaga: model lekko oddalił kadr (B nie pokrywa się z A piksel w piksel). Nie przeszkadza to, bo fotel jest ucięty dolną krawędzią kadru i nie widać jego styku z podłogą.

## Pliki pochodne (bez kosztu)

- `hero_wide_fotel.png`: fotel wycięty z kadru A (OpenCV GrabCut z ręcznymi wskazówkami), `scripts/hero_layers.py`.

## 4. Scena perfum, próba (1K, 2 warianty)

Referencje: `source/perfumy/ujecia/` (przód i 3/4 Nº1, Nº2, Nº3).

> Luxury perfume advertisement photograph. Three perfume bottles standing side by side like monuments, each on its own tall rectangular pedestal of polished black marble with fine white veining and a thin brushed brass edge around the top. The bottles must be exactly the bottles from the reference images, identical in shape, cap, red cord and label text: left the amber cognac-coloured bottle labeled CASANOVA No1 BARBER, centre the smoky near-black purple bottle labeled CASANOVA No2 NOIR, right the pale olive bottle labeled CASANOVA No3 WARTA. Each bottle stands upright, front label facing the camera. Minimalist dark studio: deep charcoal matte backdrop fading to black, soft overhead spotlight above each bottle creating a gentle pool of light on the pedestal top and a glow through the liquid, subtle rim light, faint haze in the light beams, dark glossy floor with soft reflections. Symmetrical frontal composition, eye level slightly below the bottles, generous empty dark space above. Photorealistic, high-end commercial product photography, rich blacks, no people, no extra text, no watermark.

Wybrany wariant: `c923d702` (wierne etykiety, duże flakony).

## 5. Scena perfum, wersja finalna (4K)

> Recreate the first reference image exactly, at maximum detail and sharpness: identical composition, camera, framing, lighting, the three perfume bottles on black marble cube pedestals with brushed brass top edges, dark studio backdrop with overhead spotlights. The three bottles must match the other reference images exactly (glass shape, thick glass base, chrome collar, matte black square cap, red cord knot, cream label). Labels must read cleanly and sharply: left CASANOVA / No1 / BARBER / EAU DE PARFUM · 100 ML, centre CASANOVA / No2 / NOIR / EAU DE PARFUM · 100 ML, right CASANOVA / No3 / WARTA / EAU DE PARFUM · 100 ML. Liquid colours: amber cognac, smoky near-black with violet glints, pale olive. Photorealistic luxury perfume commercial photography, rich blacks, fine marble veining, crisp glass reflections, no people, no extra text, no watermark.

## 6. Nº1, pierwsza i ostatnia klatka filmu (2K)

> Same luxury perfume studio scene as the first reference image, but the camera has moved in close to the left bottle CASANOVA No1 BARBER standing on its black marble pedestal with brushed brass top edge. The bottle is centered horizontally, upright, front label facing the camera, occupying about 60 percent of the frame height; the top of the pedestal and its brass edge are visible at the bottom of the frame; the other bottles are out of frame. The bottle must be identical to the second reference image (amber cognac liquid, thick clear glass base, chrome collar, matte black square cap, red cord tied in a knot) and the label identical to the third reference image: CASANOVA, No1, BARBER, EAU DE PARFUM · 100 ML, crisp and legible. Same lighting: soft overhead spotlight, warm glow through the liquid, subtle rim light, dark charcoal backdrop fading to black, generous dark negative space on both sides. Photorealistic luxury perfume commercial, no people, no extra text, no watermark.

## 7. Nº1, film próbny (Seedance 2.0 fast, 480p, 6 s)

Wejścia: klatka startowa i końcowa `n1_klatka_2k.png`; referencje: tył, lewy bok, prawy bok, 3/4, etykieta Nº1 (`source/perfumy/ujecia/`).

> Luxury perfume commercial, product turntable. The CASANOVA No1 BARBER perfume bottle stands on the black marble pedestal with brass edge and slowly rotates a full 360 degrees around its vertical axis at a perfectly constant speed, ending exactly where it started with the front label facing the camera. During the turn we see the right side, the back through the amber liquid, the left side, and the front again; the bottle shape, thick glass base, chrome collar, matte black square cap, red cord knot and the label text CASANOVA No1 BARBER EAU DE PARFUM 100 ML stay identical to the reference images. The camera is locked off with a very slow, subtle push-in; a soft highlight glides across the glass as it turns, warm light glowing through the liquid. Pedestal and dark backdrop stay still. Smooth, elegant, cinematic, no cuts, no people, no added text.

Ocena: pełny obrót 360°, kształt i etykieta wierne; kadr szerszy niż klatka startowa; w części klatek płyn blednie (tryb fast, 480p).

## 8. Nº1, film finalny (Seedance 2.0 std, 720p, 8 s)

Wejścia jak w generacji 7. Prompt jak w generacji 7, z dodanym zdaniem: „The liquid stays a rich, deep amber cognac colour in every frame.”
Na stronie: klatki WebP odtwarzane przewijaniem (`scripts/perfume_media.py`).

## 9–12. Lot perfum (scroll-craft, worldflight)

Przebieg: scena (3 flakony) → a1 uniesienie Nº1 → b1 obrót 360° → r1 powrót (odwrócone a1) → a2 → b2 → r2 → a3 → b3 → r3 → scena z formularzem.
Spoiny: wspólne klatki start/koniec (scena_4k, h1–h3) + przenikanie silnika. Zmierzona średnia różnica klatek na spoinach: 0,6–6,7 / 255.

Klatki zawisu (Nano Banana 2.1, 4K, ref. scena_4k + przód, 3/4 i etykieta danego flakonu):

> Same dark luxury perfume studio as the first reference image. The CASANOVA NoN NAME bottle has risen off its black marble pedestal and now levitates in mid-air close to the camera, centered in the frame and large (about 68 percent of the frame height), seen at a three-quarter angle (turned about 25 degrees so the front label and the right side of the glass are both visible) and gently tilted about 8 degrees, as if floating weightlessly in dark space. Far behind it, low in the frame and softly out of focus, the black marble pedestals with brass edges and the two other bottles. [opis flakonu i etykiety] Photorealistic luxury perfume commercial, no people, no extra text, no watermark.

Dla Nº1 wersja z wyraźnym układem (lewy postument pusty, Nº2 na środku, Nº3 po prawej).

Odcinki a (Kling 3.0 4K, start = scena_4k, koniec = zawis):

> Luxury perfume commercial, one continuous shot. Three perfume bottles stand on black marble pedestals with brass edges in a dark studio. The [left/centre/right] bottle, CASANOVA NoN NAME, slowly lifts off its pedestal, rises and glides forward toward the camera, turning to a three-quarter angle and tilting slightly, until it levitates large and close in front of the camera exactly as in the final frame. The other two bottles stay on their pedestals and fall softly out of focus. The camera pushes in gently. Weightless, smooth, elegant motion with a soft ease-out; the bottle shape, cap, red cord and label stay identical throughout. No cuts, no people, no added text.

(A3, wersja 2: „gently lifts a little above its pedestal and then glides slowly and steadily forward toward the camera along a smooth, straight, low path, never rising high and never leaving the frame … no bounce, no sudden moves”.)

Odcinki b (Seedance 2.0 std 1080p, 8 s, start = koniec = zawis):

> Luxury perfume commercial. The CASANOVA NoN NAME bottle levitates weightlessly in dark space in front of the camera and slowly rotates a full 360 degrees around its own vertical axis at a perfectly constant speed, keeping its slight tilt and its position, with a very gentle floating bob; it ends exactly in the starting pose. [kolor płynu stały w każdej klatce, tylko wąskie odblaski] The bottle shape, thick clear glass base, chrome collar, matte black square cap, red cord knot and the label text stay identical to the reference images. The out-of-focus pedestals behind stay still, camera locked. Smooth, cinematic, no cuts, no people, no added text.

Odrzucone (poza repozytorium): H1 v1 i v2a (zły układ scenerii), A3 v1 (flakon wylatywał z kadru), B2 v1 (płyn zmieniał kolor na lawendowy).
