import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
   CONFIG, PALETTES & SHOWROOM STAGES
   ========================================================================== */
const MODEL_PATH = './assets/porsche-911.glb';

const PAINTS = [
  { name: 'GT Silver Metallic', hex: '#c8ccd2' },
  { name: 'Guards Red', hex: '#d11224' },
  { name: 'Lugano Blue', hex: '#145399' },
  { name: 'Jet Black Metallic', hex: '#14161a' },
  { name: 'Python Green', hex: '#1f8a4c' },
  { name: 'Racing Yellow', hex: '#f0bc00' },
  { name: 'Chalk (Crayon)', hex: '#dad8d0' },
];

const FINISHES = {
  gloss: { label: 'Gloss Metallic', metalness: 0.78, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05 },
  matte: { label: 'Satin Matte', metalness: 0.25, roughness: 0.56, clearcoat: 0.15, clearcoatRoughness: 0.45 },
  chrome: { label: 'Mirror Chrome', metalness: 1.0, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.02 },
};

const CALIPERS = [
  { name: 'Guards Red', hex: '#e31937' },
  { name: 'PCCB Yellow', hex: '#f2c200' },
  { name: 'Gloss Black', hex: '#181a1f' },
  { name: 'Acid Green', hex: '#86d600' },
];

const RIMS = [
  { name: 'Silver Alloy', hex: '#d7dbe0', metalness: 0.92, roughness: 0.18 },
  { name: 'Satin Neodyme', hex: '#bfa57a', metalness: 0.85, roughness: 0.28 },
  { name: 'Satin Black', hex: '#1a1c20', metalness: 0.65, roughness: 0.35 },
  { name: 'Guards Accent', hex: '#b81424', metalness: 0.72, roughness: 0.24 },
];

const STAGES = [
  {
    id: 'day',
    label: 'STUDIO DAY',
    bodyClass: '',
    bgGrad: ['#f8f8f9', '#d2d6dc'],
    key: { color: 0xffffff, intensity: 2.2 },
    rimA: { color: 0xd8e8ff, intensity: 1.5 },
    rimB: { color: 0xe31937, intensity: 0 },
    env: 0.88,
    exposure: 1.12,
  },
  {
    id: 'midnight',
    label: 'MIDNIGHT',
    bodyClass: 'stage-midnight',
    bgGrad: ['#1a2133', '#040507'],
    key: { color: 0xdde8ff, intensity: 1.15 },
    rimA: { color: 0x4f9bff, intensity: 3.4 },
    rimB: { color: 0xe31937, intensity: 16 },
    env: 0.65,
    exposure: 1.24,
  },
  {
    id: 'sunset',
    label: 'SUNSET GOLD',
    bodyClass: 'stage-sunset',
    bgGrad: ['#ff9955', '#1d111a'],
    key: { color: 0xffb36b, intensity: 2.4 },
    rimA: { color: 0xff5e7e, intensity: 2.6 },
    rimB: { color: 0xff7722, intensity: 12 },
    env: 0.78,
    exposure: 1.16,
  },
  {
    id: 'neon',
    label: 'NEON GARAGE',
    bodyClass: 'stage-neon',
    bgGrad: ['#101428', '#05060e'],
    key: { color: 0xaef6ff, intensity: 1.1 },
    rimA: { color: 0x00f0ff, intensity: 4.2 },
    rimB: { color: 0xff0080, intensity: 20 },
    env: 0.72,
    exposure: 1.26,
  },
];

const STANCES = [
  { id: 'std', label: 'STANCE: STD', summary: 'Standard', yOffset: 0, pitch: 0 },
  { id: 'track', label: 'STANCE: TRACK', summary: 'PASM Track (-25mm)', yOffset: -0.055, pitch: -0.008 },
  { id: 'lift', label: 'STANCE: LIFT', summary: 'Front Axle Lift (+40mm)', yOffset: 0.035, pitch: 0.022 },
];

const HOTSPOTS = [
  {
    id: '01',
    tag: '01 / LIGHTING',
    title: 'HD-Matrix LED Headlights',
    desc: 'Four-point daytime running signature with high-resolution beam shaping and adaptive cornering projection.',
    pos: new THREE.Vector3(1.85, 0.7, 0.62),
    camOffset: new THREE.Vector3(3.4, 1.25, 2.3),
  },
  {
    id: '02',
    tag: '02 / STOPPING POWER',
    title: 'PCCB Ceramic Composite Brakes',
    desc: 'Cross-drilled ceramic discs with fixed monobloc calipers—built for fade-free track braking and low unsprung mass.',
    pos: new THREE.Vector3(1.32, 0.42, 0.92),
    camOffset: new THREE.Vector3(2.3, 0.75, 2.6),
  },
  {
    id: '03',
    tag: '03 / ACTIVE AERO',
    title: 'Porsche Active Aerodynamics (PAA)',
    desc: 'Multi-stage rear wing and pneumatic front lip adjust angle of attack automatically based on speed and drive mode.',
    pos: new THREE.Vector3(-1.88, 1.0, 0.0),
    camOffset: new THREE.Vector3(-4.1, 1.65, 2.3),
  },
  {
    id: '04',
    tag: '04 / POWERTRAIN',
    title: '3.6L Twin-eTurbo T-Hybrid Boxer',
    desc: '711 PS combined output and 800 Nm peak torque paired with an 8-speed PDK dual-clutch transmission and rear-axle steering.',
    pos: new THREE.Vector3(-1.15, 0.94, -0.35),
    camOffset: new THREE.Vector3(-3.3, 2.1, -2.5),
  },
];

/* Responsive Camera Scale Helper (keeps full car cleanly framed on phones & tablets) */
function getCamScale() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.75) return 1.72; // Tall portrait phone
  if (aspect < 1.05) return 1.38; // Portrait tablet / square
  if (window.innerWidth < 900) return 1.18;
  return 1.0;
}

const CAMERA_PRESETS = {
  front: { pos: [3.6, 1.28, 4.3], target: [0, 0.45, 0] },
  side: { pos: [0.05, 1.0, 5.8], target: [0, 0.48, 0] },
  rear: { pos: [-4.1, 1.32, 3.6], target: [0, 0.45, 0] },
  top: { pos: [-0.4, 4.9, 3.2], target: [0, 0.25, 0] },
  low: { pos: [3.2, 0.52, 2.05], target: [0.3, 0.48, 0] },
  cockpit: { pos: [-0.15, 0.94, 0.3], target: [1.15, 0.78, 0.12], interior: true },
};

/* --------------------------------------------------------------------------
   APPLICATION STATE
   -------------------------------------------------------------------------- */
const state = {
  orbitMode: false,
  stageIndex: 0,
  lightsMode: 0, // 0 = OFF, 1 = DRL, 2 = HIGH BEAMS
  hazardsOn: false,
  stanceIndex: 0,
  dynoSpin: false,
  wireframe: false,
  autoCinema: false,
  showHotspots: true,
  pickingPaint: false,
  xrayMode: false,
  openParts: {
    bonnet: false,
    engine: false,
    ldoor: false,
    rdoor: false,
    windows: false,
  },
  aeroScrollOpacity: 0,
  windSpeedKmh: 260,
  rpm: 900,
  revving: false,
  backfireTimer: 0,
  paint: PAINTS[0],
  finishKey: 'gloss',
  caliper: CALIPERS[0],
  rim: RIMS[0],
};

/* Toast Helper */
const toastEl = document.getElementById('hud-toast');
let toastTimeout = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

/* Modal Helper */
const hotspotModal = document.getElementById('hotspot-modal');
function openInfoCard(tag, title, desc) {
  document.getElementById('hotspot-tag').textContent = tag;
  document.getElementById('hotspot-title').textContent = title;
  document.getElementById('hotspot-desc').textContent = desc;
  hotspotModal.hidden = false;
}
function closeHotspotModal() {
  hotspotModal.hidden = true;
  hotspotPins.forEach((p) => p.el.classList.remove('selected'));
}
document.getElementById('hotspot-close').addEventListener('click', closeHotspotModal);

/* --------------------------------------------------------------------------
   1. LENIS SMOOTH SCROLL + SECTION DOCK + TABS + PROGRESS RAIL
   -------------------------------------------------------------------------- */
const lenis = new Lenis({ lerp: 0.075, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

const dockButtons = document.querySelectorAll('.dock-btn');
const progressFill = document.getElementById('progress-fill');
const sceneCounter = document.getElementById('scene-counter');
const sectionIds = ['#hero', '#heritage', '#performance', '#aero', '#build-summary'];

dockButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.dataset.target);
    if (target) lenis.scrollTo(target, { duration: 1.4 });
  });
});

sectionIds.forEach((id, idx) => {
  ScrollTrigger.create({
    trigger: id,
    start: 'top 55%',
    end: 'bottom 55%',
    onEnter: () => setActiveSection(idx),
    onEnterBack: () => setActiveSection(idx),
  });
});

function setActiveSection(idx) {
  dockButtons.forEach((btn, i) => btn.classList.toggle('active', i === idx));
  sceneCounter.textContent = `0${idx + 1} / 0${sectionIds.length}`;
}

ScrollTrigger.create({
  trigger: 'main',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    progressFill.style.height = `${Math.round(self.progress * 100)}%`;
  },
});

// Drawer Tabs & Collapse Toggle (Mobile Friendly)
const drawerEl = document.getElementById('studio-drawer');
const collapseBtn = document.getElementById('drawer-collapse-btn');
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.querySelector(`.tab-panel[data-panel="${btn.dataset.tab}"]`)?.classList.add('active');
    if (drawerEl.classList.contains('collapsed')) {
      drawerEl.classList.remove('collapsed');
      collapseBtn.textContent = 'HIDE ⌄';
    }
  });
});

collapseBtn.addEventListener('click', () => {
  const collapsed = drawerEl.classList.toggle('collapsed');
  collapseBtn.textContent = collapsed ? 'SHOW ⌃' : 'HIDE ⌄';
});

/* --------------------------------------------------------------------------
   2. THREE.JS STAGE, LIGHTS & ORBIT CONTROLS
   -------------------------------------------------------------------------- */
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const camera = new THREE.PerspectiveCamera(
  window.innerWidth < 768 ? 42 : 34,
  window.innerWidth / window.innerHeight,
  0.08,
  100
);
const initScale = getCamScale();
camera.position.set(0.2 * initScale, 1.35 * initScale, 5.8 * initScale);
const camTarget = new THREE.Vector3(0, 0.45, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouchDevice ? 1.75 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.25;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.88;

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 8, 6);
scene.add(keyLight);

