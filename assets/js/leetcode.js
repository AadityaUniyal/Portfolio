/**
 * LeetCode section.
 * Renders from a bundled snapshot first (assets/data/leetcode.json, refreshed by
 * tools/update_leetcode.py), then replaces it with live data from the public
 * profile when the community API answers. Either way the section shows real
 * numbers; only the status label says which source is on screen.
 */
(function () {
  'use strict';

  const USER = 'Aaditya_Cheeks';
  const API = `https://leetcode-api-pied.vercel.app/user/${USER}`;
  const SNAPSHOT = 'assets/data/leetcode.json';
  const LC_ORIGIN = 'https://leetcode.com';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const app = document.getElementById('lc-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Number(n).toLocaleString('en-IN');
  const monthYear = (d) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

  let data = null;
  const thumbs = {}; // badge id -> small local copy (see tools/update_leetcode.py)
  let inView = false;
  let counted = false;

  // ── Data ───────────────────────────────────────────────────────────────
  const getJSON = (url) => fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); });

  function normalise(raw) {
    const ac = raw.profile.submitStats.acSubmissionNum;
    const all = raw.profile.submitStats.totalSubmissionNum || [];
    const pick = (arr, k) => arr.find((e) => e.difficulty === k) || {};
    const history = (raw.contests.history || []).filter((c) => c.attended && c.rating);
    const ranked = history.filter((c) => c.ranking > 0);
    const badge = raw.profile.contestBadge || {};
    const badgeFull = (raw.badges || []).find((b) => b.category === 'COMPETITION') || {};
    const cutoff = /cutoff\s*([\d,]+)/i.exec(badge.hoverText || badgeFull.hoverText || '');
    let cal = raw.calendar.submissionCalendar || {};
    if (typeof cal === 'string') { try { cal = JSON.parse(cal); } catch (e) { cal = {}; } }
    return {
      solved: { total: pick(ac, 'All').count, easy: pick(ac, 'Easy').count, medium: pick(ac, 'Medium').count, hard: pick(ac, 'Hard').count },
      acceptance: pick(all, 'All').submissions ? pick(ac, 'All').submissions / pick(all, 'All').submissions : null,
      ranking: raw.profile.profile && raw.profile.profile.ranking,
      contest: raw.contests.userContestRanking || {},
      history,
      bestRank: ranked.length ? Math.min(...ranked.map((c) => c.ranking)) : null,
      badgeName: badge.name || badgeFull.displayName || 'Knight',
      badgeGif: (badgeFull.medal && badgeFull.medal.config && badgeFull.medal.config.iconGif) || null,
      badgeEarned: badgeFull.creationDate || null,
      cutoff: cutoff ? Number(cutoff[1].replace(/,/g, '')) : null,
      badges: raw.badges || [],
      calendar: cal,
      streak: raw.calendar.streak,
      activeDays: raw.calendar.totalActiveDays
    };
  }

  function loadLive() {
    return Promise.all([getJSON(API), getJSON(`${API}/contests`), getJSON(`${API}/badges`), getJSON(`${API}/calendar`)])
      .then(([profile, contests, badges, calendar]) => normalise({
        profile,
        contests: { userContestRanking: contests.userContestRanking, history: contests.userContestRankingHistory },
        badges: badges.badges,
        calendar
      }));
  }

  // ── Rendering ──────────────────────────────────────────────────────────
  function setSync(kind, text) {
    const el = $('lc-sync');
    el.className = `lc-sync is-${kind}`;
    el.innerHTML = `<i></i>${text}`;
  }

  function countTo(el, value, opts = {}) {
    if (!el || !Number.isFinite(value)) return;
    const out = (v) => (opts.prefix || '') + fmt(Math.round(v)) + (opts.suffix || '');
    if (reduceMotion || !inView || counted) { el.textContent = out(value); return; }
    const start = performance.now(), dur = opts.duration || 1100;
    (function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = out(value * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  function renderNumbers() {
    const d = data;
    countTo($('lc-rating'), d.contest.rating);
    $('lc-top').textContent = d.contest.topPercentage != null ? `${d.contest.topPercentage}%` : '—';
    $('lc-global').textContent = d.contest.globalRanking ? `#${fmt(d.contest.globalRanking)}` : '—';
    countTo($('lc-contests'), d.contest.attendedContestsCount ?? d.history.length);
    countTo($('lc-best'), d.bestRank, { prefix: '#' });
    $('lc-earned').textContent = d.badgeEarned ? monthYear(new Date(`${d.badgeEarned}T00:00:00Z`)) : '—';
    $('lc-badge-name').textContent = d.badgeName;
    if (d.badgeGif && $('lc-badge-img').src !== d.badgeGif) $('lc-badge-img').src = d.badgeGif;

    countTo($('lc-total'), d.solved.total);
    countTo($('lc-easy'), d.solved.easy);
    countTo($('lc-medium'), d.solved.medium);
    countTo($('lc-hard'), d.solved.hard);
    $('lc-accept').textContent = d.acceptance ? `${(d.acceptance * 100).toFixed(1)}% acceptance` : '';
    countTo($('lc-active'), d.activeDays);
    countTo($('lc-streak'), d.streak, { suffix: ' days' });

    const hero = document.getElementById('hero-lc-total');
    if (hero && Number.isFinite(d.solved.total)) hero.textContent = fmt(d.solved.total);
    if (inView) counted = true;
  }

  function renderRing() {
    const C = 2 * Math.PI * 50, gap = 3;
    const { easy, medium, hard, total } = data.solved;
    let offset = 0;
    [['easy', easy], ['medium', medium], ['hard', hard]].forEach(([k, v]) => {
      const len = Math.max(0, (v / Math.max(1, total)) * C - gap);
      const arc = $(`lc-arc-${k}`);
      arc.style.setProperty('--len', len.toFixed(2));
      arc.style.strokeDasharray = `${len.toFixed(2)} ${C.toFixed(2)}`;
      arc.style.strokeDashoffset = (-offset).toFixed(2);
      offset += len + gap;
    });
  }

  function renderChart() {
    const svg = $('lc-chart-svg');
    const pts = data.history;
    if (!pts.length) { svg.innerHTML = ''; return; }
    const W = Math.max(320, Math.round(svg.parentElement.clientWidth)), H = 260;
    const pad = { l: 44, r: 16, t: 18, b: 28 };
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const ratings = pts.map((p) => p.rating).concat(data.cutoff ? [data.cutoff] : []);
    const lo = Math.floor((Math.min(...ratings) - 40) / 100) * 100;
    const hi = Math.ceil((Math.max(...ratings) + 40) / 100) * 100;
    const x = (i) => pad.l + (pts.length === 1 ? (W - pad.l - pad.r) / 2 : (i / (pts.length - 1)) * (W - pad.l - pad.r));
    const y = (r) => pad.t + (1 - (r - lo) / (hi - lo)) * (H - pad.t - pad.b);

    let grid = '';
    for (let r = lo; r <= hi; r += 100) {
      grid += `<line class="lc-grid-line" x1="${pad.l}" x2="${W - pad.r}" y1="${y(r)}" y2="${y(r)}"/><text class="lc-axis" x="${pad.l - 8}" y="${y(r) + 4}" text-anchor="end">${r}</text>`;
    }
    const first = new Date(pts[0].contest.startTime * 1000), last = new Date(pts[pts.length - 1].contest.startTime * 1000);
    grid += `<text class="lc-axis" x="${pad.l}" y="${H - 6}">${monthYear(first)}</text><text class="lc-axis" x="${W - pad.r}" y="${H - 6}" text-anchor="end">${monthYear(last)}</text>`;

    let cutoff = '';
    if (data.cutoff && data.cutoff > lo && data.cutoff < hi) {
      cutoff = `<line class="lc-cutoff" x1="${pad.l}" x2="${W - pad.r}" y1="${y(data.cutoff)}" y2="${y(data.cutoff)}"/>` +
        `<text class="lc-cutoff-label" x="${pad.l + 8}" y="${y(data.cutoff) - 7}">Knight cutoff · ${fmt(data.cutoff)}</text>`;
    }
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.rating).toFixed(1)}`).join('');
    const area = `${line}L${x(pts.length - 1).toFixed(1)},${H - pad.b}L${x(0).toFixed(1)},${H - pad.b}Z`;
    const dots = pts.map((p, i) => `<circle class="lc-dot${i === pts.length - 1 ? ' is-last' : ''}" cx="${x(i).toFixed(1)}" cy="${y(p.rating).toFixed(1)}" r="${i === pts.length - 1 ? 5 : 2.6}"/>`).join('');

    svg.innerHTML = `<defs><linearGradient id="lcArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffa116" stop-opacity=".32"/><stop offset="1" stop-color="#ffa116" stop-opacity="0"/></linearGradient></defs>` +
      grid + cutoff + `<path class="lc-area" d="${area}" fill="url(#lcArea)"/><path class="lc-line" d="${line}"/>` + dots +
      `<line class="lc-hover-line" id="lc-hover-line" y1="${pad.t}" y2="${H - pad.b}" x1="-10" x2="-10"/>`;

    const path = svg.querySelector('.lc-line');
    const len = path.getTotalLength();
    path.style.setProperty('--len', len);
    if (app.classList.contains('is-drawn')) path.style.strokeDashoffset = 0;

    const first1 = pts[0].rating, lastR = pts[pts.length - 1].rating;
    $('lc-climb').textContent = `${fmt(Math.round(first1))} → ${fmt(Math.round(lastR))} since ${monthYear(first)} (${lastR >= first1 ? '+' : ''}${fmt(Math.round(lastR - first1))})`;

    // Hover / touch: snap to the nearest contest.
    const tip = $('lc-tip'), hl = $('lc-hover-line');
    const showAt = (clientX) => {
      const box = svg.getBoundingClientRect();
      const sx = ((clientX - box.left) / box.width) * W;
      let best = 0, dist = Infinity;
      pts.forEach((_, i) => { const dx = Math.abs(x(i) - sx); if (dx < dist) { dist = dx; best = i; } });
      const p = pts[best];
      hl.setAttribute('x1', x(best)); hl.setAttribute('x2', x(best));
      const solved = p.totalProblems ? `${p.problemsSolved}/${p.totalProblems} solved` : '';
      tip.innerHTML = `<b>${p.contest.title}</b><span>${new Date(p.contest.startTime * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>` +
        `<span class="lc-tip-row"><em>${fmt(Math.round(p.rating))}</em>${p.ranking ? ` · rank #${fmt(p.ranking)}` : ''}${solved ? ` · ${solved}` : ''}</span>`;
      tip.hidden = false;
      const px = (x(best) / W) * box.width, py = (y(p.rating) / H) * box.height;
      tip.style.left = `${Math.min(Math.max(px, 90), box.width - 90)}px`;
      tip.style.top = `${py}px`;
    };
    svg.onpointermove = (e) => showAt(e.clientX);
    svg.onpointerdown = (e) => showAt(e.clientX);
    svg.onpointerleave = () => { tip.hidden = true; hl.setAttribute('x1', -10); hl.setAttribute('x2', -10); };
  }

  function renderHeatmap() {
    const host = $('lc-heat');
    const DAY = 86400;
    const today = new Date();
    const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) / 1000;
    // 53 columns ending with the current week, Sunday first (as on LeetCode).
    const endDow = new Date(todayUTC * 1000).getUTCDay();
    const start = todayUTC - (52 * 7 + endDow) * DAY;
    const counts = {};
    Object.entries(data.calendar).forEach(([ts, n]) => { counts[Math.floor(Number(ts) / DAY) * DAY] = n; });
    const level = (n) => (!n ? 0 : n <= 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);

    let yearTotal = 0, cells = '', months = '', lastMonth = -1, col = 0;
    for (let t = start; t <= todayUTC; t += DAY) {
      const d = new Date(t * 1000), dow = d.getUTCDay();
      if (dow === 0 && t !== start) col++;
      const n = counts[t] || 0;
      if (t > todayUTC - 365 * DAY) yearTotal += n;
      if (d.getUTCMonth() !== lastMonth && d.getUTCDate() <= 7) {
        months += `<span style="grid-column:${col + 1}">${d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</span>`;
        lastMonth = d.getUTCMonth();
      }
      const label = `${n} submission${n === 1 ? '' : 's'} on ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`;
      cells += `<i data-l="${level(n)}" style="grid-column:${col + 1};grid-row:${dow + 1};--d:${col}" title="${label}"></i>`;
    }
    host.innerHTML = `<div class="lc-heat-months">${months}</div><div class="lc-heat-cells">${cells}</div>`;
    host.style.setProperty('--cols', col + 1);
    countTo($('lc-year-subs'), yearTotal);
  }

  function renderBadges() {
    const list = $('lc-badges');
    const order = { COMPETITION: 0, SUBMISSION: 1, ANNUAL: 2, DCC: 3 };
    const badges = data.badges.slice().sort((a, b) => (order[a.category] ?? 9) - (order[b.category] ?? 9) || String(b.creationDate).localeCompare(String(a.creationDate)));
    $('lc-badge-count').textContent = badges.length ? `· ${badges.length}` : '';
    list.innerHTML = badges.map((b) => {
      const icon = thumbs[b.id] || b.thumb || (/^https?:/.test(b.icon) ? b.icon : LC_ORIGIN + b.icon);
      const when = b.creationDate ? new Date(`${b.creationDate}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
      const name = b.displayName || b.shortName || b.name;
      return `<li class="${b.category === 'COMPETITION' ? 'is-contest' : ''}"><img src="${icon}" alt="" loading="lazy" decoding="async"><span>${name}</span><small>${when}</small></li>`;
    }).join('');
  }

  function render() {
    renderNumbers();
    renderRing();
    renderChart();
    renderHeatmap();
    renderBadges();
    app.dataset.state = 'ready';
  }

  // ── Interaction ────────────────────────────────────────────────────────
  function initTilt() {
    const stage = $('lc-badge-stage'), tilt = $('lc-badge-tilt');
    if (!stage || reduceMotion) return;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty('--ry', `${(px * 26).toFixed(2)}deg`);
      tilt.style.setProperty('--rx', `${(-py * 26).toFixed(2)}deg`);
      tilt.style.setProperty('--sx', `${((px + 0.5) * 100).toFixed(1)}%`);
      tilt.style.setProperty('--sy', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
    stage.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
  }

  function initReveal() {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      inView = true;
      app.classList.add('is-drawn');
      const path = app.querySelector('.lc-line');
      if (path) path.style.strokeDashoffset = 0;
      if (data) renderNumbers();
      io.disconnect();
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    io.observe(app);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (data) renderChart(); }, 150);
  });

  initTilt();
  initReveal();

  getJSON(SNAPSHOT)
    .then((raw) => {
      (raw.badges || []).forEach((b) => { if (b.thumb) thumbs[b.id] = b.thumb; });
      if (data) { renderBadges(); return; }
      data = normalise(raw);
      render();
      setSync('snapshot', `Snapshot · ${new Date(raw.fetchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`);
    })
    .catch(() => {});

  loadLive()
    .then((live) => { data = live; render(); setSync('live', 'Live · updated just now'); })
    .catch(() => { if (!data) setSync('off', 'Stats unavailable · open profile'); });
})();
