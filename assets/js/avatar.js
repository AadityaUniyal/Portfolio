/**
 * Hero avatar loader. The page works without it: the hero shows the photo until the
 * 3D figure is ready, and keeps the photo for good when the visitor asks for reduced
 * motion, saves data, is on a low-power device, or WebGL is unavailable.
 *
 * Behaviour once loaded:
 *  - The figure takes the hero's right column; the real photo stays beside it, captioned.
 *  - Scrolling through the hero turns it toward the page; on wide screens it then docks
 *    to the bottom-right corner and changes pose per section. The dock can be closed.
 *
 * Test switches: ?avatar=0 turns it off, ?avatar=1 skips the device checks.
 */
const params = new URLSearchParams(location.search);
const forced = params.get('avatar') === '1';
const KEY_DOCK = 'au-avatar-dock';

// Which pose for which section (the sections' data-scene values).
const POSE_FOR = {
  gdg: 'wave', experience: 'type', projects: 'point', systems: 'think', skills: 'think',
  leetcode: 'think', community: 'cheer', credentials: 'cheer', contact: 'wave',
};

function canRun() {
  if (params.get('avatar') === '0') return false;
  if (forced) return true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

function whenIdle(fn) {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
}

async function init() {
  const wrapper = document.querySelector('.hero-image-wrapper');
  const hero = document.getElementById('hero');
  if (!wrapper || !hero || !canRun()) return;

  let createAvatar;
  try {
    ({ createAvatar } = await import('./avatar-scene.js'));
  } catch (e) {
    return; // the photo stays
  }

  const stage = document.createElement('div');
  stage.className = 'avatar-stage';
  stage.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.className = 'avatar-canvas';
  stage.append(canvas);

  // The real photo stays visible, smaller, so the figure is never mistaken for the person.
  const real = document.createElement('figure');
  real.className = 'avatar-real';
  real.innerHTML = '<img src="assets/images/aaditya-480.webp" width="480" height="480" alt="Aaditya Uniyal" decoding="async"><figcaption>The real me</figcaption>';

  wrapper.append(stage, real);

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#9ed4c3';
  let avatar;
  try {
    avatar = createAvatar(canvas, { accent });
  } catch (e) {
    stage.remove();
    real.remove();
    return;
  }
  avatar.resize();
  await avatar.ready;
  avatar.renderOnce();
  wrapper.classList.add('has-avatar');

  // ── Docking: a small corner figure once the hero is gone (wide screens only) ──
  const dock = document.createElement('div');
  dock.className = 'avatar-dock';
  dock.hidden = true;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'avatar-dock-close';
  close.setAttribute('aria-label', 'Hide the avatar');
  close.textContent = '×';
  dock.append(close);
  document.body.append(dock);

  // The dock lives in the empty margin beside the content, sized to fit it, so it never covers text.
  const wide = matchMedia('(pointer: fine)');
  const MIN_DOCK = 80;
  const MAX_DOCK = 150;
  let dockWidth = 0;
  function measureGutter() {
    const box = document.querySelector('main .section .container');
    const gutter = box ? innerWidth - box.getBoundingClientRect().right : 0;
    dockWidth = Math.min(MAX_DOCK, Math.floor(gutter - 16));
    dock.style.setProperty('--dock-w', `${Math.max(dockWidth, MIN_DOCK)}px`);
  }
  measureGutter();
  addEventListener('resize', () => { measureGutter(); onScroll(); }, { passive: true });
  let dockOff = false;
  try { dockOff = localStorage.getItem(KEY_DOCK) === 'off'; } catch (e) { /* private mode */ }
  let docked = false;

  function setDocked(on) {
    if (on === docked) return;
    docked = on;
    if (on) {
      dock.prepend(canvas);
      dock.hidden = false;
      requestAnimationFrame(() => dock.classList.add('is-in'));
    } else {
      dock.classList.remove('is-in');
      dock.hidden = true;
      stage.append(canvas);
    }
    avatar.resize();
    updateRunning();
  }

  close.addEventListener('click', () => {
    dockOff = true;
    try { localStorage.setItem(KEY_DOCK, 'off'); } catch (e) { /* ignore */ }
    setDocked(false);
  });

  // ── Scroll: turn through the hero, then dock ──
  let heroGone = false;
  function onScroll() {
    const r = hero.getBoundingClientRect();
    const p = Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1);
    avatar.setTurn(p);
    heroGone = r.bottom < innerHeight * 0.3;
    setDocked(heroGone && wide.matches && dockWidth >= MIN_DOCK && !dockOff);
    updateRunning();
  }
  addEventListener('scroll', onScroll, { passive: true });
  wide.addEventListener('change', onScroll);

  // ── Sections: one pose per section ──
  const sections = [...document.querySelectorAll('main [data-scene]')];
  const sectionWatch = new IntersectionObserver((entries) => {
    const hit = entries.filter((e) => e.isIntersecting)[0];
    if (hit) avatar.setPose(POSE_FOR[hit.target.dataset.scene] || 'wave');
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach((s) => sectionWatch.observe(s));

  // ── Pointer: the head follows the cursor a little ──
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    avatar.setPointer((e.clientX - (r.left + r.width / 2)) / innerWidth * 2, (e.clientY - (r.top + r.height / 2)) / innerHeight * 2);
  }, { passive: true });

  // ── Only animate while something is on screen and the tab is visible ──
  let stageVisible = true;
  new IntersectionObserver(([e]) => { stageVisible = e.isIntersecting; updateRunning(); }).observe(stage);
  function updateRunning() {
    const visible = !document.hidden && (docked || stageVisible);
    if (visible) avatar.start();
    else avatar.stop();
  }
  document.addEventListener('visibilitychange', updateRunning);
  new ResizeObserver(() => avatar.resize()).observe(canvas);

  onScroll();
}

whenIdle(init);