const rimLightA = new THREE.DirectionalLight(0xd8e8ff, 1.5);
rimLightA.position.set(-6, 4, -5);
scene.add(rimLightA);

const rimLightB = new THREE.PointLight(0xe31937, 0, 16);
rimLightB.position.set(-3.2, 1.4, -1.6);
scene.add(rimLightB);

const frontFill = new THREE.DirectionalLight(0xffffff, 0.85);
frontFill.position.set(0, 2, 7);
scene.add(frontFill);

const floorGlowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 24),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.1,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
);
floorGlowPlane.rotation.x = -Math.PI / 2;
floorGlowPlane.position.y = 0.002;
scene.add(floorGlowPlane);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 2.4;
controls.maxDistance = 11.0;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.enabled = false;
controls.autoRotate = false;
controls.autoRotateSpeed = 1.4;

/* --------------------------------------------------------------------------
   3. CAR RIG, CONTACT SHADOW, DYNO GRID & 3D SPEED PARTICLES
   -------------------------------------------------------------------------- */
const carRig = new THREE.Group();
scene.add(carRig);

function createContactShadow() {
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 512;
  sCanvas.height = 512;
  const ctx = sCanvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
  grad.addColorStop(0, 'rgba(8, 10, 14, 0.65)');
  grad.addColorStop(0.55, 'rgba(8, 10, 14, 0.25)');
  grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3.0),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.01;
  return plane;
}
carRig.add(createContactShadow());

const dynoGrid = new THREE.GridHelper(18, 30, 0xe31937, 0x888c94);
dynoGrid.position.y = 0.006;
dynoGrid.material.transparent = true;
dynoGrid.material.opacity = 0;
scene.add(dynoGrid);

const speedStreaksGroup = new THREE.Group();
carRig.add(speedStreaksGroup);
const speedStreakMeshes = [];
const speedStreakMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
for (let i = 0; i < 24; i++) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9 + Math.random() * 1.4, 0.008, 0.008), speedStreakMat);
  mesh.position.set(
    (Math.random() - 0.5) * 10,
    0.15 + Math.random() * 1.6,
    (Math.random() > 0.5 ? 1 : -1) * (1.15 + Math.random() * 1.8)
  );
  speedStreakMeshes.push({ mesh, speed: 0.22 + Math.random() * 0.25 });
  speedStreaksGroup.add(mesh);
}

const carModelHolder = new THREE.Group();
carRig.add(carModelHolder);

/* --------------------------------------------------------------------------
   4. DETAILED 3D ENGINE BAY (REAR) & FRUNK BAY (FRONT BONNET)
   Visible whenever Bonnet/Engine Bay is opened or X-Ray Shell is enabled!
   -------------------------------------------------------------------------- */
const interiorBaysGroup = new THREE.Group();
carModelHolder.add(interiorBaysGroup);

const engineCoolingFans = [];
let engineBayLight = null;
let frunkBayLight = null;
let rearEngineGroup = null;
let frontFrunkGroup = null;

function buildInternalMechanicalBays() {
  const darkCarbon = new THREE.MeshStandardMaterial({ color: 0x1a1d24, metalness: 0.45, roughness: 0.45 });
  const brushedAlloy = new THREE.MeshStandardMaterial({ color: 0xcbd0d8, metalness: 0.92, roughness: 0.22 });
  const crimsonAccent = new THREE.MeshStandardMaterial({ color: 0xe31937, metalness: 0.4, roughness: 0.28 });
  const goldHeat = new THREE.MeshStandardMaterial({ color: 0xd4a238, metalness: 0.85, roughness: 0.26 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.92 });
  const capYellow = new THREE.MeshStandardMaterial({ color: 0xf5c400, roughness: 0.35 });
  const capBlue = new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.35 });

  // ---- A. REAR 3.6L TWIN-eTURBO FLAT-SIX ENGINE BAY (X: -1.85 to -0.85) ----
  rearEngineGroup = new THREE.Group();
  rearEngineGroup.visible = false;

  // Flat-six crankcase & cylinder banks
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.26, 0.84), brushedAlloy);
  engineBlock.position.set(-1.38, 0.46, 0);
  rearEngineGroup.add(engineBlock);

  // Carbon Plenum & Intake Manifolds
  const carbonCover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.62), darkCarbon);
  carbonCover.position.set(-1.36, 0.65, 0);
  rearEngineGroup.add(carbonCover);

  // Red Porsche Performance Stripes on Plenum
  [-0.22, 0.22].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.06), crimsonAccent);
    rail.position.set(-1.36, 0.71, z);
    rearEngineGroup.add(rail);

    // Metallic Intake Runner Tubes
    for (let i = 0; i < 3; i++) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.26, 14), brushedAlloy);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(-1.14 - i * 0.22, 0.58, z * 1.45);
      rearEngineGroup.add(pipe);
    }

    // Twin eTurbo Housings + Gold Heat Shield
    const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 12, 20), goldHeat);
    turbo.rotation.y = Math.PI / 2;
    turbo.position.set(-1.74, 0.48, z * 1.55);
    rearEngineGroup.add(turbo);
  });

  // Dual Spinning Engine Bay Cooling Fans
  [-0.18, 0.18].forEach((z) => {
    const fanHub = new THREE.Group();
    fanHub.position.set(-1.58, 0.72, z);
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 24), darkCarbon);
    shroud.rotation.x = Math.PI / 2;
    fanHub.add(shroud);

    const blades = new THREE.Group();
    for (let b = 0; b < 6; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.008, 0.03), brushedAlloy);
      blade.rotation.y = (b * Math.PI) / 6;
      blades.add(blade);
    }
    engineCoolingFans.push(blades);
    fanHub.add(blades);
    rearEngineGroup.add(fanHub);
  });

  // Service Caps (Oil & Coolant)
  const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), capYellow);
  oilCap.position.set(-1.76, 0.68, -0.34);
  const coolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16), capBlue);
  coolCap.position.set(-1.76, 0.68, 0.34);
  rearEngineGroup.add(oilCap, coolCap);

  engineBayLight = new THREE.PointLight(0xffece0, 0, 3.2);
  engineBayLight.position.set(-1.4, 1.05, 0);
  rearEngineGroup.add(engineBayLight);

  interiorBaysGroup.add(rearEngineGroup);

  // ---- B. FRONT BONNET / FRUNK LUGGAGE BAY (X: 0.92 to 1.88) ----
  frontFrunkGroup = new THREE.Group();
  frontFrunkGroup.visible = false;

  // Carpeted Luggage Tub
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.3, 0.88), carpetMat);
  tub.position.set(1.42, 0.42, 0);
  frontFrunkGroup.add(tub);

  // Strut Tower Brace Bar
  const strutBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.04, 14), brushedAlloy);
  strutBar.rotation.x = Math.PI / 2;
  strutBar.position.set(1.06, 0.64, 0);
  frontFrunkGroup.add(strutBar);

  // Fitted Porsche Weekend Case + Battery/Fuse Module
  const duffle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.56), darkCarbon);
  duffle.position.set(1.46, 0.56, 0);
  const duffleStrap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.08), crimsonAccent);
  duffleStrap.position.set(1.46, 0.65, 0);
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.18), darkCarbon);
  battery.position.set(1.02, 0.54, -0.32);
  const batteryPos = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), crimsonAccent);
  batteryPos.position.set(1.02, 0.63, -0.28);
  frontFrunkGroup.add(duffle, duffleStrap, battery, batteryPos);

  frunkBayLight = new THREE.PointLight(0xeef6ff, 0, 3.2);
  frunkBayLight.position.set(1.42, 0.98, 0);
  frontFrunkGroup.add(frunkBayLight);

  interiorBaysGroup.add(frontFrunkGroup);
}
buildInternalMechanicalBays();

/* --------------------------------------------------------------------------
   5. RAYCAST-SNAPPED UNIVERSAL 3D LIGHTING & EXHAUST RIG
   (Fixed: Zero floating lights, zero body-white bug!)
   -------------------------------------------------------------------------- */
const fxRig = new THREE.Group();
carModelHolder.add(fxRig);

