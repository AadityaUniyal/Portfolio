/**
 * Shared phone navigation for index, about and experience pages.
 * Toggles the collapsed nav, keeps aria-expanded honest, and closes the menu on
 * link tap, outside tap, Escape, or when the viewport grows back to desktop width.
 */
(() => {
  const toggle = document.getElementById('mobile-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links || toggle.dataset.navReady) return;
  toggle.dataset.navReady = '1';
  toggle.setAttribute('aria-controls', 'nav-links');
  toggle.setAttribute('aria-expanded', 'false');

  const setOpen = (open) => {
    links.classList.toggle('mobile-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('nav-open', open);
  };
  setOpen(false);

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    setOpen(!links.classList.contains('mobile-open'));
  });
  links.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (links.classList.contains('mobile-open') && !links.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links.classList.contains('mobile-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 1025px)').addEventListener('change', (mq) => { if (mq.matches) setOpen(false); });
})();
