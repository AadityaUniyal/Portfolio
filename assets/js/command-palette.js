/**
 * Command palette, shared by every page.
 * Open with Ctrl/⌘ + K or "/", type to filter, ↑ ↓ to move, Enter to run, Esc to close.
 * It builds its own markup, so a page only needs this script and command-palette.css.
 */
(() => {
  'use strict';

  // Resolve the site root from this script's own URL, so links work at any depth.
  const script = document.currentScript;
  const root = script ? script.src.replace(/assets\/js\/command-palette\.js.*$/, '') : '/';
  const onHome = !!document.getElementById('cine-intro');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  // The address comes from the page's own mailto link, so it is written in one place only.
  const mailLink = document.querySelector('a[href^="mailto:"]');
  const email = mailLink ? mailLink.getAttribute('href').slice(7).split('?')[0] : '';

  const home = (hash) => (onHome ? hash : `${root}${hash}`);
  const go = (href) => () => { window.location.href = href; };
  const open = (href) => () => { window.open(href, '_blank', 'noopener'); };

  const commands = [
    { group: 'Jump to', label: 'Experience', hint: 'Internships and roles', run: go(home('#experience')) },
    { group: 'Jump to', label: 'Projects', hint: 'Six projects in depth, four more', run: go(home('#projects')) },
    { group: 'Jump to', label: 'Skills', hint: 'Each tool, linked to the projects that use it', run: go(home('#skills')) },
    { group: 'Jump to', label: 'LeetCode', hint: 'Contest rating and streak', keywords: 'problem solving dsa', run: go(home('#leetcode')) },
    { group: 'Jump to', label: 'Leadership', hint: 'GDG on Campus, AWS Student Builder Group', keywords: 'gdg community', run: go(home('#leadership')) },
    { group: 'Jump to', label: 'Credentials', hint: 'Education and certifications', keywords: 'education certificates oracle aws', run: go(home('#education')) },
    { group: 'Jump to', label: 'Contact', hint: 'Email, LinkedIn, résumé', keywords: 'email hire', run: go(home('#contact')) },
    { group: 'Pages', label: 'About me', hint: 'The person behind the projects', run: go(`${root}about.html`) },
    { group: 'Pages', label: 'Experience in detail', hint: 'Full chapters', run: go(`${root}experience.html`) },
    { group: 'Case studies', label: 'RearView', hint: 'Bus history on a storage engine written from scratch', keywords: 'java lsm tree sediment rocksdb gtfs transit database', run: go(`${root}projects/rearview.html`) },
    { group: 'Case studies', label: 'PhantomGate', hint: 'Catches package names AI assistants invent', keywords: 'supply chain security slopsquatting npm pypi go', run: go(`${root}projects/phantomgate.html`) },
    { group: 'Case studies', label: 'Quorum OS', hint: 'Invoices checked, not trusted', keywords: 'invoice documents agents', run: go(`${root}projects/quorum.html`) },
    { group: 'Case studies', label: 'BarrierLens', hint: 'Keyboard-only accessibility auditor', keywords: 'a11y wcag playwright github action', run: go(`${root}projects/barrier-lens.html`) },
    { group: 'Case studies', label: 'Smarty', hint: 'Gym trainer and diet planner for Indian food', keywords: 'fitness nutrition calorie sakhi workout', run: go(`${root}projects/fitness-smarty.html`) },
    { group: 'Case studies', label: 'DarkStori', hint: 'Markdown pricing for perishables', keywords: 'quick commerce pricing lightgbm', run: go(`${root}projects/darkstori.html`) },
    { group: 'Case studies', label: 'MiniCloud', hint: 'Local AWS in Spring Boot', keywords: 'aws java spring mini-aws', run: go(`${root}projects/mini-aws.html`) },
    { group: 'More work', label: 'Sulcus', hint: 'Brain-tumour MRI research prototype', keywords: 'medical imaging onnx mri', run: go(home('#more-work-title')) },
    { group: 'More work', label: 'PackSentinel', hint: 'Scores npm packages before install', keywords: 'supply chain security npm scanner cyber', run: go(home('#more-work-title')) },
    { group: 'More work', label: 'WellFed', hint: 'Hackathon: a food allowance for hostel students', keywords: 'swiggy hackathon supabase', run: go(home('#more-work-title')) },
    email && { group: 'Actions', label: 'Copy email address', hint: email, keywords: 'mail contact', run: copyEmail, keepOpen: true },
    { group: 'Actions', label: 'Open résumé (PDF)', hint: 'Opens in a new tab', keywords: 'resume cv', run: open(`${root}assets/resume.pdf`) },
    { group: 'Actions', label: 'Replay the intro', hint: 'The 15-second opening', keywords: 'cinematic', run: go(`${root}?intro=1`) },
    { group: 'Elsewhere', label: 'GitHub', hint: 'github.com/AadityaUniyal', keywords: 'code source', run: open('https://github.com/AadityaUniyal') },
    { group: 'Elsewhere', label: 'LinkedIn', hint: 'Connect or message', run: open('https://www.linkedin.com/in/aaditya-uniyal-48ab7b342/') },
    { group: 'Elsewhere', label: 'LeetCode profile', hint: 'Aaditya_Cheeks', run: open('https://leetcode.com/u/Aaditya_Cheeks/') }
  ].filter(Boolean);

  // ── Markup ──────────────────────────────────────────────────────────────
  const dialog = document.createElement('div');
  dialog.className = 'cmdk';
  dialog.hidden = true;
  dialog.innerHTML = `
    <div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="cmdk-search">
        <span class="cmdk-prompt" aria-hidden="true">~$</span>
        <input class="cmdk-input" type="text" placeholder="Jump to a section, case study or action…"
          role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list"
          aria-label="Search commands" autocomplete="off" spellcheck="false">
        <kbd class="cmdk-esc">esc</kbd>
      </div>
      <ul class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Commands"></ul>
      <div class="cmdk-foot">
        <span aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> move</span><span aria-hidden="true"><kbd>↵</kbd> open</span>
        <span class="cmdk-status" role="status"></span>
      </div>
    </div>`;
  document.body.appendChild(dialog);

  const input = dialog.querySelector('.cmdk-input');
  const list = dialog.querySelector('.cmdk-list');
  const status = dialog.querySelector('.cmdk-status');
  let visible = [];
  let active = 0;
  let lastFocus = null;

  // Prefix beats substring beats ordered-subsequence, so "bl" still finds "BarrierLens".
  function score(cmd, q) {
    if (!q) return 1;
    const label = cmd.label.toLowerCase();
    if (label.startsWith(q)) return 100;
    const hay = `${label} ${cmd.group} ${cmd.hint || ''} ${cmd.keywords || ''}`.toLowerCase();
    if (hay.includes(q)) return 60;
    let i = 0;
    for (const ch of label) if (ch === q[i]) i += 1;
    return i === q.length ? 30 : 0;
  }

  function render() {
    const q = input.value.trim().toLowerCase();
    visible = commands
      .map((cmd, order) => ({ cmd, order, s: score(cmd, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => (b.s - a.s) || (a.order - b.order))
      .map((r) => r.cmd);
    active = Math.min(active, Math.max(visible.length - 1, 0));

    list.innerHTML = '';
    if (!visible.length) {
      list.innerHTML = '<li class="cmdk-empty">No match. Try “projects”, “resume” or “contact”.</li>';
      input.removeAttribute('aria-activedescendant');
      return;
    }
    let group = '';
    visible.forEach((cmd, i) => {
      if (!q && cmd.group !== group) {
        group = cmd.group;
        const head = document.createElement('li');
        head.className = 'cmdk-group';
        head.setAttribute('role', 'presentation');
        head.textContent = group;
        list.appendChild(head);
      }
      const li = document.createElement('li');
      li.className = 'cmdk-item';
      li.id = `cmdk-opt-${i}`;
      li.setAttribute('role', 'option');
      li.innerHTML = '<span class="cmdk-label"></span><span class="cmdk-hint"></span>';
      li.firstChild.textContent = cmd.label;
      li.lastChild.textContent = cmd.hint || '';
      li.addEventListener('mousemove', () => { if (active !== i) { active = i; highlight(); } });
      li.addEventListener('click', () => runAt(i));
      list.appendChild(li);
    });
    highlight();
  }

  function highlight() {
    list.querySelectorAll('.cmdk-item').forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
    const el = document.getElementById(`cmdk-opt-${active}`);
    if (el) {
      input.setAttribute('aria-activedescendant', el.id);
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  function runAt(i) {
    const cmd = visible[i];
    if (!cmd) return;
    if (!cmd.keepOpen) close(false);
    cmd.run();
  }

  function copyEmail() {
    const say = (msg) => { status.textContent = msg; setTimeout(() => { status.textContent = ''; }, 2400); };
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(() => say('✓ Email copied'), () => say(email));
    else say(email);
  }

  function openPalette() {
    if (!dialog.hidden) return;
    // The home page's intro owns the keyboard while it plays.
    if (document.documentElement.classList.contains('cine-lock')) return;
    lastFocus = document.activeElement;
    dialog.hidden = false;
    input.value = '';
    active = 0;
    status.textContent = '';
    render();
    requestAnimationFrame(() => {
      dialog.classList.add('is-open');
      input.focus();
    });
  }

  function close(restoreFocus = true) {
    if (dialog.hidden) return;
    dialog.classList.remove('is-open');
    dialog.hidden = true;
    if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // ── Events ──────────────────────────────────────────────────────────────
  input.addEventListener('input', () => { active = 0; render(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('keydown', (e) => {
    const n = Math.max(visible.length, 1);
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % n; highlight(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + n) % n; highlight(); }
    else if (e.key === 'Enter') { e.preventDefault(); runAt(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); } // keep focus inside the dialog
  });

  window.addEventListener('keydown', (e) => {
    const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.hidden) openPalette(); else close();
    } else if (e.key === '/' && !typing && dialog.hidden && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      openPalette();
    }
  });

  // Any element with data-cmdk opens the palette and shows this platform's shortcut.
  document.querySelectorAll('[data-cmdk]').forEach((btn) => {
    btn.addEventListener('click', openPalette);
    const key = btn.querySelector('.cmdk-trigger-key');
    if (key) key.textContent = isMac ? '⌘K' : 'Ctrl K';
  });

  window.openCommandPalette = openPalette;

  // A short note for anyone who opens the developer tools.
  if (!window.__auConsoleNote) {
    window.__auConsoleNote = true;
    console.log(
      '%c AU %c Hand-written HTML, CSS and JS. No framework, no build step.\n' +
      '%cPress %c' + (isMac ? '⌘K' : 'Ctrl K') + '%c on any page to jump around.\n' +
      'Source: https://github.com/AadityaUniyal',
      'background:#9ed4c3;color:#101210;font-weight:700;border-radius:3px;padding:2px 4px',
      'color:#ecebe4;font-weight:600',
      'color:#8d918a', 'color:#9ed4c3;font-weight:700', 'color:#8d918a'
    );
  }
})();