function makePorsche4PointTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Subtle lens glow
  const halo = ctx.createRadialGradient(128, 128, 6, 128, 128, 118);
  halo.addColorStop(0, 'rgba(235, 248, 255, 0.92)');
  halo.addColorStop(0.32, 'rgba(190, 228, 255, 0.45)');
  halo.addColorStop(0.7, 'rgba(140, 200, 255, 0.12)');
  halo.addColorStop(1, 'rgba(140, 200, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp 4-Point Matrix LED DRL Dots
  [
    [100, 100],
    [156, 100],
    [100, 156],
    [156, 156],
  ].forEach(([x, y]) => {
    const d = ctx.createRadialGradient(x, y, 2, x, y, 20);
    d.addColorStop(0, '#ffffff');
    d.addColorStop(0.5, 'rgba(225, 245, 255, 0.95)');
    d.addColorStop(1, 'rgba(225, 245, 255, 0)');
    ctx.fillStyle = d;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(c);
}

function makeSoftGlowTexture(r, g, b) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 120);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.92)`);
  grad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.22)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

const drlTex = makePorsche4PointTexture();
const redGlowTex = makeSoftGlowTexture(255, 20, 44);
const amberGlowTex = makeSoftGlowTexture(255, 168, 10);
const flameTex = makeSoftGlowTexture(255, 125, 30);

const lightFX = {
  drlSprites: [],
  bumperDrlBars: [],
  beamCones: [],
  spotLights: [],
  rearBar: null,
  rearGlowSprites: [],
  rearPointLight: null,
  hazardSprites: [],
  exhaustFlames: [],
  exhaustPointLight: null,
};

const snapRaycaster = new THREE.Raycaster();

function snapSurfacePoint(targetObj, origin, dir, fallback) {
  snapRaycaster.set(origin, dir.clone().normalize());
  const hits = snapRaycaster.intersectObject(targetObj, true);
  if (hits.length > 0) {
    return hits[0].point.clone();
  }
  return fallback.clone();
}

function buildUniversalLightFX(targetModel) {
  fxRig.clear();
  lightFX.drlSprites.length = 0;
  lightFX.bumperDrlBars.length = 0;
  lightFX.beamCones.length = 0;
  lightFX.spotLights.length = 0;
  lightFX.rearGlowSprites.length = 0;
  lightFX.hazardSprites.length = 0;
  lightFX.exhaustFlames.length = 0;

  // CRITICAL FIX: Temporarily reset carRig & holder transforms so Box3 & raycasts
  // run in pure canonical space (Nose = +X, Tail = -X, Width = Z, Floor = Y=0)
  const savedRigPos = carRig.position.clone();
  const savedRigRot = carRig.rotation.clone();
  const savedHoldPos = carModelHolder.position.clone();
  const savedHoldRot = carModelHolder.rotation.clone();

  carRig.position.set(0, 0, 0);
  carRig.rotation.set(0, 0, 0);
  carModelHolder.position.set(0, 0, 0);
  carModelHolder.rotation.set(0, 0, 0);
  carRig.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(targetModel);
  const size = box.getSize(new THREE.Vector3());
  const min = box.min;
  const max = box.max;

  const headY = min.y + size.y * 0.525;
  const headZ = size.z * 0.305; // Tightly centered inside Porsche 992 fenders (inside mirrors)
  const bumperY = min.y + size.y * 0.345;
  const bumperZ = size.z * 0.305;
  const rearY = min.y + size.y * 0.525;

  // 1. Headlights, Bumper DRL Strips, Beams, SpotLights, Hazards & Exhausts
  [-1, 1].forEach((side) => {
    // Raycast directly onto the front headlight glass
    const headHit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(max.x + 1.5, headY, side * headZ),
      new THREE.Vector3(-1, -0.04, 0),
      new THREE.Vector3(max.x - size.x * 0.1, headY, side * headZ)
    );

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: drlTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sprite.position.set(headHit.x + 0.045, headHit.y + 0.01, headHit.z);
    sprite.scale.set(0.36, 0.36, 1);
    lightFX.drlSprites.push(sprite);
    fxRig.add(sprite);

    // Raycast onto front bumper LED strip
    const bHit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(max.x + 1.5, bumperY, side * bumperZ),
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(max.x - size.x * 0.03, bumperY, side * bumperZ)
    );

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.018, size.z * 0.14),
      new THREE.MeshBasicMaterial({ color: 0xf2f9ff, transparent: true, opacity: 0 })
    );
    bar.position.set(bHit.x + 0.025, bHit.y, bHit.z);
    bar.rotation.y = side * -0.22;
    lightFX.bumperDrlBars.push(bar);
    fxRig.add(bar);

    // Volumetric Headlight Beam Cone (High Beams)
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 3.8, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xdaf0ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    cone.rotation.z = Math.PI / 2 - 0.1;
    cone.position.set(headHit.x + 1.92, headHit.y - 0.18, headHit.z * 1.03);
    lightFX.beamCones.push(cone);
    fxRig.add(cone);

    // Floor-Casting SpotLight
    const spot = new THREE.SpotLight(0xe8f5ff, 0, 12, Math.PI / 5, 0.65, 1.4);
    spot.position.set(headHit.x + 0.08, headHit.y, headHit.z);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(headHit.x + 5.2, 0.02, headHit.z * 1.1);
    fxRig.add(spotTarget);
    spot.target = spotTarget;
    lightFX.spotLights.push(spot);
    fxRig.add(spot);

    // Front Amber Turn Signal (hugged tightly to outer bumper intake)
    const fHazHit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(max.x + 1.5, bumperY, side * size.z * 0.34),
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(max.x - size.x * 0.04, bumperY, side * size.z * 0.34)
    );
    const frontBlink = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: amberGlowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    frontBlink.position.set(fHazHit.x + 0.04, fHazHit.y, fHazHit.z);
    frontBlink.scale.set(0.28, 0.28, 1);
    lightFX.hazardSprites.push(frontBlink);
    fxRig.add(frontBlink);

    // Rear Amber Turn Signal (hugged to outer tail corner)
    const rHazHit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(min.x - 1.5, rearY, side * size.z * 0.35),
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(min.x + size.x * 0.04, rearY, side * size.z * 0.35)
    );
    const rearBlink = frontBlink.clone();
    rearBlink.material = frontBlink.material.clone();
    rearBlink.position.set(rHazHit.x - 0.045, rHazHit.y, rHazHit.z);
    rearBlink.scale.set(0.3, 0.3, 1);
    lightFX.hazardSprites.push(rearBlink);
    fxRig.add(rearBlink);

    // Twin Rear Exhaust Backfire Flame Sprites
    const exHit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(min.x - 1.5, min.y + size.y * 0.17, side * size.z * 0.2),
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(min.x, min.y + size.y * 0.17, side * size.z * 0.2)
    );
    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flameTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flame.position.set(exHit.x - 0.12, exHit.y, exHit.z);
    flame.scale.set(0.38, 0.38, 1);
    lightFX.exhaustFlames.push(flame);
    fxRig.add(flame);
  });

  // 2. Surface-Hugging Curved Full-Width Crimson 992 Rear LED Lightbar
  const rearCurvePts = [-0.34, -0.18, 0, 0.18, 0.34].map((zFrac) => {
    const z = zFrac * size.z;
    const hit = snapSurfacePoint(
      targetModel,
      new THREE.Vector3(min.x - 1.5, rearY, z),
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(min.x + size.x * 0.02, rearY, z)
    );
    return new THREE.Vector3(hit.x - 0.025, hit.y, hit.z);
  });

  const rearCurve = new THREE.CatmullRomCurve3(rearCurvePts);
  lightFX.rearBar = new THREE.Mesh(
    new THREE.TubeGeometry(rearCurve, 32, 0.015, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xff1633, transparent: true, opacity: 0 })
  );
  fxRig.add(lightFX.rearBar);

  [rearCurvePts[0], rearCurvePts[2], rearCurvePts[4]].forEach((pt) => {
    const rGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: redGlowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    rGlow.position.set(pt.x - 0.03, pt.y, pt.z);
    rGlow.scale.set(0.55, 0.24, 1);
    lightFX.rearGlowSprites.push(rGlow);
    fxRig.add(rGlow);
  });

  lightFX.rearPointLight = new THREE.PointLight(0xff1433, 0, 5.2);
  lightFX.rearPointLight.position.set(rearCurvePts[2].x - 0.45, rearY - 0.08, 0);
  fxRig.add(lightFX.rearPointLight);

  lightFX.exhaustPointLight = new THREE.PointLight(0xff6b1a, 0, 4.5);
  lightFX.exhaustPointLight.position.set(min.x - 0.4, min.y + size.y * 0.2, 0);
  fxRig.add(lightFX.exhaustPointLight);

  // Restore carRig & holder transforms
  carRig.position.copy(savedRigPos);
  carRig.rotation.copy(savedRigRot);
  carModelHolder.position.copy(savedHoldPos);
  carModelHolder.rotation.copy(savedHoldRot);
  carRig.updateMatrixWorld(true);

  applyLightsVisuals();
}

/* --------------------------------------------------------------------------
   6. FALLBACK PROCEDURAL 911 (Displayed Until .GLB Finishes Loading)
   -------------------------------------------------------------------------- */
let paintMaterials = [];
let caliperMaterials = [];
let rimMaterials = [];
let windowMaterials = [];
let rollingWheels = [];
let allModelMaterials = [];
const originalMatStates = new Map();

// Rigged movable parts if the .glb exports separate door/hood/window meshes
const riggedParts = {
  bonnet: null,
  engine: null,
  ldoor: null,
  rdoor: null,
  windows: [],
};

function buildProcedural911() {
  const group = new THREE.Group();

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(state.paint.hex),
    metalness: 0.78,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  paintMaterials = [bodyPaint];

  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b0d12,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  windowMaterials = [darkGlass];

  const trimBlack = new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.4, roughness: 0.42 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(state.caliper.hex), metalness: 0.35, roughness: 0.24 });
  caliperMaterials = [caliperMat];
  const rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(state.rim.hex), metalness: 0.92, roughness: 0.18 });
  rimMaterials = [rimMat];

  const profile = new THREE.Shape();
  profile.moveTo(-2.12, 0.34);
  profile.lineTo(2.12, 0.31);
  profile.quadraticCurveTo(2.27, 0.42, 2.18, 0.62);
  profile.quadraticCurveTo(1.75, 0.78, 1.15, 0.84);
  profile.quadraticCurveTo(0.62, 1.18, 0.08, 1.26);
  profile.bezierCurveTo(-0.55, 1.29, -1.25, 1.08, -1.85, 0.86);
  profile.quadraticCurveTo(-2.18, 0.82, -2.2, 0.56);
  profile.lineTo(-2.12, 0.34);

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.48,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.13,
    bevelSegments: 8,
    curveSegments: 28,
  });
  bodyGeo.translate(0, 0, -0.74);
  group.add(new THREE.Mesh(bodyGeo, bodyPaint));

  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.12, 0.86);
  cabinShape.lineTo(0.88, 0.86);
  cabinShape.quadraticCurveTo(0.45, 1.16, 0.02, 1.21);
  cabinShape.bezierCurveTo(-0.48, 1.22, -0.88, 1.04, -1.12, 0.86);
  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.28,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  cabinGeo.translate(0, 0.01, -0.64);
  group.add(new THREE.Mesh(cabinGeo, darkGlass));

  const skirt = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.1, 1.66), trimBlack);
  skirt.position.set(0, 0.24, 0);
  group.add(skirt);

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151618, roughness: 0.78 });
  [
    [1.32, 0.37, 0.84],
    [1.32, 0.37, -0.84],
    [-1.32, 0.37, 0.86],
    [-1.32, 0.37, -0.86],
  ].forEach(([x, y, z]) => {
    const hub = new THREE.Group();
    hub.position.set(x, y, z);
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.21, 0.24), caliperMat);
    caliper.position.set(x > 0 ? -0.1 : 0.1, 0.04, z > 0 ? 0.05 : -0.05);
    hub.add(caliper);

    const spin = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.28, 32), tireMat);
    tire.rotation.x = Math.PI / 2;
    spin.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.295, 24), rimMat);
    rim.rotation.x = Math.PI / 2;
    spin.add(rim);
    rollingWheels.push(spin);
    hub.add(spin);
    group.add(hub);
  });

  allModelMaterials = [bodyPaint, darkGlass, trimBlack, caliperMat, rimMat, tireMat];
  allModelMaterials.forEach((m) =>
    originalMatStates.set(m, { transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite })
  );
  return group;
}

const fallbackCar = buildProcedural911();
carModelHolder.add(fallbackCar);
buildUniversalLightFX(fallbackCar);

/* --------------------------------------------------------------------------
   7. AERODYNAMIC RED STREAMLINES (Scene 4)
   -------------------------------------------------------------------------- */
const aeroGroup = new THREE.Group();
carRig.add(aeroGroup);
const aeroLineMaterials = [];

[-0.62, -0.32, 0, 0.32, 0.62].forEach((z, idx) => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.85, 0.32, z * 0.85),
    new THREE.Vector3(2.15, 0.68, z * 0.95),
    new THREE.Vector3(1.15, 0.92, z),
    new THREE.Vector3(0.05, 1.38 - Math.abs(z) * 0.12, z * 0.88),
    new THREE.Vector3(-1.35, 1.16 - Math.abs(z) * 0.08, z * 0.92),
    new THREE.Vector3(-2.65, 0.96, z * 1.05),
  ]);
  const mat = new THREE.MeshBasicMaterial({ color: 0xe31937, transparent: true, opacity: 0 });
  aeroLineMaterials.push(mat);
  aeroGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, idx === 2 ? 0.015 : 0.01, 8, false), mat));
});

const bumperArcMat = new THREE.MeshBasicMaterial({ color: 0xff1e3c, transparent: true, opacity: 0 });
aeroLineMaterials.push(bumperArcMat);
aeroGroup.add(
  new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.72, 0.36, -0.84),
        new THREE.Vector3(2.26, 0.42, -0.48),
        new THREE.Vector3(2.36, 0.44, 0),
        new THREE.Vector3(2.26, 0.42, 0.48),
        new THREE.Vector3(1.72, 0.36, 0.84),
      ]),
      48,
      0.022,
      8,
      false
    ),
    bumperArcMat
  )
);

/* --------------------------------------------------------------------------
   8. SMART .GLB LOADER + AUTO-RIGGING FOR SEPARATE DOORS / BONNET / WINDOWS
   -------------------------------------------------------------------------- */
let loadedGlbModel = null;

function orientModelNoseToPlusX(model) {
  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = rawBox.getSize(new THREE.Vector3());

  if (rawSize.z > rawSize.x) {
    model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
  }

  const box = new THREE.Box3().setFromObject(model);
  const minX = box.min.x;
  const maxX = box.max.x;
  const spanX = maxX - minX;

  let lowEndY = 0, lowEndCount = 0;
  let highEndY = 0, highEndCount = 0;
  const v = new THREE.Vector3();

  model.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return;
    const pos = child.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 250));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld);
      if (v.x > maxX - spanX * 0.2) {
        highEndY += v.y;
        highEndCount++;
      } else if (v.x < minX + spanX * 0.2) {
        lowEndY += v.y;
        lowEndCount++;
      }
    }
  });

  if (highEndCount > 0 && lowEndCount > 0 && highEndY / highEndCount > lowEndY / lowEndCount) {
    model.rotation.y += Math.PI;
    model.updateMatrixWorld(true);
  }
}

const EXCLUDE_PAINT = [
  'glass', 'window', 'windshield', 'tire', 'tyre', 'rubber', 'wheel', 'rim', 'alloy',
  'brake', 'disc', 'rotor', 'caliper', 'interior', 'seat', 'leather', 'dash', 'carpet',
  'steering', 'chrome', 'logo', 'badge', 'emblem', 'crest', 'lens', 'grille', 'grill',
  'vent', 'exhaust', 'pipe', 'plate', 'license', 'carbon', 'plastic', 'underside',
  'bottom', 'floor', 'shadow', 'mirror', 'trim', 'black',
];

const INCLUDE_PAINT = [
  'paint', 'body', 'carpaint', 'coat', 'exterior', 'chassis', 'shell', 'primary',
  'main', 'silver', 'hood', 'bumper', 'door', 'fender', 'car_color',
];

function wrapPivot(obj, worldPivot) {
  const parent = obj.parent;
  if (!parent) return null;
  const localPivot = parent.worldToLocal(worldPivot.clone());
  const pivot = new THREE.Group();
  pivot.position.copy(localPivot);
  parent.add(pivot);
  pivot.attach(obj);
  return pivot;
}

function classifyAndRigGlb(model) {
  // Run classification in clean canonical space (carRig = 0)
  const savedRigPos = carRig.position.clone();
  const savedRigRot = carRig.rotation.clone();
  carRig.position.set(0, 0, 0);
  carRig.rotation.set(0, 0, 0);
  carRig.updateMatrixWorld(true);

  const uniqueMats = new Set();
  const paintCandidates = new Map();
  const explicitPaint = new Set();
  const calipers = new Set();
  const rims = new Set();
  const winMats = new Set();
  const wheels = [];

  riggedParts.bonnet = null;
  riggedParts.engine = null;
  riggedParts.ldoor = null;
  riggedParts.rdoor = null;
  riggedParts.windows = [];

  const toRig = [];
  const mBox = new THREE.Box3();
  const mSize = new THREE.Vector3();
  const mCenter = new THREE.Vector3();

  model.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    const nodeName = (child.name || '').toLowerCase();

    if (
      (nodeName.includes('wheel') || nodeName.includes('rim') || nodeName.includes('tire') || nodeName.includes('tyre')) &&
      child.geometry
    ) {
      wheels.push(child);
    }

    mBox.setFromObject(child);
    mBox.getSize(mSize);
    mBox.getCenter(mCenter);
    const vol = Math.max(0.001, mSize.x * mSize.y * mSize.z);
    const verts = child.geometry?.attributes?.position?.count || 100;

    // Detect separate movable sub-parts (skip anything spanning > 65% of car length)
    if (mSize.x < 2.6) {
      if ((nodeName.includes('hood') || nodeName.includes('bonnet') || nodeName.includes('frunk')) && mCenter.x > 0.4) {
        toRig.push({ type: 'bonnet', obj: child, box: mBox.clone() });
      } else if (
        (nodeName.includes('trunk') || nodeName.includes('boot') || nodeName.includes('deck') || nodeName.includes('engine_cover')) &&
        mCenter.x < -0.4
      ) {
        toRig.push({ type: 'engine', obj: child, box: mBox.clone() });
      } else if (nodeName.includes('door') && !nodeName.includes('handle') && Math.abs(mCenter.z) > 0.35) {
        toRig.push({ type: mCenter.z > 0 ? 'ldoor' : 'rdoor', obj: child, box: mBox.clone() });
      } else if ((nodeName.includes('window') || nodeName.includes('doorglass')) && Math.abs(mCenter.z) > 0.45 && mSize.x < 1.8) {
        toRig.push({ type: 'window', obj: child, box: mBox.clone() });
      }
    }

    mats.forEach((mat) => {
      uniqueMats.add(mat);
      if (!originalMatStates.has(mat)) {
        originalMatStates.set(mat, {
          transparent: mat.transparent,
          opacity: mat.opacity,
          depthWrite: mat.depthWrite,
        });
      }
      mat.envMapIntensity = 1.2;

      const matName = (mat.name || '').toLowerCase();
      const key = `${nodeName} ${matName}`;

      if (key.includes('glass') || key.includes('window') || key.includes('windshield')) {
        winMats.add(mat);
        return;
      }
      if (key.includes('caliper') || (key.includes('brake') && !key.includes('disc') && !key.includes('rotor'))) {
        calipers.add(mat);
        return;
      }
      if (
        key.includes('rim') ||
        key.includes('alloy') ||
        key.includes('spoke') ||
        (key.includes('wheel') && !key.includes('tire') && !key.includes('tyre') && !key.includes('rubber'))
      ) {
        rims.add(mat);
        return;
      }

      const isExcluded = EXCLUDE_PAINT.some((w) => key.includes(w));
      const isTransparent = mat.transparent || mat.opacity < 0.92;
      if (isExcluded || isTransparent) return;

      if (INCLUDE_PAINT.some((w) => key.includes(w))) {
        explicitPaint.add(mat);
      }

      const lum = mat.color ? (mat.color.r + mat.color.g + mat.color.b) / 3 : 0.5;
      if (lum > 0.08) {
        const glossBonus = mat.roughness !== undefined && mat.roughness < 0.55 ? 2.5 : 1.0;
        paintCandidates.set(mat, (paintCandidates.get(mat) || 0) + vol * Math.sqrt(verts) * glossBonus);
      }
    });
  });

  // Wrap any detected separate panels into real 3D hinges
  toRig.forEach(({ type, obj, box }) => {
    const center = box.getCenter(new THREE.Vector3());
    if (type === 'bonnet' && !riggedParts.bonnet) {
      riggedParts.bonnet = wrapPivot(obj, new THREE.Vector3(box.min.x, box.max.y, center.z));
    } else if (type === 'engine' && !riggedParts.engine) {
      riggedParts.engine = wrapPivot(obj, new THREE.Vector3(box.max.x, box.max.y, center.z));
    } else if (type === 'ldoor' && !riggedParts.ldoor) {
      riggedParts.ldoor = wrapPivot(obj, new THREE.Vector3(box.max.x, center.y, box.max.z));
    } else if (type === 'rdoor' && !riggedParts.rdoor) {
      riggedParts.rdoor = wrapPivot(obj, new THREE.Vector3(box.max.x, center.y, box.min.z));
    } else if (type === 'window') {
      riggedParts.windows.push({ obj, closedY: obj.position.y });
    }
  });

  if (explicitPaint.size > 0) {
    paintMaterials = [...explicitPaint];
  } else if (paintCandidates.size > 0) {
    const sorted = [...paintCandidates.entries()].sort((a, b) => b[1] - a[1]);
    paintMaterials = [sorted[0][0]];
  }

  caliperMaterials = [...calipers];
  rimMaterials = [...rims];
  windowMaterials = [...winMats];
  allModelMaterials = [...uniqueMats];
  rollingWheels = wheels;

  carRig.position.copy(savedRigPos);
  carRig.rotation.copy(savedRigRot);
  carRig.updateMatrixWorld(true);
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('[https://www.gstatic.com/draco/versioned/decoders/1.5.7/](https://www.gstatic.com/draco/versioned/decoders/1.5.7/)');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

gltfLoader.load(
  MODEL_PATH,
  (gltf) => {
    const model = gltf.scene;
    loadedGlbModel = model;

    orientModelNoseToPlusX(model);

    // Normalize to 4.55m studio length & sit tires flush at Y = 0
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    model.scale.setScalar(4.55 / Math.max(size.x, size.y, size.z));
    model.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = scaledBox.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -scaledBox.min.y, -center.z);
    model.updateMatrixWorld(true);

    carModelHolder.remove(fallbackCar);
    carModelHolder.add(model);

    classifyAndRigGlb(model);
    buildUniversalLightFX(model);

    applyPaint(state.paint);
    applyCaliper(state.caliper);
    applyRim(state.rim);
  },
  undefined,
  () => {
    console.info('Fallback coupe active. Add assets/porsche-911.glb to load real model.');
  }
);

/* --------------------------------------------------------------------------
   9. INTERACTIVE OPEN PARTS (BONNET, ENGINE BAY/DICKY, DOORS, WINDOWS, X-RAY)
   -------------------------------------------------------------------------- */
function setXrayShell(enable) {
  state.xrayMode = enable;
  document.getElementById('part-xray-btn').classList.toggle('active', enable);

  // Reveal both detailed internal 3D bays when X-ray is active
  rearEngineGroup.visible = enable || state.openParts.engine;
  frontFrunkGroup.visible = enable || state.openParts.bonnet;

  gsap.to(engineBayLight, { intensity: rearEngineGroup.visible ? 4.5 : 0, duration: 0.45 });
  gsap.to(frunkBayLight, { intensity: frontFrunkGroup.visible ? 4.5 : 0, duration: 0.45 });

  paintMaterials.forEach((mat) => {
    const orig = originalMatStates.get(mat) || { transparent: false, opacity: 1, depthWrite: true };
    if (enable) {
      mat.transparent = true;
      mat.depthWrite = false;
      gsap.to(mat, { opacity: 0.22, duration: 0.5 });
    } else {
      gsap.to(mat, {
        opacity: orig.opacity,
        duration: 0.45,
        onComplete: () => {
          mat.transparent = orig.transparent;
          mat.depthWrite = orig.depthWrite;
          mat.needsUpdate = true;
        },
      });
    }
    mat.needsUpdate = true;
  });
}

function focusCameraScaled(posArr, targetArr, isInterior = false) {
  const s = isInterior ? 1.0 : getCamScale();
  controls.minDistance = isInterior ? 0.25 : 2.4;
  gsap.to(camera.position, {
    x: posArr[0] * s,
    y: posArr[1] * (isInterior ? 1 : Math.min(1.35, s)),
    z: posArr[2] * s,
    duration: 1.05,
    ease: 'power3.out',
  });
  gsap.to(controls.target, {
    x: targetArr[0],
    y: targetArr[1],
    z: targetArr[2],
    duration: 1.05,
    ease: 'power3.out',
  });
}

function togglePart(partKey) {
  const next = !state.openParts[partKey];
  state.openParts[partKey] = next;

  const btnMap = {
    bonnet: 'part-bonnet-btn',
    engine: 'part-engine-btn',
    ldoor: 'part-ldoor-btn',
    rdoor: 'part-rdoor-btn',
    windows: 'part-windows-btn',
  };
  document.getElementById(btnMap[partKey])?.classList.toggle('active', next);

  if (partKey === 'bonnet') {
    frontFrunkGroup.visible = next || state.xrayMode;
    gsap.to(frunkBayLight, { intensity: frontFrunkGroup.visible ? 4.5 : 0, duration: 0.4 });
    if (riggedParts.bonnet) {
      gsap.to(riggedParts.bonnet.rotation, { z: next ? 0.68 : 0, duration: 0.9, ease: 'power3.out' });
    } else {
      setXrayShell(next || state.openParts.engine);
    }
    if (next) {
      focusCameraScaled([2.85, 1.85, 1.85], [1.35, 0.55, 0]);
      openInfoCard(
        'FRONT BONNET / FRUNK',
        '132L Front Luggage Bay',
        'Because the 911 is rear-engined, the front bonnet houses a deep carpeted luggage bay, carbon strut brace, 12V battery, and service reservoirs.'
      );
      showToast('BONNET / FRUNK OPENED');
    } else {
      closeHotspotModal();
      showToast('BONNET CLOSED');
    }
  }

  if (partKey === 'engine') {
    rearEngineGroup.visible = next || state.xrayMode;
    gsap.to(engineBayLight, { intensity: rearEngineGroup.visible ? 5.0 : 0, duration: 0.4 });
    if (riggedParts.engine) {
      gsap.to(riggedParts.engine.rotation, { z: next ? -0.72 : 0, duration: 0.9, ease: 'power3.out' });
    } else {
      setXrayShell(next || state.openParts.bonnet);
    }
    if (next) {
      focusCameraScaled([-3.0, 1.9, 1.95], [-1.35, 0.6, 0]);
      openInfoCard(
        'REAR ENGINE BAY (DICKY)',
        '3.6L Twin-eTurbo Flat-Six T-Hybrid',
        'Hold REV in Drive & Cam to spin the dual engine bay cooling fans and fire the twin-eTurbo flat-six up to 8,400 RPM.'
      );
      showToast('ENGINE BAY OPENED — TRY REVING!');
    } else {
      closeHotspotModal();
      showToast('ENGINE BAY CLOSED');
    }
  }

  if (partKey === 'ldoor' || partKey === 'rdoor') {
    const isLeft = partKey === 'ldoor';
    const rig = isLeft ? riggedParts.ldoor : riggedParts.rdoor;
    if (rig) {
      gsap.to(rig.rotation, { y: next ? (isLeft ? -1.05 : 1.05) : 0, duration: 0.95, ease: 'power3.out' });
      if (next) focusCameraScaled([0.3, 1.15, isLeft ? 3.5 : -3.5], [0, 0.65, 0]);
      showToast(`${isLeft ? 'LEFT' : 'RIGHT'} DOOR ${next ? 'OPENED' : 'CLOSED'}`);
    } else {
      // Seamless Cockpit Cabin Inspection when doors are fused into a single .glb mesh
      if (next) {
        const zSide = isLeft ? 0.28 : -0.28;
        focusCameraScaled([-0.22, 0.94, zSide], [1.15, 0.78, zSide * 0.4], true);
        openInfoCard(
          `${isLeft ? 'DRIVER' : 'PASSENGER'} COCKPIT`,
          'Type 992 Interior Cabin',
          'Drag to look around inside the cabin. (Tip: this .glb has fused doors, so clicking a door steps you directly inside the cockpit.)'
        );
        showToast(`ENTERED ${isLeft ? 'DRIVER' : 'PASSENGER'} COCKPIT`);
      } else {
        focusCameraScaled(CAMERA_PRESETS.front.pos, CAMERA_PRESETS.front.target, false);
        closeHotspotModal();
        showToast('EXITED COCKPIT VIEW');
      }
    }
  }

  if (partKey === 'windows') {
    if (riggedParts.windows.length > 0) {
      riggedParts.windows.forEach((w) => {
        gsap.to(w.obj.position, { y: next ? w.closedY - 0.34 : w.closedY, duration: 0.85, ease: 'power2.inOut' });
      });
      showToast(next ? 'WINDOWS ROLLED DOWN' : 'WINDOWS ROLLED UP');
    } else {
      // Crystal-clear transparent glass mode so you can inspect the interior clearly
      windowMaterials.forEach((mat) => {
        const orig = originalMatStates.get(mat) || { transparent: true, opacity: 0.85, depthWrite: true };
        if (next) {
          mat.transparent = true;
          gsap.to(mat, { opacity: 0.14, duration: 0.5 });
        } else {
          gsap.to(mat, {
            opacity: orig.opacity,
            duration: 0.5,
            onComplete: () => {
              mat.transparent = orig.transparent;
              mat.needsUpdate = true;
            },
          });
        }
        mat.needsUpdate = true;
      });
      showToast(next ? 'WINDOWS: OPEN / CLEAR VIEW' : 'WINDOWS: CLOSED / TINTED');
    }
  }
}

function closeAllParts() {
  Object.keys(state.openParts).forEach((k) => {
    if (state.openParts[k]) togglePart(k);
  });
  if (state.xrayMode) setXrayShell(false);
  focusCameraScaled(CAMERA_PRESETS.front.pos, CAMERA_PRESETS.front.target, false);
  closeHotspotModal();
  showToast('ALL PANELS CLOSED');
}

document.getElementById('part-bonnet-btn').addEventListener('click', () => togglePart('bonnet'));
document.getElementById('part-engine-btn').addEventListener('click', () => togglePart('engine'));
document.getElementById('part-ldoor-btn').addEventListener('click', () => togglePart('ldoor'));
document.getElementById('part-rdoor-btn').addEventListener('click', () => togglePart('rdoor'));
document.getElementById('part-windows-btn').addEventListener('click', () => togglePart('windows'));
document.getElementById('part-xray-btn').addEventListener('click', () => {
  setXrayShell(!state.xrayMode);
  showToast(state.xrayMode ? 'X-RAY CUTAWAY: ENGINE & FRUNK VISIBLE' : 'X-RAY CUTAWAY: OFF');
});
document.getElementById('part-closeall-btn').addEventListener('click', closeAllParts);

/* --------------------------------------------------------------------------
   10. DIRECT CLICK / TAP ON THE 3D CAR (DISTINGUISHES TAP VS ORBIT DRAG)
   -------------------------------------------------------------------------- */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0, time: 0 };

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY, time: performance.now() };
});

canvas.addEventListener('pointerup', (e) => {
  if (!state.orbitMode) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  const elapsed = performance.now() - downPos.time;
  if (dist > 8 || elapsed > 360) return; // Ignore drags/long-presses

  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const activeCar = loadedGlbModel || fallbackCar;
  const hits = raycaster.intersectObject(activeCar, true);
  if (hits.length === 0) return;

  // Mode A: Paint Material Eyedropper
  if (state.pickingPaint) {
    const clickedMat = Array.isArray(hits[0].object.material)
      ? hits[0].object.material[0]
      : hits[0].object.material;
    if (clickedMat) {
      paintMaterials = [clickedMat];
      applyPaint(state.paint);
      showToast(`PAINT LOCKED TO: ${clickedMat.name || hits[0].object.name || 'BODY'}`);
    }
    state.pickingPaint = false;
    document.body.classList.remove('picking-paint');
    document.getElementById('pick-paint-btn').classList.remove('alert-active');
    return;
  }

  // Mode B: Direct Click-to-Open Car Zone (Bonnet, Engine Bay, Doors, Windows)
  const localPt = carModelHolder.worldToLocal(hits[0].point.clone());
  if (localPt.x > 0.78) {
    togglePart('bonnet');
  } else if (localPt.x < -0.78) {
    togglePart('engine');
  } else if (localPt.y > 0.76 && Math.abs(localPt.z) > 0.42) {
    togglePart('windows');
  } else if (localPt.z > 0.35) {
    togglePart('ldoor');
  } else if (localPt.z < -0.35) {
    togglePart('rdoor');
  }
});

/* --------------------------------------------------------------------------
   11. CONFIGURATOR ACTIONS (PAINT, FINISH, LIGHTS, STAGES, STANCE)
   -------------------------------------------------------------------------- */
function applyPaint(paint) {
  state.paint = paint;
  const finish = FINISHES[state.finishKey];
  document.getElementById('active-paint-name').textContent = paint.name;
  document.getElementById('summary-paint').textContent = paint.name;
  document.getElementById('summary-finish').textContent = finish.label;

  paintMaterials.forEach((mat) => {
    if (mat.color) mat.color.set(paint.hex);
    if ('metalness' in mat) mat.metalness = finish.metalness;
    if ('roughness' in mat) mat.roughness = finish.roughness;
    if ('clearcoat' in mat) {
      mat.clearcoat = finish.clearcoat;
      mat.clearcoatRoughness = finish.clearcoatRoughness;
    }
    mat.needsUpdate = true;
  });
}

function applyCaliper(cal) {
  state.caliper = cal;
  document.getElementById('summary-caliper').textContent = cal.name;
  caliperMaterials.forEach((mat) => mat.color?.set(cal.hex));
}

function applyRim(rim) {
  state.rim = rim;
  rimMaterials.forEach((mat) => {
    mat.color?.set(rim.hex);
    if ('metalness' in mat) mat.metalness = rim.metalness;
    if ('roughness' in mat) mat.roughness = rim.roughness;
  });
}

function applyLightsVisuals() {
  const mode = state.lightsMode; // 0 = OFF, 1 = DRL, 2 = HIGH BEAMS
  const btn = document.getElementById('lights-toggle');
  btn.textContent = ['LIGHTS: OFF', 'LIGHTS: DRL', 'LIGHTS: HIGH'][mode];
  btn.classList.toggle('active', mode > 0);

  const isDarkStage = state.stageIndex !== 0;

  lightFX.drlSprites.forEach((s) => {
    gsap.to(s.material, { opacity: mode === 0 ? 0 : mode === 1 ? 0.9 : 1.0, duration: 0.35 });
    const sc = mode === 2 ? 0.56 : 0.36;
    gsap.to(s.scale, { x: sc, y: sc, duration: 0.35 });
  });

  lightFX.bumperDrlBars.forEach((b) => {
    gsap.to(b.material, { opacity: mode > 0 ? 0.95 : 0, duration: 0.3 });
  });

  lightFX.beamCones.forEach((c) => {
    gsap.to(c.material, {
      opacity: mode === 2 ? (isDarkStage ? 0.22 : 0.09) : 0,
      duration: 0.4,
    });
  });

  lightFX.spotLights.forEach((sp) => {
    gsap.to(sp, {
      intensity: mode === 2 ? (isDarkStage ? 16 : 5) : mode === 1 ? 1.2 : 0,
      duration: 0.4,
    });
  });

  if (lightFX.rearBar) {
    gsap.to(lightFX.rearBar.material, { opacity: mode > 0 ? 0.96 : 0, duration: 0.35 });
  }
  lightFX.rearGlowSprites.forEach((g) => {
    gsap.to(g.material, { opacity: mode > 0 ? (isDarkStage ? 0.92 : 0.55) : 0, duration: 0.35 });
  });
  if (lightFX.rearPointLight) {
    gsap.to(lightFX.rearPointLight, {
      intensity: mode > 0 ? (isDarkStage ? 7.0 : 1.8) : 0,
      duration: 0.35,
    });
  }
}

// Paint Swatches
const paintRow = document.getElementById('paint-swatches');
const ptsPickerLabel = paintRow.querySelector('.pts-picker');
PAINTS.forEach((p, idx) => {
  const btn = document.createElement('button');
  btn.className = `swatch-btn ${idx === 0 ? 'active' : ''}`;
  btn.style.background = p.hex;
  btn.title = p.name;
  btn.addEventListener('click', () => {
    paintRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyPaint(p);
  });
  paintRow.insertBefore(btn, ptsPickerLabel);
});

document.getElementById('custom-paint-picker').addEventListener('input', (e) => {
  paintRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
  applyPaint({ name: `PTS ${e.target.value.toUpperCase()}`, hex: e.target.value });
});

const finishBtns = document.querySelectorAll('#finish-presets .chip-btn');
finishBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    finishBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.finishKey = btn.dataset.finish;
    applyPaint(state.paint);
    showToast(`FINISH: ${FINISHES[state.finishKey].label.toUpperCase()}`);
  });
});

document.getElementById('pick-paint-btn').addEventListener('click', () => {
  state.pickingPaint = !state.pickingPaint;
  document.body.classList.toggle('picking-paint', state.pickingPaint);
  document.getElementById('pick-paint-btn').classList.toggle('alert-active', state.pickingPaint);
  if (state.pickingPaint) showToast('TAP DIRECTLY ON THE CAR HOOD OR FENDER');
});

const calRow = document.getElementById('caliper-swatches');
CALIPERS.forEach((c, idx) => {
  const btn = document.createElement('button');
  btn.className = `swatch-btn ${idx === 0 ? 'active' : ''}`;
  btn.style.background = c.hex;
  btn.title = c.name;
  btn.addEventListener('click', () => {
    calRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyCaliper(c);
  });
  calRow.appendChild(btn);
});

const rimRow = document.getElementById('rim-swatches');
RIMS.forEach((r, idx) => {
  const btn = document.createElement('button');
  btn.className = `swatch-btn ${idx === 0 ? 'active' : ''}`;
  btn.style.background = r.hex;
  btn.title = r.name;
  btn.addEventListener('click', () => {
    rimRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyRim(r);
  });
  rimRow.appendChild(btn);
});

// Showroom Stage Switcher
const stageToggle = document.getElementById('stage-toggle');
const stageLabel = document.getElementById('stage-label');
function setStage(idx) {
  state.stageIndex = idx % STAGES.length;
  const st = STAGES[state.stageIndex];
  document.body.classList.remove('stage-midnight', 'stage-sunset', 'stage-neon');
  if (st.bodyClass) document.body.classList.add(st.bodyClass);
  stageLabel.textContent = st.label;

  keyLight.color.setHex(st.key.color);
  rimLightA.color.setHex(st.rimA.color);
  rimLightB.color.setHex(st.rimB.color);

  gsap.to(keyLight, { intensity: st.key.intensity, duration: 0.7 });
  gsap.to(rimLightA, { intensity: st.rimA.intensity, duration: 0.7 });
  gsap.to(rimLightB, { intensity: st.rimB.intensity, duration: 0.7 });
  gsap.to(scene, { environmentIntensity: st.env, duration: 0.7 });
  gsap.to(renderer, { toneMappingExposure: st.exposure, duration: 0.7 });

  if (state.stageIndex > 0 && state.lightsMode === 0) state.lightsMode = 2;
  applyLightsVisuals();
  showToast(`STAGE: ${st.label}`);
}
stageToggle.addEventListener('click', () => setStage(state.stageIndex + 1));

// Lights, Hazards, Stance, Dyno, Wireframe, Cinema, Pins, Flip
document.getElementById('lights-toggle').addEventListener('click', () => {
  state.lightsMode = (state.lightsMode + 1) % 3;
  applyLightsVisuals();
});

const hazardsBtn = document.getElementById('hazards-toggle');
hazardsBtn.addEventListener('click', () => {
  state.hazardsOn = !state.hazardsOn;
  hazardsBtn.classList.toggle('alert-active', state.hazardsOn);
  hazardsBtn.textContent = state.hazardsOn ? 'HAZARDS: ON' : 'HAZARDS: OFF';
  if (!state.hazardsOn) lightFX.hazardSprites.forEach((s) => (s.material.opacity = 0));
});

const stanceBtn = document.getElementById('stance-toggle');
stanceBtn.addEventListener('click', () => {
  state.stanceIndex = (state.stanceIndex + 1) % STANCES.length;
  const st = STANCES[state.stanceIndex];
  stanceBtn.textContent = st.label;
  stanceBtn.classList.toggle('active', state.stanceIndex !== 0);
  document.getElementById('summary-stance').textContent = st.summary;
  showToast(`PASM: ${st.summary.toUpperCase()}`);
});

const dynoBtn = document.getElementById('dyno-toggle');
dynoBtn.addEventListener('click', () => {
  state.dynoSpin = !state.dynoSpin;
  dynoBtn.classList.toggle('active', state.dynoSpin);
  dynoBtn.textContent = state.dynoSpin ? 'DYNO: ON' : 'DYNO: OFF';
  gsap.to(dynoGrid.material, { opacity: state.dynoSpin ? 0.34 : 0, duration: 0.5 });
  gsap.to(speedStreakMat, { opacity: state.dynoSpin ? 0.45 : 0, duration: 0.5 });
});

const wireframeBtn = document.getElementById('wireframe-toggle');
wireframeBtn.addEventListener('click', () => {
  state.wireframe = !state.wireframe;
  wireframeBtn.classList.toggle('active', state.wireframe);
  allModelMaterials.forEach((mat) => {
    if ('wireframe' in mat) mat.wireframe = state.wireframe;
  });
  showToast(state.wireframe ? 'CAD WIREFRAME: ON' : 'CAD WIREFRAME: OFF');
});

const cinemaBtn = document.getElementById('cinema-toggle');
cinemaBtn.addEventListener('click', () => {
  state.autoCinema = !state.autoCinema;
  cinemaBtn.classList.toggle('active', state.autoCinema);
  controls.autoRotate = state.autoCinema;
});

const hotspotsBtn = document.getElementById('hotspots-toggle');
hotspotsBtn.addEventListener('click', () => {
  state.showHotspots = !state.showHotspots;
  hotspotsBtn.classList.toggle('active', state.showHotspots);
  hotspotsBtn.textContent = state.showHotspots ? '3D PINS: ON' : '3D PINS: OFF';
  if (!state.showHotspots) closeHotspotModal();
});

document.getElementById('flip-car-btn').addEventListener('click', () => {
  if (loadedGlbModel) {
    loadedGlbModel.rotation.y += Math.PI;
    buildUniversalLightFX(loadedGlbModel);
    showToast('CAR FLIPPED 180° & LIGHTS RE-SNAPPED');
  }
});

const presetBtns = document.querySelectorAll('#cam-presets .chip-btn');
presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    presetBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = CAMERA_PRESETS[btn.dataset.cam];
    if (!p) return;
    focusCameraScaled(p.pos, p.target, Boolean(p.interior));
  });
});

document.getElementById('snapshot-btn').addEventListener('click', () => {
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');
  const st = STAGES[state.stageIndex];
  const grad = ctx.createRadialGradient(
    out.width * 0.5, out.height * 0.42, out.width * 0.05,
    out.width * 0.5, out.height * 0.5, out.width * 0.65
  );
  grad.addColorStop(0, st.bgGrad[0]);
  grad.addColorStop(1, st.bgGrad[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0);

  const link = document.createElement('a');
  link.download = `porsche-911-${state.paint.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
  showToast('SNAPSHOT SAVED');
});

