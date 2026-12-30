/**
 * The hero avatar: a stylised, toon-shaded figure built from simple shapes, so there is
 * no model file to download. Each page section has a pose; the figure blends between them.
 * Loaded only by assets/js/avatar.js, and only on devices that can afford it.
 *
 * To use a real avatar later (e.g. a GLB from Avaturn or VRoid), keep this file's
 * interface (setPose, setTurn, setPointer, resize, start, stop) and swap buildFigure().
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshToonMaterial, MeshBasicMaterial,
  SphereGeometry, CapsuleGeometry, BoxGeometry, CylinderGeometry, TorusGeometry, CircleGeometry,
  DataTexture, RedFormat, NearestFilter, HemisphereLight, DirectionalLight, BackSide, Color
} from '../vendor/three-avatar.min.js';

// Three bands of light: the flat, drawn look.
function toonRamp() {
  const ramp = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

const OUTLINE = new MeshBasicMaterial({ color: 0x0b0d0c, side: BackSide });

/** A mesh with a drawn outline (an inverted, slightly larger copy behind it). */
function part(geometry, material, outline = 1.045) {
  const mesh = new Mesh(geometry, material);
  if (outline) {
    const hull = new Mesh(geometry, OUTLINE);
    hull.scale.setScalar(outline);
    mesh.add(hull);
  }
  return mesh;
}

