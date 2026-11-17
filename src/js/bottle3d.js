// Model 3D flakonu (Three.js). Ładowany dynamicznie dopiero po kliknięciu flakonu.
// Punkt wyjścia: docs/referencje/flakon_3d_test.html
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Color, Shape, ExtrudeGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, TorusGeometry,
  SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector3, PlaneGeometry, TextureLoader, SRGBColorSpace,
  SpotLight, DirectionalLight, AmbientLight, PMREMGenerator, ACESFilmicToneMapping, CanvasTexture,
  Raycaster, Vector2, Spherical, MathUtils,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { fitDistance, FOV } from './fit.js';

// wymiary flakonu (jednostki sceny), proporcje z ujęć FRONT / LEFT SIDE karty katalogowej
// (zmierzone na wycinku: korpus 473×650 px, zakrętka 315×165 px, kołnierz Ø ~195 px)
const BW = 1.1, BH = 1.5, BD = 0.62;   // korpus szklany
const BASE = 0.33;                      // bardzo grube szklane dno
const WALL = 0.09;                      // grubość ścianek
const CAP = { w: 0.73, h: 0.37, d: 0.44 };
const COLLAR = { r: 0.22, h: 0.17 };

function chamferRect(w, h, c) {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2 + c); s.lineTo(-w / 2 + c, -h / 2); s.lineTo(w / 2 - c, -h / 2); s.lineTo(w / 2, -h / 2 + c);
  s.lineTo(w / 2, h / 2 - c); s.lineTo(w / 2 - c, h / 2); s.lineTo(-w / 2 + c, h / 2); s.lineTo(-w / 2, h / 2 - c);
  s.closePath();
  return s;
}
// prostopadłościan o fazowanych pionowych krawędziach (profil w rzucie z góry, wyciągnięty w pionie)
function block(w, h, d, chamfer, bevel) {
  const g = new ExtrudeGeometry(chamferRect(w - bevel * 2, d - bevel * 2, chamfer), {
    depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 1,
  });
  g.translate(0, 0, -(h - bevel * 2) / 2);
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

// tło sceny 3D: ciepła poświata przechodząca w kolor tła okna (#070605). Tło musi być nieprzezroczyste,
// bo przy przezroczystym płótnie Three.js wypełnia bufor transmisji bielą i szkło wychodzi mleczne.
function backdropTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#070605'; x.fillRect(0, 0, 512, 512);
  const g = x.createRadialGradient(256, 270, 0, 256, 256, 256);
  g.addColorStop(0, 'rgba(74,52,34,1)'); g.addColorStop(0.55, 'rgba(30,22,16,1)'); g.addColorStop(1, 'rgba(7,6,5,1)');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// prosta mapa otoczenia: kilka paneli świetlnych na czerni (studio), daje wąskie refleksy na szkle
function studioEnvironment() {
  const env = new Scene();
  env.background = new Color(0x050505);
  const panel = (w, h, pos, rot, intensity, color = 0xffffff) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: 2 }));
    m.position.set(...pos); m.rotation.set(...rot);
    env.add(m);
  };
  // panele boczne lekko z tyłu: dają kontrę na krawędziach, ale nie zalewają przedniej ścianki
  panel(1, 7, [-5, 0, -2.2], [0, Math.PI / 2.6, 0], 3.2);
  panel(1, 7, [5, 0, -2.2], [0, -Math.PI / 2.6, 0], 2.6, 0xffe6bf);
  panel(4, 4, [0, 6, 0], [Math.PI / 2, 0, 0], 5, 0xfff0d0);
  panel(3, 1.2, [0, 0.5, -6], [0, 0, 0], 2);
  panel(5, 5, [0, -5, 0], [-Math.PI / 2, 0, 0], 0.9, 0xffe2c0); // ciepłe odbicie „blatu” na dnie
  // wąski pionowy pasek z przodu z boku: pojedynczy refleks na szkle zamiast mlecznej tafli
  panel(0.35, 5, [-3.2, 0.5, 5], [0, Math.PI + 0.55, 0], 1.6);
  return env;
}