document.getElementById('download-spec-btn').addEventListener('click', () => {
  const txt = [
    'TYPE 992 — 911 TURBO S T-HYBRID DEMO SPECIFICATION',
    '--------------------------------------------------',
    `Exterior Paint : ${state.paint.name}`,
    `Paint Finish   : ${FINISHES[state.finishKey].label}`,
    `Brake Calipers : ${state.caliper.name}`,
    `Wheel Rims     : ${state.rim.name}`,
    `PASM Stance    : ${STANCES[state.stanceIndex].summary}`,
    `Showroom Stage : ${STAGES[state.stageIndex].label}`,
    'Powertrain     : 3.6L Twin-eTurbo Flat-Six T-Hybrid (711 PS / 800 Nm)',
  ].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
  a.download = 'porsche-992-spec.txt';
  a.click();
});

window.addEventListener('keydown', (e) => {
  if (!state.orbitMode || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'l') document.getElementById('lights-toggle').click();
  if (k === 'h') hazardsBtn.click();
  if (k === 'w') wireframeBtn.click();
  if (k === 'r') cinemaBtn.click();
  if (e.code === 'Space') {
    e.preventDefault();
    startRev();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') stopRev();
});

/* --------------------------------------------------------------------------
   12. 360° STUDIO MODE ENTER / EXIT
   -------------------------------------------------------------------------- */
const orbitToggleBtn = document.getElementById('orbit-toggle');
const orbitLabel = document.getElementById('orbit-label');
let savedScrollCam = null;

function setOrbitMode(enable) {
  if (state.orbitMode === enable) return;
  state.orbitMode = enable;
  document.body.classList.toggle('orbit-active', enable);
  orbitLabel.textContent = enable ? 'EXIT 360°' : '360° STUDIO';

  if (enable) {
    lenis.stop();
    savedScrollCam = {
      camPos: camera.position.clone(),
      target: camTarget.clone(),
      carPos: carRig.position.clone(),
      carRotY: carRig.rotation.y,
    };
    gsap.to(carRig.position, { x: 0, y: 0, z: 0, duration: 0.85, ease: 'power3.out' });
    gsap.to(carRig.rotation, { y: 0, duration: 0.85, ease: 'power3.out' });
    focusCameraScaled(CAMERA_PRESETS.front.pos, CAMERA_PRESETS.front.target, false);
    controls.enabled = true;
    showToast('DRAG TO ORBIT · TAP BONNET, DOORS OR ENGINE TO OPEN');
  } else {
    controls.enabled = false;
    controls.autoRotate = false;
    state.autoCinema = false;
    cinemaBtn.classList.remove('active');
    if (state.xrayMode) setXrayShell(false);
    closeHotspotModal();
    if (savedScrollCam) {
      gsap.to(carRig.position, {
        x: savedScrollCam.carPos.x,
        y: savedScrollCam.carPos.y,
        z: savedScrollCam.carPos.z,
        duration: 0.8,
        ease: 'power2.inOut',
      });
      gsap.to(carRig.rotation, { y: savedScrollCam.carRotY, duration: 0.8, ease: 'power2.inOut' });
      gsap.to(camera.position, {
        x: savedScrollCam.camPos.x,
        y: savedScrollCam.camPos.y,
        z: savedScrollCam.camPos.z,
        duration: 0.8,
        ease: 'power2.inOut',
        onComplete: () => lenis.start(),
      });
    } else {
      lenis.start();
    }
  }
}

orbitToggleBtn.addEventListener('click', () => setOrbitMode(!state.orbitMode));
document.getElementById('explore-btn').addEventListener('click', () => setOrbitMode(true));
document.getElementById('open-studio-btn').addEventListener('click', () => setOrbitMode(true));

/* --------------------------------------------------------------------------
   13. INTERACTIVE 3D HOTSPOTS
   -------------------------------------------------------------------------- */
const hotspotLayer = document.getElementById('hotspot-layer');
const hotspotPins = [];

HOTSPOTS.forEach((h) => {
  const pin = document.createElement('button');
  pin.className = 'hotspot-pin';
  pin.textContent = h.id;
  pin.addEventListener('click', () => {
    hotspotPins.forEach((p) => p.el.classList.remove('selected'));
    pin.classList.add('selected');
    openInfoCard(h.tag, h.title, h.desc);
    if (state.orbitMode) {
      focusCameraScaled([h.camOffset.x, h.camOffset.y, h.camOffset.z], [h.pos.x, h.pos.y, h.pos.z]);
    }
  });
  hotspotLayer.appendChild(pin);
  hotspotPins.push({ data: h, el: pin });
});

const tempVec = new THREE.Vector3();
function updateHotspots() {
  const visible = state.orbitMode && state.showHotspots;
  hotspotLayer.style.display = visible ? 'block' : 'none';
  if (!visible) return;
  carModelHolder.updateMatrixWorld();
  for (const item of hotspotPins) {
    tempVec.copy(item.data.pos).applyMatrix4(carModelHolder.matrixWorld).project(camera);
    const inFront = tempVec.z < 1;
    item.el.style.opacity = inFront ? '1' : '0';
    item.el.style.pointerEvents = inFront ? 'auto' : 'none';
    const x = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;
    item.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
}

/* --------------------------------------------------------------------------
   14. FLAT-SIX ENGINE REV SYNTH + EXHAUST BACKFIRE POP
   -------------------------------------------------------------------------- */
let audioCtx = null, osc1 = null, osc2 = null, subOsc = null, engineFilter = null, engineGain = null;

function initAudio() {
  if (audioCtx) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();

  osc1 = audioCtx.createOscillator();
  osc2 = audioCtx.createOscillator();
  subOsc = audioCtx.createOscillator();
  engineFilter = audioCtx.createBiquadFilter();
  engineGain = audioCtx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'triangle';
  subOsc.type = 'sawtooth';
  engineFilter.type = 'lowpass';
  engineFilter.frequency.value = 180;
  engineFilter.Q.value = 3.5;
  engineGain.gain.value = 0.0001;

  osc1.connect(engineFilter);
  osc2.connect(engineFilter);
  subOsc.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(audioCtx.destination);

  osc1.start();
  osc2.start();
  subOsc.start();
}

function playBackfirePop() {
  if (!audioCtx) return;
  const bufSize = audioCtx.sampleRate * 0.14;
  const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.18));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filt = audioCtx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.frequency.value = 240;
  const g = audioCtx.createGain();
  g.gain.value = 0.25;
  src.connect(filt).connect(g).connect(audioCtx.destination);
  src.start();
}

