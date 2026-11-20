// Dobierz fryzurę (nowa podstrona v3, docs/projekt-v3/README.md, sekcja 6)
// - bez zgody przyciski aparatu i zdjęcia są nieaktywne,
// - aparat (getUserMedia) albo zdjęcie z urządzenia (input type=file) → analiza lokalna (MediaPipe),
// - ręczny wybór jednego z 6 kształtów działa zawsze,
// - wynik pojawia się płynnie pod narzędziem.
import '../styles/hairstyle.css';
import { initCommon } from '../js/common.js';
import { scrollTo, reducedMotion } from '../js/motion.js';
import { SHAPE_BY_ID } from '../data/face-shapes.js';

initCommon();

const tool = document.querySelector('[data-face-tool]');
const $ = (sel) => tool.querySelector(sel);
const consent = $('[data-consent]');
const btnCamera = $('[data-camera]');
const btnPick = $('[data-pick]');
const fileInput = $('[data-file]');
const preview = $('[data-preview]');
const video = $('[data-video]');
const canvas = $('[data-canvas]');
const hint = $('[data-hint]');
const live = $('[data-live]');
const msg = $('[data-msg]');
const tiles = [...tool.querySelectorAll('[data-shape]')];
const result = document.querySelector('[data-result]');

let stream = null;
let busy = false;

const say = (text, isError = false) => {
  msg.textContent = text;
  msg.classList.toggle('is-error', isError);
};
const FALLBACK = 'Możesz też wybrać kształt twarzy ręcznie poniżej.';

// ---------- zgoda ----------
const syncConsent = () => {
  const ok = consent.checked;
  btnCamera.disabled = !ok || busy;
  btnPick.disabled = !ok || busy;
  if (ok) import('../js/face/analyze.js').then((m) => m.loadLandmarker()).catch(() => {}); // wczytaj model zawczasu
  else stopCamera();
};
consent.addEventListener('change', syncConsent);

// ---------- aparat ----------
function stopCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
  video.hidden = true;
  live.hidden = true;
  preview.classList.remove('is-live');
}

btnCamera.addEventListener('click', async () => {
  if (!consent.checked) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    say(`Ta przeglądarka nie udostępnia aparatu. ${FALLBACK}`, true);
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false });
    video.srcObject = stream;
    await video.play();
    canvas.hidden = true;
    video.hidden = false;
    live.hidden = false;
    hint.hidden = false;
    preview.classList.add('is-live');
    say('Aparat działa. Ustaw twarz w obrysie i zrób zdjęcie.');
    $('[data-shot]').focus();
  } catch (e) {
    stopCamera();
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    say(denied
      ? `Brak dostępu do aparatu. Możesz zezwolić na niego w ustawieniach przeglądarki albo wybrać zdjęcie. ${FALLBACK}`
      : `Nie udało się uruchomić aparatu. ${FALLBACK}`, true);
  }
});
$('[data-stop]').addEventListener('click', () => { stopCamera(); say('Aparat zatrzymany.'); btnCamera.focus(); });

$('[data-shot]').addEventListener('click', () => {
  if (!stream) return;
  const w = video.videoWidth, h = video.videoHeight;
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  // lustrzane odbicie jak w podglądzie
  ctx.translate(w, 0); ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  stopCamera();
  canvas.hidden = false;
  run(canvas);
});

// ---------- zdjęcie z urządzenia ----------
btnPick.addEventListener('click', () => { if (consent.checked) fileInput.click(); });
fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  fileInput.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) { say(`To nie jest plik graficzny. ${FALLBACK}`, true); return; }
  stopCamera();
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    // podgląd na canvasie (zmniejszony), bez wysyłania pliku gdziekolwiek
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.hidden = false;
    run(canvas);
  };
  img.onerror = () => { URL.revokeObjectURL(url); say(`Nie udało się otworzyć zdjęcia. ${FALLBACK}`, true); };
  img.src = url;
});

// ---------- analiza ----------
async function run(source) {
  busy = true;
  syncConsent();
  hint.hidden = true;
  preview.classList.add('has-photo');
  say('Analizuję zdjęcie na tym urządzeniu…');
  try {
    const { analyze } = await import('../js/face/analyze.js');
    const res = await analyze(source);
    if (res.error) {
      say(`Nie widzę twarzy na zdjęciu. Spróbuj w lepszym świetle, patrząc prosto w obiektyw. ${FALLBACK}`, true);
    } else {
      const shape = SHAPE_BY_ID[res.shape];
      say(res.turned
        ? `Wynik: ${shape.name.toLowerCase()}. Twarz była lekko obrócona, więc wynik jest mniej pewny.`
        : `Wynik: ${shape.name.toLowerCase()}. Propozycje są poniżej.`);
      showResult(res.shape);
    }
  } catch {
    say(`Nie udało się wczytać analizy w tej przeglądarce. ${FALLBACK}`, true);
  } finally {
    busy = false;
    syncConsent();
  }
}

// ---------- ręczny wybór ----------
tiles.forEach((tile) => tile.addEventListener('click', () => showResult(tile.dataset.shape)));

// ---------- wynik ----------
const card = (item, i, kind) => `
  <li class="card">
    <p class="card__kind">Propozycja ${kind}</p>
    <span class="card__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <h4 class="card__name">${item.name}</h4>
    <p class="card__desc">${item.desc}</p>
    <p class="card__tags">${item.tags}</p>
  </li>`;

function showResult(id) {
  const shape = SHAPE_BY_ID[id];
  if (!shape) return;
  tiles.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.shape === id)));
  result.querySelector('[data-result-name]').textContent = shape.name;
  result.querySelector('[data-result-desc]').textContent = shape.desc;
  result.querySelector('[data-result-hair]').innerHTML = shape.hair.map((h, i) => card(h, i, 'fryzury')).join('');
  result.querySelector('[data-result-beard]').innerHTML = shape.beard.map((b, i) => card(b, i, 'zarostu')).join('');
  const first = result.hidden;
  result.hidden = false;
  if (first && !reducedMotion()) {
    result.classList.add('is-entering');
    requestAnimationFrame(() => requestAnimationFrame(() => result.classList.remove('is-entering')));
  } else {
    result.classList.remove('is-swap');
    void result.offsetWidth;
    if (!reducedMotion()) result.classList.add('is-swap');
  }
  // ScrollTrigger i Lenis muszą znać nową wysokość strony
  window.dispatchEvent(new Event('resize'));
  scrollTo(result, { onComplete: () => result.focus({ preventScroll: true }) });
}

window.addEventListener('pagehide', stopCamera);
syncConsent();
