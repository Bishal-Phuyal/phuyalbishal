(() => {
  'use strict';

  const root = document.documentElement;
  const themeStorageKey = 'bishal-phuyal-theme';

  // 0. Subtle Entrance Transitions (Hero Stagger + IntersectionObserver Viewport Reveals)
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));

  if (root.classList.contains('anim-ready')) {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      root.classList.remove('anim-ready');
      revealNodes.forEach((el) => el.classList.add('is-revealed'));
    } else {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          root.classList.add('anim-in');
        });
      });

      if ('IntersectionObserver' in window && revealNodes.length > 0) {
        const observer = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );
        revealNodes.forEach((el) => observer.observe(el));
      } else {
        revealNodes.forEach((el) => el.classList.add('is-revealed'));
      }
    }
  } else {
    revealNodes.forEach((el) => el.classList.add('is-revealed'));
  }

  // 1. Theme Persistence & Switching
  const themeToggleBtns = Array.from(document.querySelectorAll('[data-theme-toggle]'));

  function getActiveTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function applyTheme(nextTheme) {
    if (nextTheme !== 'light' && nextTheme !== 'dark') return;
    root.dataset.theme = nextTheme;
    themeToggleBtns.forEach((btn) => {
      if (btn.getAttribute('role') === 'switch') {
        btn.setAttribute('aria-checked', String(nextTheme === 'light'));
      }
    });
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch (_err) {
      // Optional storage
    }
  }

  themeToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(getActiveTheme() === 'dark' ? 'light' : 'dark');
    });
  });

  applyTheme(getActiveTheme());

  // 2. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));
  const desktopMq = window.matchMedia('(min-width: 961px)');

  function openDrawer() {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileDrawer.hidden = false;
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    mobileMenuBtn.textContent = 'Close';
  }

  function closeDrawer(restoreFocus = false) {
    if (!mobileMenuBtn || !mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.textContent = 'Menu';
    if (restoreFocus) mobileMenuBtn.focus();
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      if (mobileDrawer.hidden) {
        openDrawer();
      } else {
        closeDrawer(false);
      }
    });

    mobileLinks.forEach((link) => link.addEventListener('click', () => closeDrawer(false)));

    document.addEventListener('click', (event) => {
      if (mobileDrawer.hidden) return;
      if (mobileDrawer.contains(event.target) || mobileMenuBtn.contains(event.target)) return;
      closeDrawer(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        closeDrawer(true);
      }
    });

    if (typeof desktopMq.addEventListener === 'function') {
      desktopMq.addEventListener('change', (mq) => {
        if (mq.matches) closeDrawer(false);
      });
    }
  }

  // 3. Print CV Trigger (/cv.html)
  const printCvBtn = document.getElementById('print-cv-btn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  // 4. Copy Email Button (/contact.html)
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'bishal1phuyal@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          copyEmailBtn.textContent = 'Copied';
          window.setTimeout(() => {
            copyEmailBtn.textContent = 'Copy Email';
          }, 2000);
        }
      } catch (_err) {
        copyEmailBtn.textContent = email;
      }
    });
  }

  // 5. Contact Form Submission (/contact.html: Web3Forms if configured -> /api/contact -> mailto fallback)
  const contactForm = document.getElementById('contactForm');
  const senderName = document.getElementById('senderName');
  const senderEmail = document.getElementById('senderEmail');
  const senderSubject = document.getElementById('senderSubject');
  const senderMsg = document.getElementById('senderMsg');
  const charCount = document.getElementById('charCount');
  const formStatus = document.getElementById('formStatus');
  const contactSubmit = document.getElementById('contactSubmit');
  const placeholderKey = 'YOUR_WEB3FORMS_ACCESS_KEY';
  const targetEmail = 'bishal1phuyal@gmail.com';

  function setFormStatus(text, tone = 'neutral') {
    if (!formStatus) return;
    formStatus.textContent = text;
    if (tone === 'neutral') {
      formStatus.removeAttribute('data-tone');
    } else {
      formStatus.dataset.tone = tone;
    }
  }

  function buildMailtoHref(nameVal, emailVal, subjectVal, messageVal) {
    const recipient = (contactForm?.dataset.email || targetEmail).trim();
    const subjectLine = subjectVal
      ? `${subjectVal}${nameVal ? ` — from ${nameVal}` : ''}`
      : (nameVal ? `Portfolio Inquiry from ${nameVal}` : 'Portfolio Inquiry');
    const body = [
      nameVal ? `Name: ${nameVal}` : '',
      emailVal ? `Email: ${emailVal}` : '',
      subjectVal ? `Subject: ${subjectVal}` : '',
      messageVal ? `\n${messageVal}` : '',
    ].filter(Boolean).join('\n');

    return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(body)}`;
  }

  function showDirectEmailFallback(nameVal, emailVal, subjectVal, messageVal) {
    if (!formStatus) return;
    const recipient = (contactForm?.dataset.email || targetEmail).trim();
    formStatus.removeAttribute('data-tone');
    formStatus.textContent = '';

    const note = document.createElement('span');
    note.textContent = 'Direct delivery is unavailable on static hosts. ';

    const mailLink = document.createElement('a');
    mailLink.className = 'text-link';
    mailLink.href = buildMailtoHref(nameVal, emailVal, subjectVal, messageVal);
    mailLink.textContent = 'Open in email app';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'inline-text-btn';
    copyBtn.textContent = `Copy ${recipient}`;
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(recipient);
          copyBtn.textContent = 'Copied';
        }
      } catch (_err) {
        copyBtn.textContent = recipient;
      }
    });

    formStatus.append(note, mailLink, copyBtn);
  }

  if (senderMsg && charCount) {
    const updateCounter = () => {
      charCount.textContent = `${senderMsg.value.length} / 1000`;
    };
    senderMsg.addEventListener('input', updateCounter);
    updateCounter();
  }

  if (contactForm && contactSubmit) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!contactForm.reportValidity()) {
        setFormStatus('Please enter your name, a valid email address, and your message.', 'error');
        return;
      }

      const nameVal = senderName ? senderName.value.trim() : '';
      const emailVal = senderEmail ? senderEmail.value.trim() : '';
      const subjectVal = senderSubject ? senderSubject.value.trim() : '';
      const messageVal = senderMsg ? senderMsg.value.trim() : '';
      const web3Key = (contactForm.dataset.web3formsAccessKey || '').trim();

      contactSubmit.disabled = true;
      setFormStatus('Sending message…');

      try {
        if (web3Key && web3Key !== placeholderKey) {
          const payload = new FormData(contactForm);
          payload.append('access_key', web3Key);
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: payload,
            headers: { Accept: 'application/json' },
          });
          const result = await response.json();

          if (response.ok && result.success === true) {
            contactForm.reset();
            if (charCount) charCount.textContent = '0 / 1000';
            setFormStatus('Message sent. Thank you for reaching out.', 'success');
            return;
          }
        }

        const apiResponse = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            subject: subjectVal,
            message: messageVal,
          }),
        });

        const contentType = apiResponse.headers.get('content-type') || '';
        if (apiResponse.ok && contentType.includes('application/json')) {
          const data = await apiResponse.json();
          if (data.ok) {
            contactForm.reset();
            if (charCount) charCount.textContent = '0 / 1000';
            setFormStatus(data.message || 'Thank you. Your message has been received.', 'success');
            return;
          }
        }

        if (apiResponse.status === 400 && contentType.includes('application/json')) {
          const errData = await apiResponse.json();
          setFormStatus(errData.error || 'Please check your input and try again.', 'error');
          return;
        }

        showDirectEmailFallback(nameVal, emailVal, subjectVal, messageVal);
      } catch (_err) {
        showDirectEmailFallback(nameVal, emailVal, subjectVal, messageVal);
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }

  // 6. Survey Sheet Zoom & Pan Lightbox (/fieldwork.html)
  const sheetModal = document.getElementById('sheetModal');
  const openSheetModalBtn = document.getElementById('openSheetModalBtn');
  const openSheetImageBtn = document.getElementById('openSheetImageBtn');
  const closeSheetModalBtn = document.getElementById('closeSheetModalBtn');
  const lightboxSheet = document.getElementById('lightboxSheet');
  const lightboxImage = document.getElementById('lightboxImage');
  const zoomReadout = document.getElementById('lightboxZoomReadout');
  const zoomBtns = Array.from(document.querySelectorAll('.zoom-btn[data-zoom-action]'));

  const zoomSteps = [100, 125, 150, 200, 250];
  let currentZoom = 'fit';
  let lastTriggerEl = null;

  function applyZoom(mode) {
    currentZoom = mode;
    if (lightboxImage && lightboxSheet) {
      if (mode === 'fit') {
        lightboxImage.style.width = '100%';
        lightboxSheet.classList.remove('is-zoomed');
        if (zoomReadout) zoomReadout.textContent = 'Fit';
      } else {
        lightboxImage.style.width = `${mode}%`;
        lightboxSheet.classList.add('is-zoomed');
        if (zoomReadout) zoomReadout.textContent = `${mode}%`;
      }
    }
    zoomBtns.forEach((btn) => {
      const action = btn.dataset.zoomAction;
      if (action === 'in' || action === 'out') return;
      btn.setAttribute('aria-pressed', String(action === String(mode)));
    });
  }

  function openSheetModal(triggerEl) {
    if (!sheetModal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    applyZoom('fit');
    sheetModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (closeSheetModalBtn) closeSheetModalBtn.focus();
  }

  function closeSheetModal() {
    if (!sheetModal || sheetModal.hidden) return;
    applyZoom('fit');
    sheetModal.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  zoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.zoomAction;
      if (action === 'fit') {
        applyZoom('fit');
        if (lightboxSheet) lightboxSheet.scrollTo({ top: 0, left: 0 });
        return;
      }
      if (action === 'in') {
        const next = currentZoom === 'fit' ? 125 : (zoomSteps.find((z) => z > Number(currentZoom)) || 250);
        applyZoom(next);
        return;
      }
      if (action === 'out') {
        if (currentZoom === 'fit' || Number(currentZoom) <= 100) {
          applyZoom('fit');
        } else {
          const prev = [...zoomSteps].reverse().find((z) => z < Number(currentZoom)) || 'fit';
          applyZoom(prev);
        }
        return;
      }
      const pct = Number(action);
      if (!Number.isNaN(pct)) applyZoom(pct);
    });
  });

  if (lightboxSheet) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;

    lightboxSheet.addEventListener('pointerdown', (event) => {
      if (currentZoom === 'fit' || event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      startLeft = lightboxSheet.scrollLeft;
      startTop = lightboxSheet.scrollTop;
      lightboxSheet.classList.add('is-dragging');
      lightboxSheet.setPointerCapture(event.pointerId);
    });

    lightboxSheet.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      lightboxSheet.scrollLeft = startLeft - (event.clientX - startX);
      lightboxSheet.scrollTop = startTop - (event.clientY - startY);
    });

    const stopDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      lightboxSheet.classList.remove('is-dragging');
      if (event.pointerId !== undefined && lightboxSheet.hasPointerCapture(event.pointerId)) {
        lightboxSheet.releasePointerCapture(event.pointerId);
      }
    };

    lightboxSheet.addEventListener('pointerup', stopDrag);
    lightboxSheet.addEventListener('pointercancel', stopDrag);
    lightboxSheet.addEventListener('dblclick', () => {
      if (currentZoom === 'fit') applyZoom(150);
      else {
        applyZoom('fit');
        lightboxSheet.scrollTo({ top: 0, left: 0 });
      }
    });
  }

  if (openSheetModalBtn) openSheetModalBtn.addEventListener('click', () => openSheetModal(openSheetModalBtn));
  if (openSheetImageBtn) openSheetImageBtn.addEventListener('click', () => openSheetModal(openSheetImageBtn));
  if (closeSheetModalBtn) closeSheetModalBtn.addEventListener('click', closeSheetModal);

  if (sheetModal) {
    sheetModal.addEventListener('click', (event) => {
      if (event.target === sheetModal) closeSheetModal();
    });

    document.addEventListener('keydown', (event) => {
      if (sheetModal.hidden) return;
      if (event.key === 'Escape') {
        closeSheetModal();
        return;
      }
      if (event.key === 'Tab') {
        const focusables = Array.from(
          sheetModal.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