// miękki cień pod flakonem
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.5, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function createViewer(canvas, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = backdropTexture();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studioEnvironment(), 0.02).texture;
  pmrem.dispose();

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  let homeDist = 6.2;
  camera.position.set(0, 0, homeDist);

  // oświetlenie: reflektor z góry jak na scenie + kontry
  const key = new SpotLight(0xffe2c0, 55, 20, 0.36, 0.55, 1.4);
  key.position.set(0.3, 6, 2.4); key.target.position.set(0, 0, 0);
  scene.add(key, key.target);
  const rimL = new DirectionalLight(0xffffff, 1.4); rimL.position.set(-4, 1.5, -2); scene.add(rimL);
  const rimR = new DirectionalLight(0xffe6c8, 1.1); rimR.position.set(4, 0.5, -1.5); scene.add(rimR);
  const fill = new DirectionalLight(0xffffff, 0.5); fill.position.set(0, 0.5, 5); scene.add(fill);
  scene.add(new AmbientLight(0xffffff, 0.08));

  // ----- geometria (wspólna dla wariantów) -----
  const bottle = new Group();
  const glassMat = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.5, ior: 1.5,
    specularIntensity: 0.9, clearcoat: 0.5, clearcoatRoughness: 0.03, envMapIntensity: 1.5,
    attenuationColor: new Color('#e6eef0'), attenuationDistance: 2.5,
  });
  const glass = new Mesh(block(BW, BH, BD, 0.1, 0.05), glassMat);
  bottle.add(glass);

  const liquidH = BH - BASE - 0.1;
  const liquidMat = new MeshPhysicalMaterial({ roughness: 0.18, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.25 });
  const liquid = new Mesh(block(BW - 2 * WALL - 0.02, liquidH, BD - 2 * WALL - 0.02, 0.08, 0.04), liquidMat);
  liquid.position.y = -BH / 2 + BASE + liquidH / 2;
  bottle.add(liquid);

  const silver = new MeshPhysicalMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.18, clearcoat: 0.4, envMapIntensity: 1.4 });
  const collar = new Mesh(new CylinderGeometry(COLLAR.r, COLLAR.r + 0.01, COLLAR.h, 48), silver);
  collar.position.y = BH / 2 + COLLAR.h / 2;
  const flange = new Mesh(new CylinderGeometry(COLLAR.r + 0.035, COLLAR.r + 0.035, 0.035, 48), silver);
  flange.position.y = BH / 2 + 0.018;
  bottle.add(collar, flange);

  // matowa czarna prostokątna zakrętka
  const capMat = new MeshStandardMaterial({ color: 0x141414, roughness: 0.62, metalness: 0.05, envMapIntensity: 0.6 });
  const cap = new Mesh(new RoundedBoxGeometry(CAP.w, CAP.h, CAP.d, 4, 0.022), capMat);
  cap.position.y = BH / 2 + COLLAR.h + CAP.h / 2 - 0.005;
  bottle.add(cap);

  // czerwony sznurek na szyjce z węzłem i dwoma końcami
  const cordMat = new MeshStandardMaterial({ color: 0x9e1512, roughness: 0.75, metalness: 0 });
  const cordY = BH / 2 + 0.045;
  for (const dy of [0, 0.034]) {
    const ring = new Mesh(new TorusGeometry(COLLAR.r + 0.026, 0.017, 12, 64), cordMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = cordY + dy;
    bottle.add(ring);
  }
  const knot = new Mesh(new SphereGeometry(0.042, 20, 14), cordMat);
  knot.position.set(0.07, cordY + 0.02, COLLAR.r + 0.04); knot.scale.set(1.15, 0.9, 0.8);
  bottle.add(knot);
  const tails = [
    [[0.07, cordY + 0.01, COLLAR.r + 0.05], [0.1, cordY - 0.07, COLLAR.r + 0.08], [0.12, cordY - 0.17, BD / 2 + 0.03], [0.13, cordY - 0.26, BD / 2 + 0.03]],
    [[0.08, cordY + 0.01, COLLAR.r + 0.05], [0.15, cordY - 0.05, COLLAR.r + 0.09], [0.24, cordY - 0.14, BD / 2 + 0.035], [0.3, cordY - 0.21, BD / 2 + 0.035]],
  ];
  for (const pts of tails) {
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)));
    bottle.add(new Mesh(new TubeGeometry(curve, 24, 0.015, 8, false), cordMat));
    const end = new Mesh(new CylinderGeometry(0.019, 0.017, 0.035, 12), cordMat);
    end.position.copy(curve.getPoint(1)); end.lookAt(curve.getPoint(1).add(curve.getTangent(1)));
    end.rotateX(Math.PI / 2);
    bottle.add(end);
  }

  // kremowa etykieta: przód z teksturą (panel LABEL karty), tył ciemny (widoczny przez szkło)
  const LW = 0.75, LH = LW * (644 / 661);
  const labelMat = new MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.5 });
  const label = new Mesh(new PlaneGeometry(LW, LH), labelMat);
  label.position.set(0, 0.16, BD / 2 + 0.004);
  const labelBack = new Mesh(new PlaneGeometry(LW, LH), new MeshStandardMaterial({ color: 0x2b2520, roughness: 0.9 }));
  labelBack.position.set(0, 0.16, BD / 2 + 0.002); labelBack.rotation.y = Math.PI;
  bottle.add(label, labelBack);

  const shadow = new Mesh(new PlaneGeometry(2.2, 1.3), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -BH / 2 - 0.002;
  bottle.add(shadow);

  // środek modelu w (0,0,0): flakon razem z zakrętką
  const totalH = BH + COLLAR.h + CAP.h; // = MODEL_H w fit.js
  bottle.position.y = -(totalH / 2 - BH / 2) + 0.02;
  scene.add(bottle);

  // ----- sterowanie: obrót myszą lub palcem w każdym kierunku, bez przesuwania -----
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.85;
  controls.minDistance = 3.8;
  controls.maxDistance = 9;
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 1.1;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // klawiatura: strzałki obracają, +/- przybliżają
  const sph = new Spherical();
  canvas.addEventListener('keydown', (e) => {
    const step = MathUtils.degToRad(e.shiftKey ? 30 : 12);
    const off = camera.position.clone().sub(controls.target);
    sph.setFromVector3(off);
    let used = true;
    if (e.key === 'ArrowLeft') sph.theta -= step;
    else if (e.key === 'ArrowRight') sph.theta += step;
    else if (e.key === 'ArrowUp') sph.phi = Math.max(0.01, sph.phi - step);
    else if (e.key === 'ArrowDown') sph.phi = Math.min(Math.PI - 0.01, sph.phi + step);
    else if (e.key === '+' || e.key === '=') sph.radius = Math.max(controls.minDistance, sph.radius - 0.5);
    else if (e.key === '-') sph.radius = Math.min(controls.maxDistance, sph.radius + 0.5);
    else used = false;
    if (!used) return;
    e.preventDefault();
    controls.autoRotate = false;
    camera.position.copy(controls.target).add(off.setFromSpherical(sph));
    controls.update();
  });

  // trafienie w model (klik w puste tło zamyka okno)
  const ray = new Raycaster();
  const ndc = new Vector2();
  const hits = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects([glass, cap, collar], false).length > 0;
  };

  // ----- warianty -----
  const loader = new TextureLoader();
  const textures = new Map();
  const setPerfume = (p) => {
    liquidMat.color.set(p.liquid);
    liquidMat.emissive.set(p.liquid).multiplyScalar(0.18);
    liquidMat.sheen = 0.25; liquidMat.sheenColor.set(p.liquidAttenuation);
    let tex = textures.get(p.label);
    if (!tex) {
      tex = loader.load(p.label, () => render());
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures.set(p.label, tex);
    }
    labelMat.map = tex; labelMat.needsUpdate = true;
  };

  const resetView = () => {
    camera.position.set(0, 0, homeDist);
    controls.target.set(0, 0, 0);
    controls.autoRotate = !reduced;
    controls.update();
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // odległość kamery tak, żeby flakon zajmował ten sam kadr co obrazek w animacji wysunięcia
    const d = fitDistance(w / h);
    if (Math.abs(d - homeDist) > 1e-3) {
      const off = camera.position.clone().sub(controls.target).setLength(d * camera.position.distanceTo(controls.target) / homeDist);
      camera.position.copy(controls.target).add(off);
      homeDist = d;
      controls.minDistance = d * 0.6;
      controls.maxDistance = d * 1.5;
    }
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  let raf = 0, running = false;
  const render = () => renderer.render(scene, camera);
  const loop = () => {
    if (!running) return;
    controls.update();
    render();
    raf = requestAnimationFrame(loop);
  };
  return {
    setPerfume,
    resetView,
    hits,
    start() { if (!running) { running = true; resize(); loop(); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    renderOnce() { resize(); controls.update(); render(); },
  };
}
