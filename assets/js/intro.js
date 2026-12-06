/**
 * intro.js — cinematic opening sequence.
 * Five timed scenes; skippable (button / Esc), steerable (← → / Space / step bars),
 * shown once per browser session, replayable via any [data-replay-intro] control.
 */
(function () {
  'use strict';

  const intro = document.getElementById('cine-intro');
  if (!intro) return;

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = [...intro.querySelectorAll('.ci-scene')];
  const steps = [...intro.querySelectorAll('.ci-step')];
  const label = intro.querySelector('.ci-step-label');
  const skip = intro.querySelector('.ci-skip');
  const enter = intro.querySelector('.ci-enter');
  const canvas = intro.querySelector('.ci-canvas');
  const SEEN_KEY = 'au-intro-seen';
  const forced = /[?&]intro=1\b/.test(location.search);

  let current = -1;
  let timer = 0;
  let running = false;
  let warp = 1;

  // ── Starfield ────────────────────────────────────────────────────────────
  const ctx = canvas && canvas.getContext('2d');
  let stars = [];
  let raf = 0;
  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seed() {
    const count = Math.round(Math.min(260, (innerWidth * innerHeight) / 6500));
    stars = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * innerWidth * 2,
      y: (Math.random() - 0.5) * innerHeight * 2,
      z: Math.random() * innerWidth
    }));
  }
  function draw() {
    if (!running || !ctx) return;
    const w = innerWidth;
    const h = innerHeight;
    ctx.fillStyle = 'rgba(6, 8, 7, 0.35)';
    ctx.fillRect(0, 0, w, h);
    warp += (1 - warp) * 0.04;
    for (const s of stars) {
      const pz = s.z;
      s.z -= 2.2 * warp;
      if (s.z <= 1) { s.z = w; s.x = (Math.random() - 0.5) * w * 2; s.y = (Math.random() - 0.5) * h * 2; continue; }
      const k = 128 / s.z;
      const x = s.x * k + w / 2;
      const y = s.y * k + h / 2;
      const pk = 128 / pz;
      const px = s.x * pk + w / 2;
      const py = s.y * pk + h / 2;
      const a = Math.min(1, (1 - s.z / w) * 1.4);
      ctx.strokeStyle = `rgba(170, 236, 214, ${a})`;
      ctx.lineWidth = Math.max(0.4, (1 - s.z / w) * 2);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    raf = requestAnimationFrame(draw);
  }

  // ── Counters (scene 3) ──────────────────────────────────────────────────
  function runCounters(scene) {
    scene.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const pad = el.dataset.pad ? Number(el.dataset.pad) : 0;
      const start = performance.now();
      const duration = 1400;
      (function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = String(v).padStart(pad, '0') + suffix;
        if (p < 1 && running) requestAnimationFrame(tick);
      })(start);
    });
  }

  // ── Timeline ────────────────────────────────────────────────────────────
  function show(index) {
    if (index >= scenes.length) { finish(); return; }
    if (index < 0) index = 0;
    clearTimeout(timer);
    scenes.forEach((scene, i) => {
      scene.classList.toggle('is-active', i === index);
      scene.classList.toggle('is-leaving', i === current && i !== index);
      scene.setAttribute('aria-hidden', i === index ? 'false' : 'true');
    });
    current = index;
    warp = 9;
    const scene = scenes[index];
    const duration = Number(scene.dataset.duration) || 2600;
    steps.forEach((step, i) => {
      step.classList.toggle('is-past', i < index);
      step.classList.remove('is-current');
      if (i === index) {
        step.style.setProperty('--ci-step-time', `${duration}ms`);
        void step.offsetWidth; // restart fill animation
        step.classList.add('is-current');
      }
    });
    if (label) label.textContent = scene.dataset.label || '';
    if (scene.querySelector('[data-count]')) runCounters(scene);
    timer = setTimeout(() => show(index + 1), duration);
  }

  function finish() {
    if (!running) return;
    running = false;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* storage blocked */ }
    intro.classList.add('is-done');
    intro.setAttribute('aria-hidden', 'true');
    root.classList.remove('cine-lock');
    root.classList.add('intro-finished');
    const target = document.getElementById('hero');
    if (target) target.setAttribute('tabindex', '-1');
    window.setTimeout(() => {
      intro.hidden = true;
      if (target) target.focus({ preventScroll: true });
    }, 1150);
  }

  function start() {
    intro.hidden = false;
    intro.classList.remove('is-done');
    intro.setAttribute('aria-hidden', 'false');
    root.classList.add('cine-lock');
    root.classList.remove('intro-finished', 'intro-skipped');
    running = true;
    current = -1;
    window.scrollTo(0, 0);
    if (ctx) { resize(); seed(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    show(0);
    if (skip) skip.focus({ preventScroll: true });
  }

  // ── Controls ────────────────────────────────────────────────────────────
  if (skip) skip.addEventListener('click', finish);
  if (enter) enter.addEventListener('click', finish);
  steps.forEach((step, i) => step.addEventListener('click', (e) => { e.stopPropagation(); show(i); }));
  intro.querySelector('.ci-stage').addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    show(current + 1);
  });
  window.addEventListener('keydown', (e) => {
    if (!running) return;
    if (e.key === 'Escape') { e.preventDefault(); finish(); }
    else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
      if (e.key === 'Enter' && document.activeElement && document.activeElement.closest('button')) return;
      e.preventDefault(); show(current + 1);
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
  });
  window.addEventListener('resize', () => { if (running && ctx) { resize(); seed(); } });
  document.querySelectorAll('[data-replay-intro]').forEach((btn) => btn.addEventListener('click', start));

  // ── Boot ────────────────────────────────────────────────────────────────
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* storage blocked */ }
  if (reduceMotion || (seen && !forced)) {
    intro.hidden = true;
    intro.setAttribute('aria-hidden', 'true');
    root.classList.add('intro-finished');
  } else {
    start();
  }
})();
