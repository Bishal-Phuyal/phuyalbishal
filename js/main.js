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

  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  const submitButton = document.getElementById('contact-submit');
  const fallbackLink = document.getElementById('contact-fallback');

  function createDraftUrl(form) {
    const action = form.getAttribute('action') || '';
    const recipient = action.replace(/^mailto:/i, '').split('?')[0];
    if (!action.toLowerCase().startsWith('mailto:') || !recipient) return null;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = 'Portfolio contact from ' + name;
    const body = 'Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message;
    return 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function openEmailDraft(form) {
    const url = createDraftUrl(form);
    if (!url) {
      if (contactStatus) contactStatus.textContent = 'The email draft could not be prepared. Please try again later.';
      return;
    }
    if (contactStatus) contactStatus.textContent = 'Opening your email app. Review the draft and send it there.';
    window.location.href = url;
  }

  if (contactForm && contactStatus && submitButton) {
    const required = [
      ['contact-name', 'Please enter your name.'],
      ['contact-email', 'Please enter your email address.'],
      ['contact-message', 'Please enter a message.']
    ];
    required.forEach(([id]) => {
      document.getElementById(id)?.addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitButton.disabled || !contactForm.reportValidity()) return;
      const missing = required.find(([id]) => !document.getElementById(id).value.trim());
      if (missing) {
        const field = document.getElementById(missing[0]);
        field.setCustomValidity(missing[1]);
        field.reportValidity();
        return;
      }
      if (fallbackLink) fallbackLink.hidden = true;
      const data = new FormData(contactForm);
      if (String(data.get('company') || '').trim()) {
        contactStatus.textContent = 'This submission could not be accepted.';
        return;
      }

      const key = (contactForm.dataset.web3formsKey || '').trim();
      if (!key) {
        openEmailDraft(contactForm);
        return;
      }

      submitButton.disabled = true;
      submitButton.innerHTML = 'Sending…';
      contactStatus.textContent = 'Submitting your message…';
      const payload = new FormData(contactForm);
      payload.set('access_key', key);
      payload.set('subject', 'Portfolio contact from ' + String(data.get('name') || '').trim());
      payload.delete('company');

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: payload,
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error('Form service rejected the submission.');
        contactForm.reset();
        contactStatus.textContent = 'Your message was accepted by the form service. Thank you.';
      } catch (_) {
        const draft = createDraftUrl(contactForm);
        if (fallbackLink && draft) {
          fallbackLink.href = draft;
          fallbackLink.hidden = false;
          contactStatus.textContent = 'The form service was unavailable. You can use the email draft instead.';
        } else {
          contactStatus.textContent = 'The form service was unavailable. Please use the email link on this page.';
        }
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Send a message <span aria-hidden="true">↗</span>';
      }
    });
  }
})();