const revBtn = document.getElementById('rev-btn');
const rpmFill = document.getElementById('rpm-fill');
const rpmReadout = document.getElementById('rpm-readout');

function startRev() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  state.revving = true;
  revBtn.classList.add('revving');
  engineGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.07);
}

function stopRev() {
  if (!state.revving) return;
  state.revving = false;
  revBtn.classList.remove('revving');
  if (state.rpm > 4500) {
    state.backfireTimer = 0.35;
    playBackfirePop();
  }
  if (audioCtx && engineGain) {
    engineGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.35);
  }
}

revBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  startRev();
});
window.addEventListener('pointerup', stopRev);
window.addEventListener('pointercancel', stopRev);

/* --------------------------------------------------------------------------
   15. WIND TUNNEL SLIDER & RESPONSIVE SCROLL CHOREOGRAPHY
   -------------------------------------------------------------------------- */
document.getElementById('aero-speed-slider').addEventListener('input', (e) => {
  const kmh = Number(e.target.value);
  state.windSpeedKmh = kmh;
  document.getElementById('aero-speed-val').textContent = kmh;
  document.getElementById('aero-downforce-val').textContent = Math.round(181 * Math.pow(kmh / 260, 2));
  document.getElementById('aero-bar-fill').style.width = `${Math.min(100, Math.round((kmh / 322) * 100))}%`;
  document.getElementById('aero-wing-status').textContent = kmh >= 200 ? 'PERFORMANCE' : kmh >= 130 ? 'SPEED' : 'ECO';
});

