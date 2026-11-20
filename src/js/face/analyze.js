// Analiza kształtu twarzy LOKALNIE w przeglądarce: MediaPipe Face Landmarker (@mediapipe/tasks-vision).
// Biblioteka, pliki WASM i model (public/mediapipe/) ładują się dopiero po zgodzie użytkownika.
// Zdjęcie nigdzie nie wychodzi: obraz trafia tylko do WASM w tej karcie, nic nie zapisujemy.

let landmarkerPromise = null;

/** Leniwe ładowanie modelu (jeden raz na wizytę na stronie). */
export function loadLandmarker() {
  if (landmarkerPromise) return landmarkerPromise;
  const base = import.meta.env.BASE_URL; // „/casanova-barbershop/”
  landmarkerPromise = (async () => {
    const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision');
    // pliki WASM z public/mediapipe/wasm/ (kopia z node_modules), bez łączenia z CDN
    const fileset = await FilesetResolver.forVisionTasks(`${base}mediapipe/wasm`);
    return FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: `${base}mediapipe/face_landmarker.task`, delegate: 'CPU' },
      runningMode: 'IMAGE',
      numFaces: 1,
    });
  })();
  landmarkerPromise.catch(() => { landmarkerPromise = null; });
  return landmarkerPromise;
}

// Punkty siatki MediaPipe (468/478 punktów) użyte w heurystyce:
//  10 – środek górnej części czoła, 152 – czubek brody      → długość twarzy
//  54 / 284 – boki czoła                                    → szerokość czoła
//  234 / 454 – najszerszy punkt na kościach policzkowych     → szerokość policzków
//  172 / 397 – kąty żuchwy                                  → szerokość żuchwy
//  1 – czubek nosa (kontrola, czy twarz patrzy na wprost)
const P = { top: 10, chin: 152, foreL: 54, foreR: 284, cheekL: 234, cheekR: 454, jawL: 172, jawR: 397, nose: 1 };

/**
 * Heurystyka kształtu (orientacyjna, celowo prosta):
 *  - L = długość twarzy × 1,08 (punkt 10 leży poniżej linii włosów, więc lekko ją wydłużamy),
 *  - proporcje liczone względem szerokości policzków: ratio = L / policzki, jaw = żuchwa / policzki,
 *    fore = czoło / policzki.
 *  1. Diament: policzki wyraźnie najszersze, czoło i żuchwa węższe (fore < 0,86 i jaw < 0,8).
 *  2. Serce: czoło wyraźnie szersze niż żuchwa (fore − jaw > 0,08) i wąska żuchwa (jaw < 0,82).
 *  3. Twarz długa (ratio ≥ 1,5): prostokątna przy szerokiej żuchwie (jaw ≥ 0,88), inaczej owalna.
 *  4. Twarz krótka (ratio < 1,32): kwadratowa przy szerokiej żuchwie (jaw ≥ 0,88), inaczej okrągła.
 *  5. Pośrodku: kwadratowa przy bardzo szerokiej żuchwie (jaw ≥ 0,9), inaczej owalna.
 */
export function classify(points, w, h) {
  const pt = (i) => ({ x: points[i].x * w, y: points[i].y * h });
  const dist = (a, b) => Math.hypot(pt(a).x - pt(b).x, pt(a).y - pt(b).y);
  const length = dist(P.top, P.chin) * 1.08;
  const fore = dist(P.foreL, P.foreR);
  const cheek = dist(P.cheekL, P.cheekR);
  const jaw = dist(P.jawL, P.jawR);
  const ratio = length / cheek;
  const jawR = jaw / cheek;
  const foreR = fore / cheek;

  // czy twarz jest skręcona: nos powinien leżeć mniej więcej w połowie między policzkami
  const nx = pt(P.nose).x;
  const left = nx - pt(P.cheekL).x;
  const right = pt(P.cheekR).x - nx;
  const turned = Math.abs(left - right) / cheek > 0.18;

  let shape;
  if (foreR < 0.86 && jawR < 0.8) shape = 'diament';
  else if (foreR - jawR > 0.08 && jawR < 0.82) shape = 'serce';
  else if (ratio >= 1.5) shape = jawR >= 0.88 ? 'prostokatna' : 'owalna';
  else if (ratio < 1.32) shape = jawR >= 0.88 ? 'kwadratowa' : 'okragla';
  else shape = jawR >= 0.9 ? 'kwadratowa' : 'owalna';

  return { shape, turned, metrics: { ratio, jaw: jawR, fore: foreR } };
}

/**
 * Analizuje obraz (HTMLImageElement / HTMLCanvasElement / HTMLVideoElement).
 * @returns {Promise<{ shape: string, turned: boolean } | { error: 'no-face' }>}
 */
export async function analyze(source) {
  const landmarker = await loadLandmarker();
  const w = source.naturalWidth || source.videoWidth || source.width;
  const h = source.naturalHeight || source.videoHeight || source.height;
  const res = landmarker.detect(source);
  const face = res.faceLandmarks?.[0];
  if (!face || face.length < 455) return { error: 'no-face' };
  return classify(face, w, h);
}
