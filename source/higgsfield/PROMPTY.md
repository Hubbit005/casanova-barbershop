# Generacje Higgsfield: prompty i koszty

Limit sesji etapu 1: 100 kredytów. Każda generacja zatwierdzona przez użytkownika przed uruchomieniem.
Referencje: `source/salon/salon_nova_park_1.jpg`, `source/salon/salon_nova_park_2.jpg`.

| # | Plik(i) | Model, rozdzielczość | Koszt | Suma |
|---|---|---|---|---|
| 1 | `hero_proba_27c6512a.png`, `hero_proba_2fcaf33b.png`, `hero_proba_87e79de4.png`, `hero_proba_8f192d3f.png` | Nano Banana 2.1, 1K 16:9, 4 warianty, ref. 2 zdjęcia salonu | 6 | 6 |
| 2 | `hero_A_4k.png` (5504×3072) | Nano Banana 2.1, 4K 16:9, edycja wariantu 27c6512a | 3 | 9 |
| 3 | `hero_B_4k.png` (5504×3072) | Nano Banana 2.1, 4K 16:9, edycja kadru A (usunięcie fotela) | 3 | 12 |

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