function buildFigure(accent) {
  const ramp = toonRamp();
  const toon = (color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const skin = toon(0xc68863);
  const hair = toon(0x1d1a19);
  const hoodie = toon(new Color(accent).multiplyScalar(0.42));
  const trim = toon(accent);
  const dark = new MeshBasicMaterial({ color: 0x141414 });

  const root = new Group();

  // Body: a hoodie, with a lighter drawstring trim.
  const torso = part(new CapsuleGeometry(0.55, 0.62, 8, 24), hoodie);
  torso.scale.set(1.18, 1, 0.78);
  root.add(torso);
  const collar = part(new TorusGeometry(0.27, 0.07, 10, 28), trim, 1.08);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.6, 0.02);
  root.add(collar);
  for (const x of [-0.09, 0.09]) {
    const string = part(new CylinderGeometry(0.018, 0.018, 0.26, 6), trim, 0);
    string.position.set(x, 0.42, 0.42);
    root.add(string);
  }

  // Head.
  const head = new Group();
  head.position.set(0, 1.08, 0);
  root.add(head);
  const neck = part(new CylinderGeometry(0.13, 0.15, 0.3, 12), skin, 0);
  neck.position.y = -0.4;
  head.add(neck);
  const face = part(new SphereGeometry(0.5, 32, 24), skin);
  face.scale.set(1, 1.06, 0.95);
  head.add(face);
  for (const x of [-0.5, 0.5]) {
    const ear = part(new SphereGeometry(0.1, 12, 10), skin);
    ear.scale.set(0.6, 1, 0.8);
    ear.position.set(x, 0, 0);
    head.add(ear);
  }
  const cap = part(new SphereGeometry(0.535, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hair);
  cap.scale.set(1.02, 1.08, 0.98);
  cap.rotation.x = -0.32;
  cap.position.set(0, 0.06, -0.04);
  head.add(cap);
  // A side-swept fringe: one flattened shape across the forehead.
  const fringe = part(new SphereGeometry(0.4, 24, 12), hair, 1.04);
  fringe.scale.set(1.15, 0.36, 0.62);
  fringe.position.set(0.06, 0.34, 0.24);
  fringe.rotation.set(0.35, 0, -0.2);
  head.add(fringe);
  const eyes = [-0.17, 0.17].map((x) => {
    const eye = new Mesh(new SphereGeometry(0.055, 12, 10), dark);
    eye.position.set(x, 0.04, 0.46);
    head.add(eye);
    return eye;
  });
  const brows = [-0.17, 0.17].map((x) => {
    const brow = new Mesh(new CapsuleGeometry(0.018, 0.09, 3, 6), dark);
    brow.rotation.z = Math.PI / 2;
    brow.position.set(x, 0.17, 0.45);
    head.add(brow);
    return brow;
  });
  const mouth = new Mesh(new TorusGeometry(0.09, 0.016, 6, 16, Math.PI), dark);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.15, 0.46);
  head.add(mouth);

  // Arms: shoulder → elbow → hand, each joint a group that can rotate.
  const arm = (side) => {
    const shoulder = new Group();
    shoulder.position.set(0.66 * side, 0.42, 0);
    root.add(shoulder);
    const upper = part(new CapsuleGeometry(0.15, 0.36, 6, 14), hoodie);
    upper.position.y = -0.27;
    shoulder.add(upper);
    const elbow = new Group();
    elbow.position.y = -0.56;
    shoulder.add(elbow);
    const fore = part(new CapsuleGeometry(0.135, 0.32, 6, 14), hoodie);
    fore.position.y = -0.24;
    elbow.add(fore);
    const cuff = part(new TorusGeometry(0.12, 0.035, 8, 18), trim, 0);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.46;
    elbow.add(cuff);
    const hand = part(new SphereGeometry(0.14, 16, 12), skin);
    hand.position.y = -0.56;
    elbow.add(hand);
    return { shoulder, elbow };
  };
  const right = arm(1); // screen right
  const left = arm(-1); // screen left

  // A laptop, shown only while typing.
  const laptop = new Group();
  laptop.position.set(0, -0.42, 0.82);
  root.add(laptop);
  const base = part(new BoxGeometry(1.2, 0.05, 0.78), toon(0xd7dcdf), 1.03);
  laptop.add(base);
  const lid = new Group();
  lid.position.set(0, 0.02, -0.37);
  laptop.add(lid);
  const back = part(new BoxGeometry(1.2, 0.76, 0.04), toon(0xd7dcdf), 1.03);
  back.position.y = 0.38;
  lid.add(back);
  const screen = new Mesh(new BoxGeometry(1.08, 0.64, 0.01), new MeshBasicMaterial({ color: accent }));
  screen.position.set(0, 0.38, 0.025);
  lid.add(screen);
  lid.rotation.x = -0.25;
  laptop.rotation.x = 0.12;

  const shadow = new Mesh(new CircleGeometry(0.9, 32), new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.08;
  shadow.scale.set(1.1, 0.55, 1);

  return { root, head, eyes, brows, mouth, right, left, laptop, shadow };
}

// Joint angles for each pose, in radians. "Right" is the figure's arm on the right of the screen.
// Shoulder z lifts an arm sideways (+ on the right, − on the left); shoulder x swings it forward (−).
const REST = { yaw: 0, headX: 0, headY: 0, headZ: 0, rSx: 0, rSz: 0.12, rEx: 0, rEz: 0, lSx: 0, lSz: -0.12, lEx: 0, lEz: 0, laptop: 0, smile: 1, wave: 0, type: 0, bounce: 0 };
const POSES = {
  wave:  { ...REST, rSz: 2.7, rEz: 0.35, headZ: -0.08, smile: 1.35, wave: 1 },
  type:  { ...REST, rSx: -0.75, rSz: 0.18, rEx: -1.05, lSx: -0.75, lSz: -0.18, lEx: -1.05, headX: 0.22, laptop: 1, type: 1, smile: 0.8 },
  point: { ...REST, lSz: -1.5, lSx: -0.2, lEz: 0.1, headY: -0.42, headZ: 0.05, smile: 1.1 },
  think: { ...REST, rSx: -1.05, rSz: -0.42, rEx: -2.15, headZ: 0.16, headX: -0.1, headY: 0.12, smile: 0.6 },
  cheer: { ...REST, rSz: 2.45, rEz: -0.55, lSz: -2.45, lEz: 0.55, smile: 1.5, bounce: 1 },
};

export function createAvatar(canvas, { accent = '#9ed4c3' } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.5, 7.4);
  camera.lookAt(0, 0.32, 0);

  scene.add(new HemisphereLight(0xffffff, 0x3a4652, 1.6));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(-2.5, 3, 4);
  scene.add(sun);

  const fig = buildFigure(accent);
  scene.add(fig.root, fig.shadow);

  const now = { ...POSES.wave };
  let target = POSES.wave;
  let turn = 0;
  const pointer = { x: 0, y: 0 };
  let running = false;
  let frame = 0;
  let last = performance.now();
  let nextBlink = last + 2500;
  let blinkUntil = 0;

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // Small (docked) canvases frame the head and shoulders more tightly.
    const tight = w < 220;
    camera.position.set(0, tight ? 0.75 : 0.5, tight ? 5.6 : 7.4);
    camera.lookAt(0, tight ? 0.62 : 0.32, 0);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function tick(t) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    const ease = 1 - Math.exp(-dt * 7);
    for (const k in now) now[k] += (target[k] - now[k]) * ease;
    const s = t / 1000;
    const { root, head, eyes, brows, mouth, right, left, laptop } = fig;

    root.position.y = Math.sin(s * 1.6) * 0.035 + Math.abs(Math.sin(s * 5)) * 0.08 * now.bounce;
    root.rotation.y = now.yaw + (turn - 0.5) * 0.5;
    root.scale.y = 1 + Math.sin(s * 1.6) * 0.008;

    head.rotation.set(
      now.headX + pointer.y * 0.18 + Math.sin(s * 0.9) * 0.02,
      now.headY + pointer.x * 0.35,
      now.headZ + Math.sin(s * 0.7) * 0.03
    );

    right.shoulder.rotation.set(now.rSx, 0, now.rSz);
    right.elbow.rotation.set(now.rEx + Math.sin(s * 14) * 0.12 * now.type, 0, now.rEz + Math.sin(s * 9) * 0.5 * now.wave);
    left.shoulder.rotation.set(now.lSx, 0, now.lSz);
    left.elbow.rotation.set(now.lEx + Math.sin(s * 14 + 1.7) * 0.12 * now.type, 0, now.lEz);

    laptop.scale.setScalar(Math.max(now.laptop, 0.001));
    laptop.visible = now.laptop > 0.02;

    if (t > nextBlink) { blinkUntil = t + 130; nextBlink = t + 2200 + Math.random() * 3200; }
    const open = t < blinkUntil ? 0.12 : 1;
    eyes.forEach((e) => { e.scale.y = open; });
    brows.forEach((b) => { b.position.y = 0.17 + (now.smile - 1) * 0.03; });
    mouth.scale.set(now.smile, now.smile, 1);

    renderer.render(scene, camera);
    if (running) frame = requestAnimationFrame(tick);
  }

  // Compile the shaders off the main thread where the browser allows it, so the first
  // frame doesn't block scrolling or input.
  const ready = renderer.compileAsync(scene, camera).catch(() => {});

  return {
    ready,
    resize,
    setPose(name) { target = POSES[name] || POSES.wave; },
    /** 0 at the top of the page; 1 once the hero has scrolled away. */
    setTurn(p) { turn = Math.min(Math.max(p, 0), 1); },
    /** Pointer position relative to the figure, each in −1…1. */
    setPointer(x, y) { pointer.x = Math.max(-1, Math.min(1, x)); pointer.y = Math.max(-1, Math.min(1, y)); },
    start() { if (running) return; running = true; last = performance.now(); frame = requestAnimationFrame(tick); },
    stop() { running = false; cancelAnimationFrame(frame); },
    renderOnce() { tick(performance.now()); },
  };
}
