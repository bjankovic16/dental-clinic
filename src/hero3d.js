/* Hero 3D: a dental arch model that is "scanned in" like an intraoral scan,
   then a missing molar gets an implant (screw → abutment → crown).
   Afterwards it drifts, follows the pointer and turns with scroll.
   Source file — bundled to assets/js/hero3d.min.js with `npm run build` (see README). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, Plane, Vector3, Vector2, Color,
  IcosahedronGeometry, ExtrudeGeometry, Shape, PlaneGeometry, BufferGeometry, Float32BufferAttribute,
  LatheGeometry, CylinderGeometry, RingGeometry,
  MeshPhysicalMaterial, MeshBasicMaterial, PointsMaterial, CanvasTexture, DirectionalLight, HemisphereLight,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace, AdditiveBlending, DoubleSide, MathUtils,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const NITRILE = 0x4e5bd8;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Arch geometry ------------------------------------------------- */
const A = 3.0; // half-width of the arch
const B = 2.7; // depth of the arch
const PHI = 1.72; // how far the horseshoe wraps around
const Z_OFF = 1.15; // recentre the arch on the origin
const archPoint = (p) => new Vector3(A * Math.sin(p), 0, B * Math.cos(p) - Z_OFF);
const archTangent = (p) => new Vector3(A * Math.cos(p), 0, -B * Math.sin(p)).normalize();

function arcTable(n = 600) {
  const lens = [0];
  for (let i = 1; i <= n; i++) {
    lens.push(lens[i - 1] + archPoint((PHI * i) / n).distanceTo(archPoint((PHI * (i - 1)) / n)));
  }
  const phiAt = (L) => {
    const i = lens.findIndex((v) => v >= L);
    if (i <= 0) return 0;
    const f = (L - lens[i - 1]) / (lens[i] - lens[i - 1]);
    return (PHI * (i - 1 + f)) / n;
  };
  return { total: lens[n], phiAt };
}

// [mesio-distal width, bucco-lingual depth, crown height] in mm, centre → back
const TEETH = [
  [5.4, 6.0, 9.0, 'incisor'],
  [5.9, 6.4, 9.4, 'incisor'],
  [6.9, 7.6, 10.4, 'canine'],
  [7.0, 7.8, 8.4, 'premolar'],
  [7.2, 8.2, 8.0, 'premolar'],
  [11.0, 10.4, 7.6, 'molar'],
  [10.4, 10.0, 7.2, 'molar'],
];

const smooth = (a, b, x) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const bump = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
const spow = (v, p) => Math.sign(v) * Math.abs(v) ** p;

/** A crown shape grown from a sphere: boxier sides, cusps and fissures on top. */
function toothGeometry(kind, w, d, h) {
  let g = new IcosahedronGeometry(1, 14);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g);
  const pos = g.attributes.position;
  const v = new Vector3();
  const box = kind === 'incisor' ? [0.72, 0.9] : kind === 'canine' ? [0.8, 0.8] : [0.58, 0.62];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let x = spow(v.x, box[0]);
    let z = spow(v.z, box[1]);
    let y = v.y;
    const top = smooth(0.25, 1, y);
    let lift = 0;
    if (kind === 'incisor') {
      y = y > 0.55 ? 0.55 + (y - 0.55) * 0.35 : y; // flat biting edge
      z *= 1 - 0.45 * smooth(0.1, 1, v.y); // thin towards the edge
    } else if (kind === 'canine') {
      lift = 0.38 * bump(x, z, 0, 0.05, 0.55) * top; // single pointed cusp
      z *= 1 - 0.25 * smooth(0.2, 1, v.y);
    } else if (kind === 'premolar') {
      lift = (0.26 * bump(x, z, 0, 0.45, 0.42) + 0.18 * bump(x, z, 0, -0.45, 0.42) - 0.12 * bump(x, z, 0, 0, 0.3)) * top;
    } else {
      lift =
        (0.2 * (bump(x, z, 0.45, 0.45, 0.36) + bump(x, z, -0.45, 0.45, 0.36)) +
          0.16 * (bump(x, z, 0.45, -0.45, 0.36) + bump(x, z, -0.45, -0.45, 0.36)) -
          0.1 * bump(x, z, 0, 0, 0.32) -
          0.06 * bump(x, z, 0, 0, 0.9) * 0) *
        top;
      y = y > 0.45 ? 0.45 + (y - 0.45) * 0.5 : y; // flatter chewing surface
    }
    // narrow slightly towards the neck so teeth read as crowns, not pebbles
    const neck = 1 - 0.12 * smooth(0.1, -0.9, v.y);
    pos.setXYZ(i, x * neck * (w / 2), (y + lift) * (h / 2), z * neck * (d / 2));
  }
  g.computeVertexNormals();
  return g;
}

