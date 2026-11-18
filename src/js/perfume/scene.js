// Scena perfum (Three.js): ciemna, matowa przestrzeń jak w reklamie perfum premium.
// Trzy kamienne postumenty obok siebie, na każdym flakon, reflektor z góry, snop światła z kurzem,
// kontra z tyłu, ciepła poświata na tle. Stan sceny (kamera, flakony, światło) jest w obiekcie
// `state`, który zmieniają sekwencja przewijania i wybór flakonu; pętla renderowania tylko go czyta.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Mesh, Group, PlaneGeometry, ConeGeometry,
  MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, SpotLight, DirectionalLight, HemisphereLight,
  PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, CanvasTexture, RepeatWrapping, AdditiveBlending,
  DoubleSide, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Raycaster, Vector2, Vector3,
  MathUtils, Clock,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createBottle, TOTAL_H } from './bottle.js';

export const PLINTH_H = 2.6;
export const LIFT = 0.62;          // wysokość uniesienia flakonu nad postumentem
export const BOTTLE_MID = TOTAL_H / 2;

// ----- tekstury proceduralne -----
function stoneTexture() {
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d');
  x.fillStyle = '#7d766d'; x.fillRect(0, 0, s, s);
  const img = x.getImageData(0, 0, s, s), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 22;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
  // delikatne żyłki i pory jak w trawertynie
  x.globalAlpha = 0.09; x.strokeStyle = '#2b2722';
  for (let k = 0; k < 26; k++) {
    x.lineWidth = 0.5 + Math.random() * 1.5;
    const y = Math.random() * s;
    x.beginPath(); x.moveTo(0, y);
    for (let px = 0; px <= s; px += 16) x.lineTo(px, y + Math.sin(px / 30 + k) * 3 + (Math.random() - 0.5) * 2);
    x.stroke();
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace;
  return t;
}
function glowTexture(inner, outer = 'rgba(0,0,0,0)') {
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, s, s);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
function dotTexture() {
  const s = 32, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, s, s);
  return new CanvasTexture(c);
}

// mapa otoczenia: kilka paneli świetlnych na czerni (studio). Wąskie refleksy na szkle i metalu.
function studioEnvironment() {
  const env = new Scene();
  env.background = new Color(0x040404);
  const panel = (w, h, pos, rot, k, color = 0xffffff) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); env.add(m);
  };
  panel(1, 7, [-5, 0, -2.2], [0, Math.PI / 2.6, 0], 3.2);
  panel(1, 7, [5, 0, -2.2], [0, -Math.PI / 2.6, 0], 2.6, 0xffe6bf);
  panel(4, 4, [0, 6, 0], [Math.PI / 2, 0, 0], 4.5, 0xfff0d0);
  panel(3, 1.2, [0, 0.5, -6], [0, 0, 0], 1.6);
  panel(5, 5, [0, -5, 0], [-Math.PI / 2, 0, 0], 0.5, 0xffe2c0);
  panel(0.35, 5, [-3.2, 0.5, 5], [0, Math.PI + 0.55, 0], 1.4);
  return env;
}

// snop światła: stożek z miękkimi brzegami, najjaśniejszy przy źródle (addytywnie, bez zapisu głębi)
function beamMaterial(color) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: { uColor: { value: new Color(color) }, uOpacity: { value: 0.16 } },
    vertexShader: `
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        vY = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float along = smoothstep(0.0, 0.12, vY) * (0.3 + 0.7 * vY);
        gl_FragColor = vec4(uColor * edge * along * uOpacity, 1.0);
      }`,
  });
}

