(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle');
  const themeLabel = themeButton?.querySelector('.theme-label');
  const storageKey = 'bishal-phuyal-theme';
  const systemTheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  let manualTheme = null;

  const currentTheme = () => root.dataset.theme || (systemTheme?.matches ? 'dark' : 'light');

  function syncThemeButton() {
    if (!themeButton) return;
    const dark = currentTheme() === 'dark';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    if (themeLabel) themeLabel.textContent = dark ? 'Light' : 'Dark';
  }

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') {
      manualTheme = saved;
      root.dataset.theme = saved;
    }
  } catch (_) {}

  syncThemeButton();
  themeButton?.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    manualTheme = next;
    root.dataset.theme = next;
    syncThemeButton();
    try { localStorage.setItem(storageKey, next); } catch (_) {}
  });

  systemTheme?.addEventListener?.('change', () => {
    if (manualTheme === null) syncThemeButton();
  });

  const navToggle = document.getElementById('nav-toggle');
  const navPanel = document.getElementById('primary-navigation');
  const navLinks = [...document.querySelectorAll('.nav-list a[href^="#"]')];

  function closeMenu(returnFocus = false) {
    if (!navToggle || !navPanel) return;
    navPanel.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) navToggle.focus();
  }

  navToggle?.addEventListener('click', () => {
    const opening = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(opening));
    navToggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    navPanel?.classList.toggle('is-open', opening);
  });

  navLinks.forEach((link) => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu(true);
  });
  document.addEventListener('click', (event) => {
    if (navPanel?.classList.contains('is-open') && !event.target.closest('.header-inner')) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 680) closeMenu();
  }, { passive: true });

  const sections = navLinks.map((link) => document.querySelector(link.hash)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.removeAttribute('aria-current'));
        const active = navLinks.find((link) => link.hash === '#' + entry.target.id);
        active?.setAttribute('aria-current', 'location');
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  const progress = document.getElementById('reading-progress');
  let ticking = false;
  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = Math.min(100, Math.max(0, percent)) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  const lightbox = document.getElementById('map-lightbox');
  const mapTrigger = document.getElementById('map-trigger');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  mapTrigger?.addEventListener('click', () => {
    if (typeof lightbox?.showModal === 'function') lightbox.showModal();
  });
  lightboxClose?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox?.addEventListener('close', () => mapTrigger?.focus());

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const copyEmailButton = document.getElementById('copy-email');
  const contactStatus = document.getElementById('contact-status');
  const emailValue = document.getElementById('copy-email-value');
  copyEmailButton?.addEventListener('click', async () => {
    const email = emailValue?.textContent?.trim();
    if (!email || !contactStatus) return;
    try {
      await navigator.clipboard.writeText(email);
      contactStatus.textContent = 'Copied. Paste this address into Gmail or your preferred email service.';
    } catch (_) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(emailValue);
      selection?.removeAllRanges();
      selection?.addRange(range);
      contactStatus.textContent = 'Email selected. Press Ctrl+C to copy, then paste it into your email service.';
    }
  });
})();
