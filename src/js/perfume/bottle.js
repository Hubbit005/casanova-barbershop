// Model flakonu Casanova (Three.js): prostokątny blok grubego szkła z bardzo grubym dnem,
// płyn w kolorze wariantu, srebrny kołnierz, matowa czarna zakrętka, czerwony sznurek z węzłem,
// kremowa etykieta z teksturą z karty katalogowej.
// Proporcje zmierzone na ujęciach FRONT / LEFT SIDE kart katalogowych (source/perfumy/).
import {
  Group, Mesh, Object3D, Color, Shape, ExtrudeGeometry, MeshPhysicalMaterial, MeshStandardMaterial,
  MeshBasicMaterial, CylinderGeometry, TorusGeometry, SphereGeometry, TubeGeometry, CatmullRomCurve3,
  Vector3, PlaneGeometry, TextureLoader, SRGBColorSpace, CanvasTexture,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const BW = 1.1, BH = 1.5, BD = 0.62;  // korpus szklany
const BASE = 0.33;                            // bardzo grube szklane dno
const WALL = 0.09;                            // grubość ścianek
const CAP = { w: 0.73, h: 0.37, d: 0.44 };
const COLLAR = { r: 0.22, h: 0.17 };
export const TOTAL_H = BH + COLLAR.h + CAP.h; // wysokość z zakrętką

function chamferRect(w, h, c) {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2 + c); s.lineTo(-w / 2 + c, -h / 2); s.lineTo(w / 2 - c, -h / 2); s.lineTo(w / 2, -h / 2 + c);
  s.lineTo(w / 2, h / 2 - c); s.lineTo(w / 2 - c, h / 2); s.lineTo(-w / 2 + c, h / 2); s.lineTo(-w / 2, h / 2 - c);
  s.closePath();
  return s;
}
// prostopadłościan o fazowanych pionowych krawędziach (rzut z góry wyciągnięty w pionie)
function block(w, h, d, chamfer, bevel) {
  const g = new ExtrudeGeometry(chamferRect(w - bevel * 2, d - bevel * 2, chamfer), {
    depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 1,
  });
  g.translate(0, 0, -(h - bevel * 2) / 2);
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.45, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// Wspólna geometria dla wszystkich flakonów (tworzona raz)
let shared = null;
function geometry() {
  if (shared) return shared;
  const liquidH = BH - BASE - 0.1;
  const cordY = BH / 2 + 0.045;
  const tails = [
    [[0.07, cordY + 0.01, COLLAR.r + 0.05], [0.1, cordY - 0.07, COLLAR.r + 0.08], [0.12, cordY - 0.17, BD / 2 + 0.03], [0.13, cordY - 0.26, BD / 2 + 0.03]],
    [[0.08, cordY + 0.01, COLLAR.r + 0.05], [0.15, cordY - 0.05, COLLAR.r + 0.09], [0.24, cordY - 0.14, BD / 2 + 0.035], [0.3, cordY - 0.21, BD / 2 + 0.035]],
  ].map((pts) => new CatmullRomCurve3(pts.map((p) => new Vector3(...p))));
  shared = {
    glass: block(BW, BH, BD, 0.1, 0.05),
    liquid: block(BW - 2 * WALL - 0.02, liquidH, BD - 2 * WALL - 0.02, 0.08, 0.04),
    liquidH,
    collar: new CylinderGeometry(COLLAR.r, COLLAR.r + 0.01, COLLAR.h, 48),
    flange: new CylinderGeometry(COLLAR.r + 0.035, COLLAR.r + 0.035, 0.035, 48),
    cap: new RoundedBoxGeometry(CAP.w, CAP.h, CAP.d, 4, 0.022),
    ring: new TorusGeometry(COLLAR.r + 0.026, 0.017, 12, 64),
    knot: new SphereGeometry(0.042, 20, 14),
    tails: tails.map((c) => ({ tube: new TubeGeometry(c, 24, 0.015, 8, false), end: c.getPoint(1), dir: c.getTangent(1) })),
    tailEnd: new CylinderGeometry(0.019, 0.017, 0.035, 12),
    label: new PlaneGeometry(0.75, 0.75 * (644 / 661)),
    shadow: new PlaneGeometry(2.0, 1.25),
    shadowTex: shadowTexture(),
    cordY,
  };
  return shared;
}

const loader = new TextureLoader();

// lite: telefon (szkło bez transmisji: przezroczystość + odbicia, dużo tańsze w renderowaniu)
export function createBottle(perfume, { lite = false, anisotropy = 4 } = {}) {
  const g = geometry();
  const root = new Group();      // pozycja na postumencie
  const body = new Group();      // unoszenie, lewitacja, obrót
  root.add(body);

  const glassMat = lite
    ? new MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.32,
      clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6, depthWrite: false,
    })
    : new MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.55, ior: 1.5,
      specularIntensity: 1, clearcoat: 0.4, clearcoatRoughness: 0.03, envMapIntensity: 1.3,
      attenuationColor: new Color('#e6eef0'), attenuationDistance: 2.5,
    });
  const glass = new Mesh(g.glass, glassMat);
  glass.renderOrder = 2;

  const liquidMat = new MeshPhysicalMaterial({
    color: perfume.liquid, roughness: 0.2, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.12,
    envMapIntensity: 0.25, emissive: new Color(perfume.glow).multiplyScalar(0.035),
  });
  const liquid = new Mesh(g.liquid, liquidMat);
  liquid.position.y = -BH / 2 + BASE + g.liquidH / 2;

  const silver = new MeshPhysicalMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.16, clearcoat: 0.4, envMapIntensity: 1.5 });
  const collar = new Mesh(g.collar, silver);
  collar.position.y = BH / 2 + COLLAR.h / 2;
  const flange = new Mesh(g.flange, silver);
  flange.position.y = BH / 2 + 0.018;

  const capMat = new MeshStandardMaterial({ color: 0x141414, roughness: 0.6, metalness: 0.05, envMapIntensity: 0.7 });
  const cap = new Mesh(g.cap, capMat);
  cap.position.y = BH / 2 + COLLAR.h + CAP.h / 2 - 0.005;

  const cordMat = new MeshStandardMaterial({ color: 0xa01714, roughness: 0.72, metalness: 0, emissive: new Color(0x2a0302) });
  const cord = new Group();
  for (const dy of [0, 0.034]) {
    const ring = new Mesh(g.ring, cordMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = g.cordY + dy;
    cord.add(ring);
  }
  const knot = new Mesh(g.knot, cordMat);
  knot.position.set(0.07, g.cordY + 0.02, COLLAR.r + 0.04); knot.scale.set(1.15, 0.9, 0.8);
  cord.add(knot);
  for (const t of g.tails) {
    cord.add(new Mesh(t.tube, cordMat));
    const end = new Mesh(g.tailEnd, cordMat);
    end.position.copy(t.end); end.lookAt(t.end.clone().add(t.dir)); end.rotateX(Math.PI / 2);
    cord.add(end);
  }

  const tex = loader.load(perfume.label);
  tex.colorSpace = SRGBColorSpace; tex.anisotropy = anisotropy;
  const labelMat = new MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, envMapIntensity: 0.4 });
  const label = new Mesh(g.label, labelMat);
  label.position.set(0, 0.16, BD / 2 + 0.004);
  const labelBack = new Mesh(g.label, new MeshStandardMaterial({ color: 0x2b2520, roughness: 0.9 }));
  labelBack.position.set(0, 0.16, BD / 2 + 0.002); labelBack.rotation.y = Math.PI;

  body.add(liquid, glass, collar, flange, cap, cord, label, labelBack);
  // środek obrotu w środku wysokości flakonu z zakrętką; spód flakonu na y = 0 (blat postumentu)
  body.children.forEach((c) => { c.position.y += BH / 2; });

  // cień na blacie: zostaje na postumencie, blednie, gdy flakon się unosi
  const shadowMat = new MeshBasicMaterial({ map: g.shadowTex, transparent: true, depthWrite: false, opacity: 0.9 });
  const shadow = new Mesh(g.shadow, shadowMat);
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.003;
  root.add(shadow);

  // punkty zaczepienia opisów detali (w układzie flakonu)
  const anchor = (x, y, z) => { const o = new Object3D(); o.position.set(x, y, z); body.add(o); return o; };
  const anchors = {
    base: anchor(BW / 2 - 0.05, BASE * 0.5, BD / 2),
    label: anchor(-0.3, BH / 2 + 0.16 + 0.2, BD / 2 + 0.01),
    cord: anchor(0.09, BH + 0.06, COLLAR.r + 0.06),
    cap: anchor(-CAP.w / 2 + 0.05, BH + COLLAR.h + CAP.h * 0.7, CAP.d / 2),
  };

  const pickables = [glass, cap, collar, label, liquid];
  return { root, body, shadow, shadowMat, liquidMat, labelMat, glassMat, anchors, pickables };
}