carRig.rotation.y = -0.58;
carRig.position.set(0.05, -0.05, 0);

window.addEventListener('load', () => {
  const introTl = gsap.timeline({ delay: 0.3 });
  introTl
    .to(renderer, { toneMappingExposure: 1.12, duration: 1.65, ease: 'power2.inOut' })
    .call(() => document.body.classList.remove('intro-dark'), null, 0.25)
    .to('.giant-numeral', { opacity: 1, duration: 1.05, ease: 'power2.out' }, 0.6)
    .to('.hero-headline h1', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.85)
    .to('#explore-btn', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 1.0);
});

const mobileScroll = window.innerWidth < 820;
const zMult = getCamScale();

const masterTl = gsap.timeline({
  scrollTrigger: {
    trigger: 'main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.1,
  },
});

masterTl
  .to('.giant-numeral', { opacity: 0, y: -60, duration: 0.45, ease: 'power1.in' }, 0)
  .to(carRig.rotation, { y: 0.0, duration: 1, ease: 'power2.inOut' }, 0)
  .to(carRig.position, { x: mobileScroll ? 0 : 1.05, y: mobileScroll ? -0.15 : -0.05, z: 0.1, duration: 1, ease: 'power2.inOut' }, 0)
  .to(camera.position, { x: 0.1, y: 1.05 * Math.min(1.25, zMult), z: 6.0 * zMult, duration: 1, ease: 'power2.inOut' }, 0)
  .to(camTarget, { x: mobileScroll ? 0 : 0.15, y: 0.52, z: 0, duration: 1 }, 0);