export function createPerfumeScene(canvas, perfumes, { lite = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
  const maxDpr = lite ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const BG = new Color('#070605');
  scene.background = BG;
  scene.fog = new Fog(BG, 13, 34);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studioEnvironment(), 0.02).texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 80);

  // ----- otoczenie: posadzka, tło, poświata -----
  const floor = new Mesh(new PlaneGeometry(80, 80), new MeshStandardMaterial({ color: 0x0b0908, roughness: 0.55, metalness: 0, envMapIntensity: 0.04 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -PLINTH_H;
  scene.add(floor);
  const wall = new Mesh(new PlaneGeometry(80, 30), new MeshStandardMaterial({ color: 0x14110e, roughness: 1, envMapIntensity: 0 }));
  wall.position.set(0, 6, -9);
  scene.add(wall);
  // ciepła poświata na ścianie za flakonami (jak tło studyjne w reklamie)
  const halo = new Mesh(new PlaneGeometry(26, 15), new MeshBasicMaterial({
    map: glowTexture('rgba(120,86,56,0.55)'), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
  }));
  halo.position.set(0, 0.4, -8.9);
  scene.add(halo);

  // ----- światło wspólne -----
  scene.add(new HemisphereLight(0x3a302a, 0x080605, 0.55));
  const rim = new DirectionalLight(0xfff1e0, 1.6); rim.position.set(-2, 5, -7); scene.add(rim);
  const rim2 = new DirectionalLight(0xffe2c0, 1.0); rim2.position.set(4, 2, -5); scene.add(rim2);
  const front = new DirectionalLight(0xfff4e8, 0.55); front.position.set(0, 2, 10); scene.add(front);
  // nisko z przodu: miękkie światło na frontach postumentów (gradient od góry)
  const low = new SpotLight(0xffe6c8, 30, 30, 0.75, 1, 1.2); low.position.set(0, 3.2, 9); low.target.position.set(0, -1.2, 0); scene.add(low, low.target);

  // ----- postumenty, reflektory, flakony -----
  const stone = stoneTexture();
  const plinthMat = new MeshStandardMaterial({ color: 0x6e665d, map: stone, roughness: 0.78, metalness: 0, envMapIntensity: 0.3 });
  const plinthGeo = new RoundedBoxGeometry(1, PLINTH_H, 1, 3, 0.025);
  const beamGeo = new ConeGeometry(1, 1, 48, 1, true);
  beamGeo.translate(0, -0.5, 0); // wierzchołek stożka w (0,0,0), podstawa w dół

  const dot = dotTexture();
  const items = perfumes.map((p, i) => {
    const group = new Group();
    const plinth = new Mesh(plinthGeo, plinthMat);
    plinth.position.y = -PLINTH_H / 2;
    group.add(plinth);

    const bottle = createBottle(p, { lite, anisotropy: renderer.capabilities.getMaxAnisotropy() });
    group.add(bottle.root);

    const spot = new SpotLight(p.light, 0, 14, 0.3, 0.8, 1.1);
    spot.position.set(0, 5.2, 1.1);
    spot.target.position.set(0, 0.6, 0);
    group.add(spot, spot.target);

    // snop światła od reflektora do blatu
    const beam = new Mesh(beamGeo, beamMaterial(p.light));
    const dir = new Vector3(0, -0.05, 0.05).sub(spot.position);
    beam.position.copy(spot.position);
    beam.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), dir.clone().normalize());
    beam.scale.set(0.95, dir.length(), 0.95);
    group.add(beam);

    // kurz w snopie (tylko komputer)
    let dust = null;
    if (!lite) {
      const n = 70, pos = new Float32Array(n * 3), seed = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        const t = Math.random(), r = Math.sqrt(Math.random()) * (0.12 + t * 0.85), a = Math.random() * Math.PI * 2;
        pos[k * 3] = Math.cos(a) * r; pos[k * 3 + 1] = 5 - t * 5; pos[k * 3 + 2] = 0.9 - t * 0.9 + Math.sin(a) * r * 0.6;
        seed[k] = Math.random();
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pos, 3));
      dust = new Points(g, new PointsMaterial({ map: dot, size: 0.035, transparent: true, depthWrite: false, blending: AdditiveBlending, color: p.light, opacity: 0.5 }));
      dust.userData.seed = seed;
      group.add(dust);
    }
    scene.add(group);
    return { p, group, plinth, bottle, spot, beam, dust };
  });

  // ----- stan sceny (zmieniany z zewnątrz, czytany co klatkę) -----
  const state = {
    cam: { x: 0, y: 0.6, z: 12 },
    look: { x: 0, y: 0, z: 0 },
    fov: 30,
    bottles: items.map(() => ({ lift: 0, spin: 0, tilt: 0, light: 1, hover: 0, x: 0 })),
    exposure: 1.05,
  };

  // ----- układ zależny od proporcji ekranu (telefon pionowo: ciaśniej) -----
  let layout = { spacing: 3, plinthW: 1.6 };
  const applyLayout = (aspect) => {
    layout = aspect < 0.85 ? { spacing: 1.75, plinthW: 1.32 } : aspect < 1.25 ? { spacing: 2.3, plinthW: 1.45 } : { spacing: 3, plinthW: 1.6 };
    items.forEach((it, i) => {
      const x = (i - 1) * layout.spacing;
      state.bottles[i].x = x;
      it.group.position.x = x;
      it.plinth.scale.set(layout.plinthW, 1, layout.plinthW);
    });
  };

  // ----- rozmiar -----
  let w = 1, h = 1;
  const resize = () => {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (!nw || !nh || (nw === w && nh === h)) return false;
    w = nw; h = nh;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    applyLayout(camera.aspect);
    camera.updateProjectionMatrix();
    return true;
  };

  // ----- projekcja punktów 3D na ekran (przyciski nad flakonami, opisy detali) -----
  const v = new Vector3();
  const project = (obj) => {
    obj.getWorldPosition(v); v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, z: v.z };
  };
  const projectPoint = (x, y, z) => {
    v.set(x, y, z).project(camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  };

  // ----- trafienie myszą / palcem -----
  const ray = new Raycaster(), ndc = new Vector2();
  const pickables = items.flatMap((it, i) => [...it.bottle.pickables, it.plinth].map((m) => { m.userData.index = i; return m; }));
  const pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.index : -1;
  };

  // ----- pętla -----
  const clock = new Clock();
  let t = 0, raf = 0, running = false;
  let onFrame = null;   // przed klatką: sekwencja przewijania wylicza stan
  let onUpdated = null; // po ustawieniu kamery i flakonów, przed renderem: nakładki HTML
  const BASE_SPOT = 26;
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    resize();
    onFrame?.(dt, t);
    if (camera.fov !== state.fov) { camera.fov = state.fov; camera.updateProjectionMatrix(); }
    camera.position.set(state.cam.x, state.cam.y, state.cam.z);
    camera.lookAt(state.look.x, state.look.y, state.look.z);
    renderer.toneMappingExposure = state.exposure;

    items.forEach((it, i) => {
      const s = state.bottles[i];
      const b = it.bottle;
      const lift = s.lift;
      // lewitacja: powolny oddech w górę i w dół, lekkie kołysanie, tylko gdy flakon uniesiony
      b.body.position.y = lift * LIFT + Math.sin(t * 1.15 + i * 1.7) * 0.045 * lift;
      b.body.rotation.y = s.spin + Math.sin(t * 0.45 + i) * 0.1 * lift;
      b.body.rotation.x = s.tilt + Math.sin(t * 0.8 + i) * 0.018 * lift;
      b.body.rotation.z = Math.sin(t * 0.62 + i * 2) * 0.022 * lift;
      b.shadowMat.opacity = 0.9 * (1 - lift * 0.7);
      b.shadow.scale.setScalar(1 + lift * 0.35);
      const glow = s.light * (1 + s.hover * 0.55);
      it.spot.intensity = BASE_SPOT * glow;
      it.beam.material.uniforms.uOpacity.value = 0.13 * glow;
      b.liquidMat.emissiveIntensity = 1 + s.hover * 2.2 + lift * 0.6;
      if (it.dust) {
        it.dust.material.opacity = 0.5 * glow;
        const pos = it.dust.geometry.attributes.position, seed = it.dust.userData.seed;
        for (let k = 0; k < seed.length; k++) {
          let y = pos.getY(k) + dt * (0.05 + seed[k] * 0.08);
          if (y > 5) y = 0.2;
          pos.setY(k, y);
          pos.setX(k, pos.getX(k) + Math.sin(t * 0.6 + seed[k] * 20) * dt * 0.02);
        }
        pos.needsUpdate = true;
      }
    });
    camera.updateMatrixWorld();
    onUpdated?.();
    renderer.render(scene, camera);
  };
  const loop = () => { if (!running) return; frame(); raf = requestAnimationFrame(loop); };

  resize();
  return {
    state, camera, items, layout: () => layout,
    project, projectPoint, pick, resize,
    renderOnce: frame,
    start() { if (running) return; running = true; clock.getDelta(); loop(); },
    stop() { running = false; cancelAnimationFrame(raf); },
    get running() { return running; },
    set onFrame(fn) { onFrame = fn; },
    set onUpdated(fn) { onUpdated = fn; },
    lerp: MathUtils.lerp,
  };
}
