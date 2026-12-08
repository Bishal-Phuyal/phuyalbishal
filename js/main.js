(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle');
  const themeStorageKey = 'bishal-phuyal-theme';
  const systemTheme = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : { matches: false };
  let manualTheme = null;

  function getCurrentTheme() {
    return root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
  }

  function updateThemeButton() {
    if (!themeButton) return;
    themeButton.setAttribute('aria-pressed', String(getCurrentTheme() === 'dark'));
    themeButton.removeAttribute('disabled');
  }

  try {
    const savedTheme = window.localStorage.getItem(themeStorageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      manualTheme = savedTheme;
      root.dataset.theme = savedTheme;
    }
  } catch (error) {
    // Storage can be blocked; theme selection still works for this visit.
  }

  if (themeButton) {
    updateThemeButton();
    themeButton.addEventListener('click', () => {
      const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      manualTheme = nextTheme;
      root.dataset.theme = nextTheme;
      updateThemeButton();

      try {
        window.localStorage.setItem(themeStorageKey, nextTheme);
      } catch (error) {
        // Keep the current in-memory choice even when persistence is unavailable.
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

  const filterButtons = Array.from(document.querySelectorAll('.project-filters [data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('#project-list article[data-categories]'));
  const filterStatus = document.getElementById('project-filter-status');

  if (filterButtons.length && projectCards.length && filterStatus) {
    function applyProjectFilter(selectedFilter) {
      let visibleCount = 0;

      projectCards.forEach((card) => {
        const categories = card.dataset.categories.split(/\s+/);
        const isVisible = selectedFilter === 'all' || categories.includes(selectedFilter);
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === selectedFilter));
      });

      filterStatus.textContent = `Showing ${visibleCount} of ${projectCards.length} example project topics.`;
    }

    filterButtons.forEach((button) => {
      button.removeAttribute('disabled');
      button.addEventListener('click', () => applyProjectFilter(button.dataset.filter));
    });
    applyProjectFilter('all');
  }

  const contactForm = document.getElementById('contact-form');
  const contactFields = document.getElementById('contact-fields');
  const contactStatus = document.getElementById('contact-status');
  const contactSubmit = document.getElementById('contact-submit');
  const placeholderKey = 'YOUR_WEB3FORMS_ACCESS_KEY';

  if (contactForm && contactFields && contactStatus && contactSubmit) {
    const accessKey = (contactForm.dataset.web3formsAccessKey || '').trim();
    const isConfigured = accessKey !== '' && accessKey !== placeholderKey;

    if (isConfigured) {
      contactFields.disabled = false;
      contactStatus.textContent = 'Ready to submit. Your name, email, and message will be sent to Web3Forms.';
    } else {
      contactFields.disabled = true;
      contactStatus.textContent = 'Inactive: the Web3Forms access key is still a placeholder. This form does not send or store information.';
    }

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const currentKey = (contactForm.dataset.web3formsAccessKey || '').trim();
      if (!currentKey || currentKey === placeholderKey) {
        contactFields.disabled = true;
        contactStatus.textContent = 'Not sent. Configure a real Web3Forms access key before using this form.';
        return;
      }

      if (!contactForm.reportValidity()) return;

      const payload = new FormData(contactForm);
      payload.append('access_key', currentKey);
      contactSubmit.disabled = true;
      contactStatus.textContent = 'Sending your message to Web3Forms…';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: payload,
          headers: { Accept: 'application/json' },
        });
        const result = await response.json();

        if (response.ok && result.success === true) {
          contactForm.reset();
          contactStatus.textContent = 'Web3Forms confirmed that your message was submitted.';
        } else {
          contactStatus.textContent = 'Your message was not confirmed as sent. Please try again later.';
        }
      } catch (error) {
        contactStatus.textContent = 'The form could not confirm delivery. Please try again later.';
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }
})();