masterTl
  .to(carRig.rotation, { y: -0.68, duration: 1, ease: 'power2.inOut' }, 1)
  .to(carRig.position, { x: 0, y: 0.25, z: 0.25, duration: 1, ease: 'power2.inOut' }, 1)
  .to(camera.position, { x: -0.2, y: 1.22, z: 5.7 * zMult, duration: 1, ease: 'power2.inOut' }, 1)
  .to(camTarget, { x: 0, y: 0.35, z: 0, duration: 1 }, 1);

masterTl
  .to(carRig.rotation, { y: -0.42, duration: 1.1, ease: 'power2.inOut' }, 2)
  .to(carRig.position, { x: mobileScroll ? 0 : 0.65, y: 0, z: 0.1, duration: 1.1, ease: 'power2.inOut' }, 2)
  .to(camera.position, { x: -0.6, y: 4.5, z: 4.2 * zMult, duration: 1.1, ease: 'power2.inOut' }, 2)
  .to(camTarget, { x: mobileScroll ? 0 : 0.25, y: 0.2, z: 0, duration: 1.1 }, 2)
  .to(state, { aeroScrollOpacity: 0.92, duration: 0.6, ease: 'power1.inOut' }, 2.3)
  .to('#wind-canvas', { opacity: 0.85, duration: 0.6, ease: 'power1.inOut' }, 2.3);