function gumGeometry(half) {
  const shape = new Shape();
  const n = 90;
  const outer = [];
  const inner = [];
  for (let i = 0; i <= n; i++) {
    const p = -PHI + (2 * PHI * i) / n;
    const c = archPoint(p);
    const t = archTangent(p);
    const nrm = new Vector3(t.z, 0, -t.x); // outward normal in XZ
    outer.push(c.clone().addScaledVector(nrm, half));
    inner.push(c.clone().addScaledVector(nrm, -half));
  }
  // shape coordinates: (x, -z) so that after rotateX(-90°) the band lies on XZ
  shape.moveTo(outer[0].x, -outer[0].z);
  outer.forEach((p) => shape.lineTo(p.x, -p.z));
  // round cap at the right end
  const endR = archPoint(PHI);
  const capSteps = 12;
  const a0 = Math.atan2(-outer[n].z + endR.z, outer[n].x - endR.x);
  for (let k = 1; k < capSteps; k++) {
    const a = a0 - (Math.PI * k) / capSteps;
    shape.lineTo(endR.x + Math.cos(a) * half, -endR.z + Math.sin(a) * half);
  }
  for (let i = n; i >= 0; i--) shape.lineTo(inner[i].x, -inner[i].z);
  const endL = archPoint(-PHI);
  const b0 = Math.atan2(-inner[0].z + endL.z, inner[0].x - endL.x);
  for (let k = 1; k < capSteps; k++) {
    const a = b0 - (Math.PI * k) / capSteps;
    shape.lineTo(endL.x + Math.cos(a) * half, -endL.z + Math.sin(a) * half);
  }
  const g = new ExtrudeGeometry(shape, {
    depth: 0.26, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.18, bevelSegments: 8, curveSegments: 24,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -0.5, 0);
  g.computeVertexNormals();
  return g;
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.45, 'rgba(255,255,255,.9)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

function beamTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const x = c.getContext('2d');
  const v = x.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,255,255,0)');
  v.addColorStop(0.35, 'rgba(255,255,255,.75)');
  v.addColorStop(0.65, 'rgba(255,255,255,.75)');
  v.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = v;
  x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'destination-in';
  const hgr = x.createLinearGradient(0, 0, 256, 0);
  hgr.addColorStop(0, 'rgba(0,0,0,0)');
  hgr.addColorStop(0.2, 'rgba(0,0,0,1)');
  hgr.addColorStop(0.8, 'rgba(0,0,0,1)');
  hgr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = hgr;
  x.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(25,28,56,.14)');
  gr.addColorStop(0.6, 'rgba(25,28,56,.05)');
  gr.addColorStop(1, 'rgba(25,28,56,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

/* ---- Scene --------------------------------------------------------- */
function start(host) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    return; // no WebGL — the SVG arch stays
  }
  // data-capture="1": no clock of its own; a video renderer steps it frame by frame via window.__hero
  const capture = host.dataset.capture === '1';
  renderer.setPixelRatio(capture ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const rim = new DirectionalLight(0xc9cdf8, 0.9);
  rim.position.set(4, 3, -5);
  scene.add(rim);
  scene.add(new HemisphereLight(0xffffff, 0xd9dbe6, 0.5));

  // clipping: solid shows where the scanner has passed, the point cloud where it hasn't
  const solidClip = new Plane(new Vector3(-1, 0, 0), -10);
  const cloudClip = new Plane(new Vector3(1, 0, 0), 10);

  const model = new Group();
  scene.add(model);

  const enamel = new MeshPhysicalMaterial({
    color: 0xf6f3ec, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.18,
    sheen: 0.4, sheenColor: new Color(0xffffff), sheenRoughness: 0.5, clippingPlanes: [solidClip],
  });
  const gumMat = new MeshPhysicalMaterial({
    color: 0xc0848f, roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4,
    sheen: 0.15, sheenColor: new Color(0xf0d4da), clippingPlanes: [solidClip],
  });

  const gum = new Mesh(gumGeometry(0.5), gumMat);
  model.add(gum);

  const { total, phiAt } = arcTable();
  const gap = 0.05;
  const sumW = TEETH.reduce((s, t) => s + t[0], 0);
  const mm = (total - gap * TEETH.length) / sumW; // world units per mm
  const teeth = [];
  let acc = gap / 2;
  let slot = null; // the tooth that gets an implant
  TEETH.forEach(([w, d, h, kind], idx) => {
    const ww = w * mm;
    const p = phiAt(acc + ww / 2);
    acc += ww + gap;
    const geo = toothGeometry(kind, ww * 1.04, d * mm * 0.92, h * mm);
    [1, -1].forEach((side) => {
      const pt = archPoint(side * p);
      const tan = archTangent(side * p);
      const m = new Mesh(geo, enamel);
      m.position.set(pt.x, h * mm * 0.3 - 0.06, pt.z);
      m.rotation.y = Math.atan2(-tan.z, tan.x);
      model.add(m);
      if (idx === 5 && side === 1) slot = { mesh: m, h: h * mm, w: ww, y: m.position.y };
      else teeth.push(m);
    });
  });
  slot.mesh.material = enamel.clone(); // its own material so only this crown glows
  slot.mesh.material.clippingPlanes = [solidClip]; // clone() copies planes; share the live one
  slot.mesh.material.emissive = new Color(NITRILE);
  slot.mesh.material.emissiveIntensity = 0;

  /* implant parts */
  const titanium = new MeshPhysicalMaterial({ color: 0xc4c8d2, metalness: 1, roughness: 0.3, clearcoat: 0.5 });
  const R = slot.w * 0.19;
  const LEN = 0.62;
  const screwPts = [new Vector2(0, -LEN), new Vector2(R * 0.5, -LEN + 0.03)];
  const pitch = LEN / 8;
  for (let y = -LEN + pitch * 0.8; y < -pitch * 0.5; y += pitch) {
    screwPts.push(new Vector2(R * 0.74, y), new Vector2(R, y + pitch * 0.5));
  }
  screwPts.push(new Vector2(R * 0.92, -0.02), new Vector2(R * 1.06, 0), new Vector2(R * 0.62, 0.03), new Vector2(0, 0.03));
  const screw = new Mesh(new LatheGeometry(screwPts, 48), titanium);
  const abutment = new Mesh(new CylinderGeometry(R * 0.52, R * 0.82, 0.24, 32), titanium);
  const ringMat = new MeshBasicMaterial({ color: NITRILE, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const ring = new Mesh(new RingGeometry(R * 1.25, R * 1.9, 48), ringMat);
  ring.rotation.x = -Math.PI / 2;
  const implant = new Group();
  implant.position.set(slot.mesh.position.x, -0.03, slot.mesh.position.z);
  implant.rotation.y = slot.mesh.rotation.y;
  implant.add(screw, abutment, ring);
  model.add(implant);

  // point cloud sampled over the whole model surface
  const cloudPos = [];
  const tmp = new Vector3();
  model.updateMatrixWorld(true);
  [gum, ...teeth].forEach((mesh) => { // the implant slot is left empty in the scan
    const sampler = new MeshSurfaceSampler(mesh).build();
    const n = mesh === gum ? 2600 : 240;
    for (let i = 0; i < n; i++) {
      sampler.sample(tmp);
      tmp.applyMatrix4(mesh.matrix);
      cloudPos.push(tmp.x, tmp.y, tmp.z);
    }
  });
  const cloudGeo = new BufferGeometry();
  cloudGeo.setAttribute('position', new Float32BufferAttribute(cloudPos, 3));
  const cloudMat = new PointsMaterial({
    color: NITRILE, size: 0.045, map: dotTexture(), transparent: true, opacity: 0.85, depthWrite: false,
    clippingPlanes: [cloudClip],
  });
  const cloud = new Points(cloudGeo, cloudMat);
  model.add(cloud);

  // soft contact shadow
  const shadow = new Mesh(
    new PlaneGeometry(9, 7),
    new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.8;
  scene.add(shadow);

  // scanner beam
  const beamMat = new MeshBasicMaterial({
    color: NITRILE, map: beamTexture(), transparent: true, opacity: 0, blending: AdditiveBlending,
    depthWrite: false, side: DoubleSide,
  });
  const beam = new Mesh(new PlaneGeometry(4.4, 2.6), beamMat);
  beam.rotation.y = Math.PI / 2;
  beam.position.y = 0.1;
  scene.add(beam);
  const lineMat = new MeshBasicMaterial({ color: NITRILE, transparent: true, opacity: 0, depthWrite: false });
  const line = new Mesh(new PlaneGeometry(0.018, 2.0), lineMat);
  line.rotation.y = Math.PI / 2;
  line.position.y = 0.1;
  scene.add(line);

  /* ---- sizing ---- */
  const target = new Vector3(0, -0.55, 0.1);
  const dir = new Vector3(0, 0.52, 0.86).normalize();
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vfov = MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const distW = 4.25 / Math.tan(hfov / 2);
    const distH = 2.9 / Math.tan(vfov / 2);
    camera.position.copy(target).addScaledVector(dir, Math.max(distW, distH));
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    render();
  }

  /* ---- animation ---- */
  const X0 = -A - 0.9;
  const X1 = A + 0.9;
  const SCAN = 2600;
  let scanElapsed = 0;
  let last = null;
  let scanDone = reduceMotion;
  let implantT = reduceMotion ? 99 : 0;
  const IMPLANT_END = 3.4;
  const stageHost = host.parentElement;
  const setStage = (s) => {
    if (stageHost.dataset.stage !== s) stageHost.dataset.stage = s;
  };
  function resetParts() {
    slot.mesh.visible = false;
    screw.visible = abutment.visible = false;
    ringMat.opacity = 0;
  }
  if (reduceMotion) {
    solidClip.constant = 100;
    cloudClip.constant = -100;
    cloud.visible = false;
    beam.visible = line.visible = false;
    screw.visible = abutment.visible = false;
    setStage('done');
  } else {
    resetParts();
    setStage('scan');
  }
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const easeBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const span = (t, a, b) => MathUtils.clamp((t - a) / (b - a), 0, 1);
  function updateImplant(t) {
    // 1) socket glows, screw spins down into the gum
    ringMat.opacity = 0.75 * span(t, 0, 0.3) * (1 - span(t, 2.6, 3.2)) * (0.75 + 0.25 * Math.sin(t * 9));
    const s = easeOut(span(t, 0.15, 1.45));
    screw.visible = t > 0.1;
    screw.position.y = MathUtils.lerp(1.7, 0, s);
    screw.rotation.y = -s * Math.PI * 7;
    // 2) abutment drops on
    const a = span(t, 1.4, 1.85);
    abutment.visible = t > 1.35;
    abutment.position.y = MathUtils.lerp(1.2, 0.14, easeOut(a));
    // 3) crown settles with a small bounce and a blue glow that fades
    const c = span(t, 1.9, 2.55);
    slot.mesh.visible = t > 1.85;
    slot.mesh.position.y = slot.y + (1 - easeBack(c)) * 1.1;
    slot.mesh.material.emissiveIntensity = 0.55 * (1 - span(t, 2.4, 3.3));
    setStage(t < 1.85 ? 'implant' : t < 2.6 ? 'crown' : 'done');
  }
  const pointer = new Vector2();
  const eased = new Vector2();
  // After the intro the scene rests and only draws while something moves it
  // (pointer, scroll), so an idle hero costs no battery or main-thread time.
  let activeUntil = 0;
  const wake = (ms = 1400) => {
    activeUntil = performance.now() + ms;
    play();
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      const r = host.getBoundingClientRect();
      pointer.set(
        MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5),
        MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1.5, 1.5)
      );
      if (visible) wake();
    },
    { passive: true }
  );
  window.addEventListener('scroll', () => visible && wake(700), { passive: true });

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  let visible = true;
  let raf = 0;
  const t0 = performance.now();
  let drift = 0; // idle-sway clock: advances only while frames are drawn, so resting never jumps

  function render() {
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = 0;
    // cap each step so a slow first frame (shader compile) can't skip the scan
    const dt = last === null ? 16 : Math.min(now - last, 40);
    last = now;
    drift += dt / 1000;
    const t = drift;
    if (!scanDone) {
      scanElapsed += dt;
      const k = Math.min(1, scanElapsed / SCAN);
      const x = MathUtils.lerp(X0, X1, ease(k));
      solidClip.constant = x;
      cloudClip.constant = -x;
      beam.position.x = line.position.x = x;
      const fade = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6);
      beamMat.opacity = 0.32 * fade;
      lineMat.opacity = 0.9 * fade;
      if (k >= 1) {
        scanDone = true;
        cloud.visible = false;
        solidClip.constant = 100;
        beam.visible = line.visible = false;
        host.classList.add('is-scanned');
      }
    } else if (implantT < IMPLANT_END) {
      implantT += dt / 1000;
      updateImplant(implantT);
    }
    // idle drift + pointer follow, turning towards the implant while it goes in
    eased.lerp(pointer, 0.06);
    const settle = scanDone ? 1 : 0.25;
    const focus = scanDone ? span(implantT, 0, 0.6) * (1 - span(implantT, 2.7, 3.4)) : 0;
    const scroll = MathUtils.clamp(window.scrollY / (window.innerHeight * 0.9), 0, 1);
    const idleY = (Math.sin(t * 0.32) * 0.16 + eased.x * 0.28) * settle;
    model.rotation.y = MathUtils.lerp(idleY, -0.5, focus) + scroll * 0.7;
    model.rotation.x = eased.y * 0.07 * settle + scroll * 0.32;
    model.position.y = Math.sin(t * 0.9) * 0.035;
    render();
    const intro = !scanDone || implantT < IMPLANT_END;
    if (visible && !reduceMotion && !capture && (intro || now < activeUntil)) raf = requestAnimationFrame(frame);
    else last = null;
  }

  function play() {
    if (capture) return;
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) play();
  }).observe(host);
  document.addEventListener('visibilitychange', play);
  function replay() {
    if (reduceMotion) return;
    scanElapsed = 0;
    implantT = 0;
    scanDone = false;
    last = null;
    cloud.visible = beam.visible = line.visible = true;
    solidClip.constant = X0;
    cloudClip.constant = -X0;
    slot.mesh.position.y = slot.y;
    resetParts();
    setStage('scan');
    host.classList.remove('is-scanned');
    drift = 0;
    play();
  }
  const replayBtn = document.querySelector('[data-hero-replay]');
  if (replayBtn) replayBtn.addEventListener('click', replay);

  new ResizeObserver(resize).observe(host);
  resize();
  renderer.compile(scene, camera); // compile shaders up front so the scan starts smoothly
  host.classList.add('is-ready');
  if (capture) {
    let clock = 0;
    window.__hero = {
      step(ms) {
        clock += ms;
        frame(t0 + clock);
      },
    };
    render();
  } else if (reduceMotion) render();
  else setTimeout(play, 250);
}

const host = document.getElementById('hero3d');
if (host) start(host);
