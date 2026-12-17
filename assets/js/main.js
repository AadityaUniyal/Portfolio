/**
 * main.js — Core orchestration for Aaditya Uniyal's Portfolio
 * Pure vanilla JS, IIFE pattern for file:// and offline compatibility.
 */
(function () {
  'use strict';

  // ═════════════════════════════════════════════════════════════════════════
  // 1. TYPEWRITER EFFECT
  // ═════════════════════════════════════════════════════════════════════════
  function initTypewriter() {
    const el = document.getElementById('dynamic-role');
    if (!el) return;

    const roles = [
      'AI-assisted products',
      'Backend systems',
      'Cloud infrastructure',
      'Applied machine learning'
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 100;

    function tick() {
      const current = roles[roleIndex];
      if (isDeleting) {
        el.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        delay = 45;
      } else {
        el.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        delay = 100;
      }

      if (!isDeleting && charIndex === current.length) {
        delay = 2400; // Pause on complete word
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
      }

      setTimeout(tick, delay);
    }
    tick();
  }

  // ═════════════════════════════════════════════════════════════════════════
  // 2. 3D MAGNETIC TILT EFFECT ON CARDS
  // ═════════════════════════════════════════════════════════════════════════
  function init3DTilt() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const cards = document.querySelectorAll('.project-card, .portrait-frame, .desk-rig-frame');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const rotateX = -(y / (rect.height / 2)) * 5;
        const rotateY = (x / (rect.width / 2)) * 5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  // ═════════════════════════════════════════════════════════════════════════
  // 3. PROJECT FILTERING
  // ═════════════════════════════════════════════════════════════════════════
  function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        cards.forEach((card) => {
          const cardCat = card.getAttribute('data-category') || '';
          if (category === 'all' || cardCat.includes(category)) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });

        if (window.AudioEngine) window.AudioEngine.playClick();
      });
    });
  }

  // ═════════════════════════════════════════════════════════════════════════
  // 4. PROJECT ARCHITECTURE DEEP-DIVE MODAL
  // ═════════════════════════════════════════════════════════════════════════
  function initProjectModal() {
    const modalBackdrop = document.getElementById('project-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalProblem = document.getElementById('modal-problem');
    const modalSolution = document.getElementById('modal-solution');
    const modalArch = document.getElementById('modal-arch');
    const modalHighlights = document.getElementById('modal-highlights');
    const modalGithubLink = document.getElementById('modal-github-link');
    const modalDemoLink = document.getElementById('modal-demo-link');

    if (!modalBackdrop) return;

    let lastFocus = null;

    function openModal(projectId) {
      if (!window.PORTFOLIO_DATA || !window.PORTFOLIO_DATA.projects) return;
      const project = window.PORTFOLIO_DATA.projects.find((p) => p.id === projectId);
      if (!project) return;

      modalTitle.textContent = project.title;
      modalSubtitle.textContent = project.tagline;
      modalProblem.textContent = project.problem;
      modalSolution.textContent = project.solution;
      modalArch.textContent = project.architecture;

      modalHighlights.innerHTML = '';
      if (project.description) {
        const li1 = document.createElement('li');
        li1.className = 'exp-bullet-item';
        li1.innerHTML = `<strong>Engineering Impact:</strong> ${project.impact}`;
        modalHighlights.appendChild(li1);

        const li2 = document.createElement('li');
        li2.className = 'exp-bullet-item';
        li2.innerHTML = `<strong>Core Stack:</strong> ${project.tech.join(' • ')}`;
        modalHighlights.appendChild(li2);
      }

      modalGithubLink.href = project.github || 'https://github.com/AadityaUniyal';
      if (project.demo) {
        modalDemoLink.style.display = 'inline-flex';
        modalDemoLink.href = project.demo;
      } else {
        modalDemoLink.style.display = 'none';
      }

      lastFocus = document.activeElement;
      modalBackdrop.classList.add('open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      modalBackdrop.setAttribute('aria-modal', 'true');
      document.documentElement.classList.add('modal-open');
      if (modalCloseBtn) modalCloseBtn.focus({ preventScroll: true });
      if (window.AudioEngine) window.AudioEngine.playChime();
    }

    function closeModal() {
      if (!modalBackdrop.classList.contains('open')) return;
      modalBackdrop.classList.remove('open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('modal-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      if (window.AudioEngine) window.AudioEngine.playClick();
    }

    document.querySelectorAll('.project-inspect-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-project');
        openModal(id);
      });
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    window.openProjectModalById = openModal;
  }

  // 5. Command palette: handled by assets/js/command-palette.js (shared with every page).

  // ═════════════════════════════════════════════════════════════════════════
  // 6. 1-CLICK EMAIL CLIPBOARD COPY
  // ═════════════════════════════════════════════════════════════════════════
  function copyEmail() {
    const email = 'aaditya.uniyal22@gmail.com';
    const toast = document.getElementById('toast-notice');

    navigator.clipboard.writeText(email).then(() => {
      if (toast) {
        toast.textContent = `✓ Copied: ${email}`;
        toast.classList.add('show');
        if (window.AudioEngine) window.AudioEngine.playSuccess();
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
    }).catch(() => {
      prompt('Copy email:', email);
    });
  }

  function initEmailCopy() {
    const btn = document.getElementById('copy-email-btn');
    if (btn) btn.addEventListener('click', copyEmail);
  }

  // 7. Mobile menu: handled by assets/js/mobile-nav.js (shared with the other pages).

  // ═════════════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ═════════════════════════════════════════════════════════════════════════
  // Open the collapsed credentials list when a link points inside it.
  function initCredentialDisclosure() {
    const more = document.getElementById('cred-more');
    if (!more) return;
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target && more.contains(target)) more.open = true;
      });
    });
  }

  // Live local time in Dehradun, so visitors in other time zones know when to expect a reply.
  function initLocalTime() {
    const el = document.getElementById('local-time');
    if (!el || !window.Intl) return;
    const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
    const sameZone = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Kolkata'
      || new Date().getTimezoneOffset() === -330;
    const tick = () => {
      const time = fmt.format(new Date()).replace(/\s?(am|pm)$/i, (m) => ` ${m.trim().toUpperCase()}`);
      el.textContent = sameZone ? `· ${time}, same time zone as you` : `· ${time} there now`;
      el.title = 'India Standard Time, UTC+5:30';
    };
    tick();
    setInterval(tick, 30000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTypewriter();
    init3DTilt();
    initProjectFilters();
    initProjectModal();
    initEmailCopy();
    initCredentialDisclosure();
    initLocalTime();
  });
})();
