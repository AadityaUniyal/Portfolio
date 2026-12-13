/**
 * Case-study runtime.
 * - Architecture walkthrough: reads the graph from <script type="application/json" id="arch-spec">,
 *   draws nodes + edges, and lights up the parts named by the active step
 *   (data-nodes="a b", data-edges="a>b b>c"). Steps activate on scroll, click,
 *   or the prev/next buttons; packets travel along active edges.
 * - Reading progress bar and reveal-on-scroll.
 */
(function () {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // On narrow screens the diagram sticks to the top half, so steps activate in the lower part of the viewport.
  const narrow = window.matchMedia('(max-width: 960px)').matches;

  // ── Progress + reveal ───────────────────────────────────────────────────
  const bar = document.querySelector('.cs-progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const rvObs = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach((el) => rvObs.observe(el));

  // ── Screenshot lightbox ─────────────────────────────────────────────────
  const lb = document.querySelector('.cs-lightbox');
  const shots = [...document.querySelectorAll('.cs-shot')];
  if (lb && shots.length && typeof lb.showModal === 'function') {
    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('figcaption');
    let index = 0;
    let opener = null;
    const show = (i) => {
      index = (i + shots.length) % shots.length;
      const shot = shots[index];
      const img = shot.querySelector('img');
      lbImg.src = shot.dataset.full;
      lbImg.alt = img.alt;
      lbCap.innerHTML = shot.closest('figure').querySelector('figcaption').innerHTML; // our own markup: keeps the tag styled
    };
    shots.forEach((shot, i) => shot.addEventListener('click', () => {
      opener = shot; show(i); lb.showModal(); document.documentElement.classList.add('cs-lb-open');
    }));
    lb.addEventListener('close', () => { document.documentElement.classList.remove('cs-lb-open'); opener?.focus(); });
    lb.querySelector('.cs-lb-close').addEventListener('click', () => lb.close());
    lb.querySelector('.prev').addEventListener('click', () => show(index - 1));
    lb.querySelector('.next').addEventListener('click', () => show(index + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });
    let startX = null;
    lb.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ── Architecture walkthrough ─────────────────────────────────────────────
  const specEl = document.getElementById('arch-spec');
  const arch = document.querySelector('.cs-arch');
  if (!specEl || !arch) return;
  const spec = JSON.parse(specEl.textContent);
  const steps = [...document.querySelectorAll('.cs-step')];
  const caption = document.querySelector('.cs-arch-caption');
  const counter = document.querySelector('[data-step-count]');
  const SVGNS = 'http://www.w3.org/2000/svg';

  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  arch.appendChild(svg);

  const nodeEls = {};
  spec.nodes.forEach((n) => {
    const el = document.createElement('div');
    el.className = 'cs-node';
    el.dataset.kind = n.kind || 'service';
    el.style.left = `${(n.x / spec.cols) * 100}%`;
    el.style.top = `${(n.y / spec.rows) * 100}%`;
    el.innerHTML = `<b>${n.label}</b>${n.sub ? `<small>${n.sub}</small>` : ''}`;
    el.title = n.sub ? `${n.label} — ${n.sub}` : n.label;
    arch.appendChild(el);
    nodeEls[n.id] = el;
  });

  const edgeKey = (a, b) => `${a}>${b}`;
  const edges = spec.edges.map((e) => ({ ...e, key: edgeKey(e.from, e.to) }));
  let active = { nodes: new Set(), edges: new Map() }; // edge key -> reversed?

  function centre(id) {
    const n = spec.nodes.find((x) => x.id === id);
    const r = arch.getBoundingClientRect();
    return { x: (n.x / spec.cols) * r.width, y: (n.y / spec.rows) * r.height };
  }

  function pathFor(e, reversed) {
    let a = centre(e.from), b = centre(e.to);
    if (reversed) [a, b] = [b, a];
    const dx = b.x - a.x, dy = b.y - a.y;
    // Curve along the dominant axis so parallel edges stay readable.
    if (Math.abs(dx) >= Math.abs(dy)) {
      const c = dx * 0.45;
      return `M${a.x},${a.y} C${a.x + c},${a.y} ${b.x - c},${b.y} ${b.x},${b.y}`;
    }
    const c = dy * 0.45;
    return `M${a.x},${a.y} C${a.x},${a.y + c} ${b.x},${b.y - c} ${b.x},${b.y}`;
  }

  function draw() {
    const r = arch.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    let html = '';
    edges.forEach((e, i) => {
      const on = active.edges.has(e.key);
      const rev = on && active.edges.get(e.key);
      html += `<path id="cs-e${i}" class="cs-edge${e.dashed ? ' dashed' : ''}${on ? ' is-on' : ''}" d="${pathFor(e, rev)}"/>`;
    });
    if (!reduceMotion) {
      edges.forEach((e, i) => {
        if (!active.edges.has(e.key)) return;
        html += `<circle class="cs-packet" r="3.2"><animateMotion dur="1.6s" repeatCount="indefinite" rotate="auto"><mpath href="#cs-e${i}"/></animateMotion></circle>`;
      });
    }
    svg.innerHTML = html;
  }

  let current = -1;
  function activate(i, { scroll = false } = {}) {
    if (i < 0 || i >= steps.length || i === current) return;
    current = i;
    const step = steps[i];
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    const nodes = new Set((step.dataset.nodes || '').split(/\s+/).filter(Boolean));
    const map = new Map();
    (step.dataset.edges || '').split(/\s+/).filter(Boolean).forEach((k) => {
      const [a, b] = k.split('>');
      if (edges.some((e) => e.key === edgeKey(a, b))) map.set(edgeKey(a, b), false);
      else if (edges.some((e) => e.key === edgeKey(b, a))) map.set(edgeKey(b, a), true);
    });
    active = { nodes, edges: map };
    arch.classList.toggle('has-active', nodes.size > 0);
    Object.entries(nodeEls).forEach(([id, el]) => el.classList.toggle('is-on', nodes.has(id)));
    draw();
    const title = step.querySelector('h3')?.textContent || '';
    if (caption) caption.innerHTML = `<b>${title}.</b> ${step.dataset.caption || ''}`;
    if (counter) counter.textContent = `${String(i + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    arch.setAttribute('aria-label', `Architecture diagram, stage ${i + 1} of ${steps.length}: ${title}`);
    if (scroll) step.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: narrow ? 'end' : 'center' });
  }

  const stepObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) activate(steps.indexOf(e.target)); });
  }, { rootMargin: narrow ? '-60% 0px -24% 0px' : '-42% 0px -42% 0px' });
  steps.forEach((s, i) => {
    stepObs.observe(s);
    s.addEventListener('click', () => activate(i));
  });

  document.querySelector('[data-step="prev"]')?.addEventListener('click', () => activate(Math.max(0, current - 1), { scroll: true }));
  document.querySelector('[data-step="next"]')?.addEventListener('click', () => activate(Math.min(steps.length - 1, current + 1), { scroll: true }));

  new ResizeObserver(draw).observe(arch);
  activate(0);
})();