masterTl
  .to(state, { aeroScrollOpacity: 0, duration: 0.45 }, 3.1)
  .to('#wind-canvas', { opacity: 0, duration: 0.45 }, 3.1)
  .to(carRig.rotation, { y: -2.45, duration: 1.0, ease: 'power2.inOut' }, 3.1)
  .to(carRig.position, { x: mobileScroll ? 0 : 1.1, y: -0.05, z: 0.1, duration: 1.0, ease: 'power2.inOut' }, 3.1)
  .to(camera.position, { x: 0.2, y: 1.18, z: 5.6 * zMult, duration: 1.0, ease: 'power2.inOut' }, 3.1)
  .to(camTarget, { x: mobileScroll ? 0 : 0.2, y: 0.45, z: 0, duration: 1.0 }, 3.1);

let countersPlayed = false;
ScrollTrigger.create({
  trigger: '#performance',
  start: 'top 65%',
  onEnter: () => {
    if (countersPlayed) return;
    countersPlayed = true;
    document.querySelectorAll('.counter').forEach((el) => {
      const target = parseFloat(el.dataset.target);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const proxy = { val: 0 };
      gsap.to(proxy, {
        val: target,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = proxy.val.toFixed(decimals);
        },
      });
    });
  },
});

/* --------------------------------------------------------------------------
   16. 2D WIND STREAMLINES & MAIN 60FPS ANIMATION LOOP
   -------------------------------------------------------------------------- */
const windCanvas = document.getElementById('wind-canvas');
const wCtx = windCanvas.getContext('2d');
let streaks = [];

function initWind() {
  windCanvas.width = window.innerWidth;
  windCanvas.height = window.innerHeight;
  streaks = Array.from({ length: isTouchDevice ? 28 : 46 }, () => ({
    x: Math.random() * windCanvas.width,
    y: Math.random() * windCanvas.height,
    len: 75 + Math.random() * 140,
    speed: 2 + Math.random() * 3.5,
    alpha: 0.08 + Math.random() * 0.16,
  }));
}
initWind();

function drawWind() {
  wCtx.clearRect(0, 0, windCanvas.width, windCanvas.height);
  if (state.aeroScrollOpacity > 0.02 && !state.orbitMode) {
    const mult = state.windSpeedKmh / 180;
    wCtx.lineWidth = 1;
    const lightLines = state.stageIndex !== 0;
    for (const s of streaks) {
      s.x -= s.speed * mult;
      s.y -= s.speed * 0.28 * mult;
      if (s.x < -s.len || s.y < -s.len) {
        s.x = windCanvas.width + Math.random() * 200;
        s.y = Math.random() * (windCanvas.height + 200);
      }
      wCtx.strokeStyle = lightLines
        ? `rgba(255, 255, 255, ${s.alpha * 1.25})`
        : `rgba(17, 18, 20, ${s.alpha})`;
      wCtx.beginPath();
      wCtx.moveTo(s.x, s.y);
      wCtx.lineTo(s.x + s.len, s.y + s.len * 0.28);
      wCtx.stroke();
    }
  }
}

const mouse = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.24;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.14;
});

let lastTime = performance.now();

function animate(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTime) * 0.001);
  lastTime = nowMs;
  const t = nowMs * 0.001;

  // Engine RPM + Harmonics + Cooling Fans
  const targetRpm = state.revving ? 8400 : 900;
  state.rpm += (targetRpm - state.rpm) * (state.revving ? 0.075 : 0.045);
  rpmFill.style.width = `${((state.rpm - 800) / 7600) * 100}%`;
  rpmReadout.textContent = `${Math.round(state.rpm).toString().padStart(4, '0')} RPM`;

  const fanSpeed = 0.04 + (state.rpm / 8400) * 0.45;
  for (const fan of engineCoolingFans) fan.rotation.y += fanSpeed;

  if (audioCtx && osc1 && state.rpm > 920) {
    const baseHz = 32 + (state.rpm / 8400) * 185;
    osc1.frequency.setTargetAtTime(baseHz, audioCtx.currentTime, 0.03);
    osc2.frequency.setTargetAtTime(baseHz * 1.5, audioCtx.currentTime, 0.03);
    subOsc.frequency.setTargetAtTime(baseHz * 0.5, audioCtx.currentTime, 0.03);
    engineFilter.frequency.setTargetAtTime(160 + (state.rpm / 8400) * 1850, audioCtx.currentTime, 0.04);
  }

  // Suspension Stance + High-RPM Vibration
  const st = STANCES[state.stanceIndex];
  const vibe = state.revving ? Math.sin(t * 95) * 0.004 : 0;
  carModelHolder.position.y += (st.yOffset + vibe - carModelHolder.position.y) * 0.1;
  carModelHolder.rotation.z += (st.pitch - carModelHolder.rotation.z) * 0.1;

  // Exhaust Backfire Flame Pop
  if (state.backfireTimer > 0) {
    state.backfireTimer = Math.max(0, state.backfireTimer - dt);
    const flicker = (Math.sin(t * 75) > -0.2 ? 1 : 0.25) * (state.backfireTimer / 0.35);
    lightFX.exhaustFlames.forEach((f) => {
      f.material.opacity = flicker;
      const sc = 0.32 + flicker * 0.3;
      f.scale.set(sc, sc, 1);
    });
    if (lightFX.exhaustPointLight) lightFX.exhaustPointLight.intensity = flicker * 14;
  } else {
    lightFX.exhaustFlames.forEach((f) => (f.material.opacity = 0));
    if (lightFX.exhaustPointLight) lightFX.exhaustPointLight.intensity = 0;
  }

  // Hazard Turn Signals Rhythm
  if (state.hazardsOn) {
    const blink = Math.sin(t * 7.5) > 0 ? 0.95 : 0;
    lightFX.hazardSprites.forEach((s) => (s.material.opacity = blink));
  }

  // Dyno Mode
  if (state.dynoSpin || state.revving) {
    const wheelSpeed = state.dynoSpin ? 0.22 : (state.rpm / 8400) * 0.16;
    for (const w of rollingWheels) w.rotation.z -= wheelSpeed;
  }
  if (state.dynoSpin) {
    dynoGrid.position.x = ((t * 5.2) % 1.2) - 0.6;
    for (const item of speedStreakMeshes) {
      item.mesh.position.x -= item.speed;
      if (item.mesh.position.x < -5.5) item.mesh.position.x = 5.5;
    }
  }

  // Aero Streamlines Pulse
  const speedBoost = 0.65 + (state.windSpeedKmh / 322) * 0.35;
  const pulse = (0.72 + Math.sin(t * (2.6 + state.windSpeedKmh / 120)) * 0.28) * speedBoost;
  const aeroVis = state.orbitMode ? 0 : state.aeroScrollOpacity;
  for (const mat of aeroLineMaterials) mat.opacity = aeroVis * pulse;

  // Camera
  if (state.orbitMode) {
    controls.update();
  } else {
    mouse.smoothX += (mouse.x - mouse.smoothX) * 0.05;
    mouse.smoothY += (mouse.y - mouse.smoothY) * 0.05;
    camera.lookAt(
      camTarget.x + mouse.smoothX * 0.4,
      camTarget.y - mouse.smoothY * 0.3,
      camTarget.z
    );
  }

  updateHotspots();
  drawWind();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

/* --------------------------------------------------------------------------
   17. RESIZE / ORIENTATION CHANGE HANDLER (PHONES, TABLETS, DESKTOP)
   -------------------------------------------------------------------------- */
window.addEventListener('resize', () => {
  camera.fov = window.innerWidth < 768 ? 42 : 34;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouchDevice ? 1.75 : 2));
  initWind();
  ScrollTrigger.refresh();
});