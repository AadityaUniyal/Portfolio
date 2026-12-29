/**
 * Skills proof map: links each tool in the Skills section to the projects that use it.
 * Hover or focus a tool to preview, click to pin. Hover a project to light up its stack.
 * The mapping lives in the markup (data-used-in on each .skill-pill).
 */
(() => {
  'use strict';

  const grid = document.getElementById('skills-grid');
  const proof = document.getElementById('skills-proof');
  if (!grid || !proof) return;

  const text = document.getElementById('skills-proof-text');
  const idle = text.textContent;
  const pills = [...grid.querySelectorAll('.skill-pill[data-used-in]')];
  const projects = [...proof.querySelectorAll('[data-project]')];
  const nameOf = Object.fromEntries(projects.map((p) => [p.dataset.project, p.textContent.trim()]));
  const usedIn = (pill) => pill.dataset.usedIn.split(/\s+/).filter(Boolean);
  const label = (pill) => pill.firstChild.textContent.trim();
  let pinned = null;

  function list(names) {
    if (names.length < 2) return names.join('');
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }

  function clear() {
    grid.classList.remove('is-mapping');
    proof.classList.remove('is-mapping');
    pills.forEach((p) => p.classList.remove('is-lit', 'is-pinned'));
    projects.forEach((p) => p.classList.remove('is-lit'));
    text.textContent = idle;
  }

  function showSkill(pill) {
    clear();
    const ids = usedIn(pill);
    grid.classList.add('is-mapping');
    proof.classList.add('is-mapping');
    pill.classList.add('is-lit');
    if (pill === pinned) pill.classList.add('is-pinned');
    projects.forEach((p) => p.classList.toggle('is-lit', ids.includes(p.dataset.project)));
    const featured = ids.filter((id) => id !== 'site').map((id) => nameOf[id]);
    const onSite = ids.includes('site');
    let line;
    if (featured.length === projects.filter((p) => p.dataset.project !== 'site').length) line = 'used in every project with a case study';
    else if (featured.length) line = `used in ${list(featured)}`;
    else line = 'used to build this site, by hand, with no framework';
    if (featured.length && onSite) line += ', and in this site';
    text.textContent = `${label(pill)} → ${line}.`;
  }

  function showProject(id) {
    clear();
    const stack = pills.filter((p) => usedIn(p).includes(id));
    grid.classList.add('is-mapping');
    proof.classList.add('is-mapping');
    stack.forEach((p) => p.classList.add('is-lit'));
    projects.forEach((p) => p.classList.toggle('is-lit', p.dataset.project === id));
    text.textContent = `${nameOf[id]} → ${stack.length} of the tools above: ${list(stack.map(label))}.`;
  }

  const restore = () => (pinned ? showSkill(pinned) : clear());

  pills.forEach((pill) => {
    pill.setAttribute('aria-pressed', 'false');
    pill.addEventListener('mouseenter', () => showSkill(pill));
    pill.addEventListener('focus', () => showSkill(pill));
    pill.addEventListener('mouseleave', restore);
    pill.addEventListener('blur', restore);
    pill.addEventListener('click', () => {
      if (pinned) pinned.setAttribute('aria-pressed', 'false');
      pinned = pinned === pill ? null : pill;
      if (pinned) pinned.setAttribute('aria-pressed', 'true');
      restore();
    });
  });

  projects.forEach((p) => {
    p.addEventListener('mouseenter', () => showProject(p.dataset.project));
    p.addEventListener('focus', () => showProject(p.dataset.project));
    p.addEventListener('mouseleave', restore);
    p.addEventListener('blur', restore);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pinned) {
      pinned.setAttribute('aria-pressed', 'false');
      pinned = null;
      clear();
    }
  });
})();
