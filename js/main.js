(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  // Theme Switcher
  const themeStorageKey = 'bishal-phuyal-theme';
  const systemTheme = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : { matches: false };
  const themeButtons = Array.from(document.querySelectorAll('.theme-btn[data-theme-value]'));

  function getActiveTheme() {
    return root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
  }

  function syncThemeButtons() {
    const active = getActiveTheme();
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeValue === active));
    });
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.dataset.themeValue;
      if (nextTheme !== 'light' && nextTheme !== 'dark') return;
      root.dataset.theme = nextTheme;
      syncThemeButtons();
      try {
        window.localStorage.setItem(themeStorageKey, nextTheme);
      } catch (_error) {
        // Optional persistence
      }
    });
  });

  if (typeof systemTheme.addEventListener === 'function') {
    systemTheme.addEventListener('change', () => {
      if (!root.dataset.theme) syncThemeButtons();
    });
  }
  syncThemeButtons();

  // Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Scroll Progress Bar & Active Nav Link Tracking
  const progressBar = document.querySelector('.scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav-link]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.dataset.navLink))
    .filter(Boolean);

  function updateScrollProgress() {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if ('IntersectionObserver' in window) {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.navLink === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((section) => navObserver.observe(section));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // Subtle Mouse Spotlight on Interactive Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  // Interactive Survey Camp Workflow
  const surveyStages = {
    observation: {
      meta: 'Stage 1 of 4 · Total Station & Theodolite',
      title: 'Instrument Setup & Field Observation',
      desc: 'Set up and leveled Total Station and Theodolite stations over control pegs across sloped terrain. Recorded horizontal angles, vertical zenith angles, and slope distances to establish accurate field geometry.',
      points: [
        'Centering, leveling, and backsight orientation on control stations',
        'Horizontal & vertical angle readings with Theodolite and Total Station',
        'Detail point pickup along roads, ridges, and terrain features',
      ],
    },
    traverse: {
      meta: 'Stage 2 of 4 · Closed Loop Control',
      title: 'Traverse Control & Field Book Logging',
      desc: 'Linked consecutive survey stations into a closed traverse loop to verify angular closure and maintain geometric consistency across the 10-day survey camp area.',
      points: [
        'Backsight and foresight checks across consecutive control stations',
        'Face-left and face-right angular observations to minimize instrument error',
        'Systematic field book recording of station heights and prism offsets',
      ],
    },
    reduction: {
      meta: 'Stage 3 of 4 · MS Excel',
      title: 'Coordinate & Elevation Reduction in Excel',
      desc: 'Transferred raw angular and slope distance logs into structured MS Excel sheets to convert field observations into reduced levels, northing/easting coordinates, and closure adjustments.',
      points: [
        'Horizontal distance and elevation delta calculation from vertical angles',
        'Angular and linear misclosure checks across the traverse loop',
        'Organized coordinate tables prepared for CAD import and plotting',
      ],
    },
    plotting: {
      meta: 'Stage 4 of 4 · AutoCAD',
      title: 'Engineering Base Drawing in AutoCAD',
      desc: 'Plotted reduced traverse stations and topographic details into scaled 2D CAD drawings, organizing layers for control points, roads, buildings, and annotations.',
      points: [
        'Coordinate plotting of traverse legs and boundary features',
        'Layer separation for terrain features, control benchmarks, and text',
        'Scaled sheet layout ready for civil engineering review',
      ],
    },
  };

  const stageTabButtons = Array.from(document.querySelectorAll('.tab-btn[data-stage]'));
  const stagePanel = document.getElementById('stage-panel');
  const stageMeta = document.getElementById('stage-meta');
  const stageTitle = document.getElementById('stage-title');
  const stageDesc = document.getElementById('stage-desc');
  const stagePoints = document.getElementById('stage-points');

  function selectSurveyStage(stageKey) {
    const data = surveyStages[stageKey];
    if (!data || !stagePanel) return;

    stageTabButtons.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.stage === stageKey));
    });

    stagePanel.classList.add('is-switching');
    window.setTimeout(() => {
      if (stageMeta) stageMeta.textContent = data.meta;
      if (stageTitle) stageTitle.textContent = data.title;
      if (stageDesc) stageDesc.textContent = data.desc;
      if (stagePoints) {
        stagePoints.replaceChildren(
          ...data.points.map((text) => {
            const li = document.createElement('li');
            li.textContent = text;
            return li;
          })
        );
      }
      stagePanel.classList.remove('is-switching');
    }, 100);
  }

  stageTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectSurveyStage(btn.dataset.stage));
  });

  // Topographic Map Lightbox Viewer
  const lightbox = document.getElementById('drawing-lightbox');
  const openLightboxBtn = document.getElementById('open-survey-lightbox');
  const closeLightboxBtn = document.getElementById('close-survey-lightbox');

  if (lightbox && openLightboxBtn && closeLightboxBtn) {
    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      openLightboxBtn.focus();
    };

    openLightboxBtn.addEventListener('click', () => {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      closeLightboxBtn.focus();
    });

    closeLightboxBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // Interactive Skill Filtering & Expandable Detail Cards
  const skillFilterButtons = Array.from(document.querySelectorAll('.skill-filter-btn[data-skill-filter]'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card[data-category]'));

  skillFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.skillFilter;
      skillFilterButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.skillFilter === filter));
      });
      skillCards.forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    });
  });

  skillCards.forEach((card) => {
    card.addEventListener('click', () => {
      const expanded = card.getAttribute('aria-expanded') === 'true';
      card.setAttribute('aria-expanded', String(!expanded));
    });
  });

  // Contact Form Submission
  const contactForm = document.getElementById('contact-form');
  const contactName = document.getElementById('contact-name');
  const contactEmail = document.getElementById('contact-email');
  const contactMessage = document.getElementById('contact-message');
  const messageCounter = document.getElementById('message-counter');
  const contactStatus = document.getElementById('contact-status');
  const contactSubmit = document.getElementById('contact-submit');
  const placeholderKey = 'YOUR_WEB3FORMS_ACCESS_KEY';
  const targetEmail = 'bishal1phuyal@gmail.com';

  function setFormStatus(text, tone = 'neutral') {
    if (!contactStatus) return;
    contactStatus.textContent = text;
    if (tone === 'neutral') {
      contactStatus.removeAttribute('data-tone');
    } else {
      contactStatus.dataset.tone = tone;
    }
  }

  function buildMailtoHref(nameVal, emailVal, messageVal) {
    const recipient = (contactForm?.dataset.email || targetEmail).trim();
    const subject = nameVal ? `Portfolio Inquiry from ${nameVal}` : 'Portfolio Inquiry';
    const body = [
      nameVal ? `Name: ${nameVal}` : '',
      emailVal ? `Email: ${emailVal}` : '',
      messageVal ? `\n${messageVal}` : '',
    ].filter(Boolean).join('\n');

    return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  if (contactMessage && messageCounter) {
    const updateCounter = () => {
      messageCounter.textContent = `${contactMessage.value.length} / 1000`;
    };
    contactMessage.addEventListener('input', updateCounter);
    updateCounter();
  }

  if (contactForm && contactSubmit) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!contactForm.reportValidity()) {
        setFormStatus('Please enter your name, a valid email address, and your message.', 'error');
        return;
      }

      const nameVal = contactName ? contactName.value.trim() : '';
      const emailVal = contactEmail ? contactEmail.value.trim() : '';
      const messageVal = contactMessage ? contactMessage.value.trim() : '';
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
            if (messageCounter) messageCounter.textContent = '0 / 1000';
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
            message: messageVal,
          }),
        });

        const contentType = apiResponse.headers.get('content-type') || '';
        if (apiResponse.ok && contentType.includes('application/json')) {
          const data = await apiResponse.json();
          if (data.ok) {
            contactForm.reset();
            if (messageCounter) messageCounter.textContent = '0 / 1000';
            setFormStatus(data.message || 'Thank you. Your message has been received.', 'success');
            return;
          }
        }

        if (apiResponse.status === 400 && contentType.includes('application/json')) {
          const errData = await apiResponse.json();
          setFormStatus(errData.error || 'Please check your input and try again.', 'error');
          return;
        }

        setFormStatus('Opening your email app to send this message…', 'success');
        window.location.href = buildMailtoHref(nameVal, emailVal, messageVal);
      } catch (_error) {
        setFormStatus('Opening your email app to send this message…', 'success');
        window.location.href = buildMailtoHref(nameVal, emailVal, messageVal);
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }
})();
