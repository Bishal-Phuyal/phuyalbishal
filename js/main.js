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
    // Storage may be blocked; the theme control still works for this visit.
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
        // Keep the current choice in memory when storage is unavailable.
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
})();
