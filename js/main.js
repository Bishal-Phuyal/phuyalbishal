(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle');
  const storageKey = 'bishal-phuyal-theme';
  const systemTheme = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : { matches: false };
  let manualTheme = null;

  function currentTheme() {
    return root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
  }

  function updateThemeButton() {
    if (!themeButton) return;
    themeButton.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
    themeButton.removeAttribute('disabled');
  }

  try {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      manualTheme = savedTheme;
      root.dataset.theme = savedTheme;
    }
  } catch (error) {
    // Storage can be unavailable; theme switching remains available this visit.
  }

  if (themeButton) {
    updateThemeButton();
    themeButton.addEventListener('click', () => {
      const nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
      manualTheme = nextTheme;
      root.dataset.theme = nextTheme;
      updateThemeButton();

      try {
        window.localStorage.setItem(storageKey, nextTheme);
      } catch (error) {
        // Keep the selected theme for this visit when storage is blocked.
      }
    });
  }

  if (typeof systemTheme.addEventListener === 'function') {
    systemTheme.addEventListener('change', () => {
      if (manualTheme === null) updateThemeButton();
    });
  } else if (typeof systemTheme.addListener === 'function') {
    systemTheme.addListener(() => {
      if (manualTheme === null) updateThemeButton();
    });
  }

  const navLinks = [...document.querySelectorAll('.nav-list a[href^="#"]')];
  const navTargets = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navTargets.length) {
    const navObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of navLinks) link.removeAttribute('aria-current');
        const activeLink = navLinks.find((link) => link.hash === `#${entry.target.id}`);
        if (activeLink) activeLink.setAttribute('aria-current', 'location');
      }
    }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });

    navTargets.forEach((target) => navObserver.observe(target));
  }

  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  const submitButton = document.getElementById('contact-submit');
  const fallbackLink = document.getElementById('contact-fallback');

  function createDraftUrl(form) {
    const action = form.getAttribute('action') || '';
    const recipient = action.replace(/^mailto:/i, '').split('?')[0];
    if (!action.toLowerCase().startsWith('mailto:') || !recipient) return null;

    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = `Portfolio contact from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function openEmailDraft(form) {
    const draftUrl = createDraftUrl(form);
    if (!draftUrl) {
      contactStatus.textContent = 'The email draft could not be prepared. Please try again later.';
      return;
    }

    contactStatus.textContent = 'Opening your email app with a prefilled draft. Review it and send it there; this site cannot confirm delivery.';
    window.location.href = draftUrl;
  }

  if (contactForm && contactStatus && submitButton) {
    const requiredFields = [
      { id: 'contact-name', message: 'Enter your name.' },
      { id: 'contact-email', message: 'Enter your email address.' },
      { id: 'contact-message', message: 'Enter a message.' }
    ];
    requiredFields.forEach(({ id }) => {
      document.getElementById(id)?.addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity() || submitButton.disabled) return;
      const emptyField = requiredFields.find(({ id }) => !document.getElementById(id).value.trim());
      if (emptyField) {
        const field = document.getElementById(emptyField.id);
        field.setCustomValidity(emptyField.message);
        field.reportValidity();
        return;
      }
      if (fallbackLink) fallbackLink.hidden = true;

      const formData = new FormData(contactForm);
      if (String(formData.get('company') || '').trim()) {
        contactStatus.textContent = 'This submission could not be accepted. Please review the form and try again.';
        return;
      }

      const accessKey = contactForm.dataset.web3formsKey.trim();
      if (!accessKey) {
        openEmailDraft(contactForm);
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = 'Preparing message…';
      contactStatus.textContent = 'Submitting your message to the configured form service…';

      const requestData = new FormData(contactForm);
      requestData.set('access_key', accessKey);
      requestData.set('subject', `Portfolio contact from ${String(formData.get('name') || '').trim()}`);
      requestData.delete('company');

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: requestData,
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error('The configured service did not accept this message.');
        }

        contactForm.reset();
        contactStatus.textContent = 'The form service accepted your message. Email delivery depends on that service; this site cannot independently confirm delivery.';
      } catch (error) {
        const draftUrl = createDraftUrl(contactForm);
        if (fallbackLink && draftUrl) {
          fallbackLink.href = draftUrl;
          fallbackLink.hidden = false;
          fallbackLink.focus();
          contactStatus.textContent = 'The form service could not be reached or did not accept the message. Use the link to open a prefilled draft, then review and send it.';
        } else {
          contactStatus.textContent = 'The form service could not be reached or did not accept the message, and the email-draft fallback is unavailable.';
        }
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Prepare message';
      }
    });
  }
})();
