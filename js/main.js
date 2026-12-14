(() => {
  'use strict';

  const root = document.documentElement;
  const themeStorageKey = 'bishal-phuyal-theme';

  // 1. Theme Persistence & Switching (index.html + cv.html)
  const themeToggleBtns = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  const themeLabels = Array.from(document.querySelectorAll('[data-theme-label]'));
  const cvThemeBtns = Array.from(document.querySelectorAll('.theme-btn[data-theme-value]'));

  function getActiveTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  let themeTransitionTimer = null;

  function applyTheme(nextTheme, animate = false) {
    if (nextTheme !== 'light' && nextTheme !== 'dark') return;
    if (animate) {
      root.classList.add('theme-transitioning');
      window.clearTimeout(themeTransitionTimer);
      themeTransitionTimer = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 380);
    }
    root.dataset.theme = nextTheme;
    themeToggleBtns.forEach((btn) => {
      if (btn.getAttribute('role') === 'switch') {
        btn.setAttribute('aria-checked', String(nextTheme === 'light'));
      }
    });
    themeLabels.forEach((el) => {
      el.textContent = nextTheme === 'dark' ? 'Light' : 'Dark';
    });
    cvThemeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeValue === nextTheme));
    });
    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch (_err) {
      // Optional storage
    }
  }

  themeToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(getActiveTheme() === 'dark' ? 'light' : 'dark', true);
    });
  });

  cvThemeBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue, true));
  });

  applyTheme(getActiveTheme(), false);

  // 2. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));
  const desktopMq = window.matchMedia('(min-width: 1025px)');
  let drawerCloseTimer = null;

  function openDrawer() {
    if (!mobileMenuBtn || !mobileDrawer) return;
    window.clearTimeout(drawerCloseTimer);
    mobileDrawer.hidden = false;
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    mobileMenuBtn.textContent = 'Close';
    window.requestAnimationFrame(() => {
      mobileDrawer.classList.add('is-open');
    });
  }

  function closeDrawer(restoreFocus = false) {
    if (!mobileMenuBtn || !mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.classList.remove('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.textContent = 'Menu';
    window.clearTimeout(drawerCloseTimer);
    drawerCloseTimer = window.setTimeout(() => {
      if (!mobileDrawer.classList.contains('is-open')) {
        mobileDrawer.hidden = true;
      }
    }, 360);
    if (restoreFocus) mobileMenuBtn.focus();
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      if (mobileDrawer.hidden || !mobileDrawer.classList.contains('is-open')) {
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

    const handleViewportChange = (mq) => {
      if (mq.matches) closeDrawer(false);
    };
    if (typeof desktopMq.addEventListener === 'function') {
      desktopMq.addEventListener('change', handleViewportChange);
    }
  }

  // 3. Scroll Active Nav Tracking
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"], .mobile-drawer-links a[href^="#"]'));
  const sectionIds = [...new Set(navLinks.map((link) => link.getAttribute('href').slice(1)))];
  const observedSections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(activeId) {
    navLinks.forEach((link) => {
      const matches = Boolean(activeId) && link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (observedSections.length > 0) {
    let ticking = false;

    const updateActiveSection = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const viewportBottom = scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (viewportBottom >= docHeight - 24) {
        setActiveNav(observedSections[observedSections.length - 1].id);
        return;
      }

      const probeY = scrollY + 140;
      let currentId = '';
      observedSections.forEach((sec) => {
        if (sec.offsetTop <= probeY) {
          currentId = sec.id;
        }
      });
      setActiveNav(currentId);
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateActiveSection);
        }
      },
      { passive: true }
    );

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const targetId = link.getAttribute('href').slice(1);
        setActiveNav(targetId);
      });
    });

    updateActiveSection();
  }

  // 4. Print CV Trigger (/cv.html)
  const printCvBtn = document.getElementById('print-cv-btn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  // 5. Expandable Survey Camp Stages (Single-open accordion + auto-close on scroll, matching Toolkit)
  const stageTabs = Array.from(document.querySelectorAll('.stage-tab[aria-expanded]'));
  let stageExpandedAtScrollY = null;

  function collapseAllStageTabs() {
    stageTabs.forEach((t) => t.setAttribute('aria-expanded', 'false'));
    stageExpandedAtScrollY = null;
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const wasExpanded = tab.getAttribute('aria-expanded') === 'true';
      collapseAllStageTabs();
      if (!wasExpanded) {
        tab.setAttribute('aria-expanded', 'true');
        stageExpandedAtScrollY = window.scrollY;
      }
    });
  });

  if (stageTabs.length > 0) {
    window.addEventListener(
      'scroll',
      () => {
        if (stageExpandedAtScrollY === null) return;
        if (Math.abs(window.scrollY - stageExpandedAtScrollY) > 36) {
          collapseAllStageTabs();
        }
      },
      { passive: true }
    );
  }

  // 6. Expandable Skill Matrix Cards (Single-open accordion + auto-close on scroll)
  const skillCards = Array.from(document.querySelectorAll('.skill-card[aria-expanded]'));
  let expandedAtScrollY = null;

  function collapseAllSkillCards() {
    skillCards.forEach((c) => c.setAttribute('aria-expanded', 'false'));
    expandedAtScrollY = null;
  }

  skillCards.forEach((card) => {
    card.addEventListener('click', () => {
      const wasExpanded = card.getAttribute('aria-expanded') === 'true';
      collapseAllSkillCards();
      if (!wasExpanded) {
        card.setAttribute('aria-expanded', 'true');
        expandedAtScrollY = window.scrollY;
      }
    });
  });

  if (skillCards.length > 0) {
    window.addEventListener(
      'scroll',
      () => {
        if (expandedAtScrollY === null) return;
        if (Math.abs(window.scrollY - expandedAtScrollY) > 36) {
          collapseAllSkillCards();
        }
      },
      { passive: true }
    );
  }

  // 7. Email Clipboard Copy Box
  const copyEmailBox = document.getElementById('copyEmailBox');
  const copyBadge = document.getElementById('copyBadge');
  if (copyEmailBox && copyBadge) {
    copyEmailBox.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText('bishal1phuyal@gmail.com');
        }
        copyBadge.textContent = 'Copied';
        window.setTimeout(() => {
          copyBadge.textContent = 'Copy';
        }, 2000);
      } catch (_err) {
        copyBadge.textContent = 'bishal1phuyal@gmail.com';
      }
    });
  }

  // 8. Contact Form Submission (/api/contact + Mailto Fallback)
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
    formStatus.classList.remove('is-updating');
    void formStatus.offsetWidth;
    formStatus.textContent = text;
    if (tone === 'neutral') {
      formStatus.removeAttribute('data-tone');
    } else {
      formStatus.dataset.tone = tone;
    }
    if (text) {
      formStatus.classList.add('is-updating');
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
    mailLink.className = 'cad-pdf-link';
    mailLink.href = buildMailtoHref(nameVal, emailVal, subjectVal, messageVal);
    mailLink.textContent = 'Open in email app';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'inline-text-btn mono';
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

  // 9. Modals (CV Modal & Full-Size Zoomable Survey Sheet Modal)
  const cvModal = document.getElementById('cvModal');
  const sheetModal = document.getElementById('sheetModal');
  let activeModal = null;
  let lastTriggerEl = null;

  let modalCloseTimer = null;

  function openModal(modal, triggerEl) {
    if (!modal) return;
    window.clearTimeout(modalCloseTimer);
    lastTriggerEl = triggerEl || document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
    const closeBtn = modal.querySelector('button[id^="close"]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    activeModal = null;
    window.clearTimeout(modalCloseTimer);
    modalCloseTimer = window.setTimeout(() => {
      if (!modal.classList.contains('is-open')) {
        modal.hidden = true;
      }
    }, 300);
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  const heroCvBtn = document.getElementById('heroCvBtn');
  const mobileCvBtn = document.getElementById('mobileCvBtn');
  const contactCvTrigger = document.getElementById('contactCvTrigger');
  const closeCvBtn = document.getElementById('closeCvBtn');
  const printCvModalBtn = document.getElementById('printCvModalBtn');

  if (heroCvBtn) heroCvBtn.addEventListener('click', () => openModal(cvModal, heroCvBtn));
  if (mobileCvBtn) {
    mobileCvBtn.addEventListener('click', () => {
      closeDrawer(false);
      openModal(cvModal, mobileMenuBtn || mobileCvBtn);
    });
  }
  if (contactCvTrigger) contactCvTrigger.addEventListener('click', () => openModal(cvModal, contactCvTrigger));
  if (closeCvBtn) closeCvBtn.addEventListener('click', () => closeModal(cvModal));
  if (printCvModalBtn) printCvModalBtn.addEventListener('click', () => window.print());

  // Survey Sheet Zoom & Pan Lightbox
  const openSheetModalBtn = document.getElementById('openSheetModalBtn');
  const openSheetImageBtn = document.getElementById('openSheetImageBtn');
  const closeSheetModalBtn = document.getElementById('closeSheetModalBtn');
  const lightboxSheet = document.getElementById('lightboxSheet');
  const lightboxImage = document.getElementById('lightboxImage');
  const zoomReadout = document.getElementById('lightboxZoomReadout');
  const zoomBtns = Array.from(document.querySelectorAll('.zoom-btn[data-zoom-action]'));

  const zoomSteps = [100, 125, 150, 200, 250];
  let currentZoom = 'fit';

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

  if (openSheetModalBtn) {
    openSheetModalBtn.addEventListener('click', () => {
      applyZoom('fit');
      openModal(sheetModal, openSheetModalBtn);
    });
  }

  if (openSheetImageBtn) {
    openSheetImageBtn.addEventListener('click', () => {
      applyZoom('fit');
      openModal(sheetModal, openSheetImageBtn);
    });
  }

  if (closeSheetModalBtn) {
    closeSheetModalBtn.addEventListener('click', () => {
      applyZoom('fit');
      closeModal(sheetModal);
    });
  }

  [cvModal, sheetModal].filter(Boolean).forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        if (modal === sheetModal) applyZoom('fit');
        closeModal(modal);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (!activeModal || activeModal.hidden) return;
    if (event.key === 'Escape') {
      if (activeModal === sheetModal) applyZoom('fit');
      closeModal(activeModal);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = Array.from(
        activeModal.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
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
})();
