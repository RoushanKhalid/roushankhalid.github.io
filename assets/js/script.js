/* ============================================================
   SK. ROUSHAN KHALID : EDITORIAL INTERACTION ENGINE
   Modern Editorial × Swiss Minimalism
   Navigation, Toast System, Clipboard Utility,
   and Restrained Scroll Progress
   ============================================================ */

(function () {
  'use strict';

  // The Node dev server (server.js) exposes POST /contact; the static GitHub Pages build does not
  const IS_LOCAL_DEV = ['localhost', '127.0.0.1'].includes(window.location.hostname);

  /* ===========================
     TOAST NOTIFICATION UTILITY
  =========================== */
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');

    const defaultIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
    toast.innerHTML = `<span style="display:flex;align-items:center;">${defaultIcon}</span><span></span>`;
    toast.lastElementChild.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      toast.addEventListener('animationend', () => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      });
    }, 2800);
  }

  /* ===========================
     CLIPBOARD COPY UTILITY
  =========================== */
  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-999999px';
    textarea.style.top = '-999999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  }

  async function copyToClipboard(text, successMessage) {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        // Permission denied or document not focused: try the legacy path below
      }
    }
    if (!copied) {
      try { copied = legacyCopy(text); } catch (_) { copied = false; }
    }
    showToast(copied ? (successMessage || 'Copied to clipboard') : `Could not copy. Email: ${text}`);
  }

  /* ===========================
     NAVIGATION SCROLLSPY & MOBILE MENU
  =========================== */
  function initNavigation() {
    const nav = document.getElementById('nav');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    const navToggle = document.getElementById('navToggle');
    const navLinksContainer = document.getElementById('navLinks');

    // Sticky nav border state
    window.addEventListener('scroll', () => {
      if (nav) {
        nav.classList.toggle('scrolled', window.scrollY > 20);
      }
    }, { passive: true });

    // ScrollSpy
    function highlightNav() {
      const scrollY = window.pageYOffset;
      const navOffset = 180;

      sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - navOffset;
        const sectionId = current.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${sectionId}`;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        }
      });
    }

    window.addEventListener('scroll', highlightNav, { passive: true });
    highlightNav();

    // Mobile Menu
    if (navToggle && navLinksContainer) {
      const setMenuOpen = (isOpen) => {
        navLinksContainer.classList.toggle('open', isOpen);
        navToggle.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };
      const isMenuOpen = () => navLinksContainer.classList.contains('open');

      navToggle.addEventListener('click', () => setMenuOpen(!isMenuOpen()));

      navLinksContainer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
      });

      document.addEventListener('click', (e) => {
        if (isMenuOpen() && !nav.contains(e.target)) setMenuOpen(false);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isMenuOpen()) {
          setMenuOpen(false);
          navToggle.focus();
        }
      });
    }
  }

  /* ===========================
     COPY BUTTONS & ACTIONS
  =========================== */
  function initCopyButtons() {
    document.querySelectorAll('.contact-copy-btn[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy');
        if (text) copyToClipboard(text, `Copied: ${text}`);
      });
    });
  }

  /* ===========================
     SCROLL PROGRESS INDICATOR
  =========================== */
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgressBar');
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        bar.style.width = `${progress}%`;
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ===========================
     BACK TO TOP BUTTON
  =========================== */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ===========================
     FLOATING WHATSAPP CTA
     Revealed past Hero, neatly hidden in Contact section
  =========================== */
  function initFloatingWhatsApp() {
    const wa = document.querySelector('.floating-whatsapp');
    const contact = document.getElementById('contact');
    if (!wa) return;

    function handleScroll() {
      const scrollY = window.scrollY;
      const pastHero = scrollY > 380;
      let inContact = false;
      if (contact) {
        const contactTop = contact.offsetTop - 300;
        inContact = scrollY >= contactTop;
      }
      wa.classList.toggle('visible', pastHero && !inContact);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  /* ===========================
     SCROLL REVEALS
     Content rises into place in sequence as it is scrolled to.
     (Safe: never hides what is already on screen, or if unsupported)
  =========================== */
  function initScrollAnimations() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

    const targets = document.querySelectorAll([
      '.section-tag', '.section-headline', '.section-sub', '.section-header-art',
      '.about-narrative-card', '.about-mini-card', '.about-snapshot-item', '.about-tenet-item',
      '.trajectory-col-card', '.journey-item', '.milestone-box',
      '.expertise-card', '.impact-card-block',
      '.contact-card-frame', '.contact-headline', '.contact-subtext', '.contact-quote-badge',
      '.channel-card', '.contact-form-card'
    ].join(','));
    const timeline = document.querySelector('.journey-timeline');

    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        target.classList.remove('reveal-pending', 'line-pending');
        if (target === timeline) return;
        // Items that arrive together follow each other, top to bottom
        target.animate(
          [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: Math.min(order++, 7) * 70, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
        );
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    const fold = window.innerHeight * 0.92;
    [...targets, timeline].forEach(el => {
      if (!el || el.getBoundingClientRect().top <= fold) return;
      el.classList.add(el === timeline ? 'line-pending' : 'reveal-pending');
      observer.observe(el);
    });
  }

  /* ===========================
     HERO FLOATING TAGS
     Drifting outlined labels behind the hero. They fade to a faint ghost
     while passing behind the text column so the copy always stays crisp.
  =========================== */
  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    const hero = document.getElementById('hero');
    const copy = hero && hero.querySelector('.hero-content');
    if (!canvas || !hero) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let glyphs = [];
    let rafId = null;
    let heroVisible = true;
    let copyRect = null; // text column, in canvas coordinates
    let globeArea = null; // 3D globe, in canvas coordinates (set once it is running)

    const tokens = [
      'Software Systems', 'Product Engineering', 'Backend APIs', 'Smart System Design',
      'Applied AI/ML', 'Document Search', 'Scalable APIs', 'Data Architecture',
      'Async Workflows', 'Reliable Deployment', 'Offline Sync', 'Data Pipelines',
      'Clean Architecture', 'Reliability', 'Scalability', 'Problem Solving'
    ];
    const palette = [
      'rgba(36, 60, 53, 0.17)',   // Forest
      'rgba(27, 79, 66, 0.16)',   // Forest Vivid
      'rgba(47, 90, 56, 0.14)',   // Sage Deep
      'rgba(5, 150, 105, 0.15)'   // Emerald
    ];

    function createGlyph(randomY = true) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 24,
        label: tokens[Math.floor(Math.random() * tokens.length)],
        size: 10.5 + Math.random() * 2.5,
        vy: -0.22 - Math.random() * 0.24,
        vx: (Math.random() - 0.5) * 0.14,
        angle: (Math.random() - 0.5) * 0.12,
        vAngle: (Math.random() - 0.5) * 0.0012,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    function measureGlobe() {
      const globe = hero.querySelector('.hero-globe');
      const r = globe && globe.getBoundingClientRect();
      if (!r || !r.width) { globeArea = null; return; }
      const h = hero.getBoundingClientRect();
      globeArea = { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2, r: r.width / 2 };
    }

    // Labels disappear before they reach the globe
    function globeFade(x, y) {
      if (!globeArea) return 1;
      return Math.max(0, Math.min(1, (Math.hypot(x - globeArea.x, y - globeArea.y) - globeArea.r - 30) / 60));
    }

    function measureCopy() {
      measureGlobe();
      if (!copy) { copyRect = null; return; }
      const h = hero.getBoundingClientRect();
      let c = copy.getBoundingClientRect();
      // On tablets/phones the column is display: contents (zero box): use its children's combined area
      if (!c.width || !c.height) {
        const boxes = [...copy.children].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
        if (!boxes.length) { copyRect = null; return; }
        c = {
          left: Math.min(...boxes.map(r => r.left)), top: Math.min(...boxes.map(r => r.top)),
          right: Math.max(...boxes.map(r => r.right)), bottom: Math.max(...boxes.map(r => r.bottom))
        };
      }
      const pad = 28;
      copyRect = { x1: c.left - h.left - pad, y1: c.top - h.top - pad, x2: c.right - h.left + pad, y2: c.bottom - h.top + pad };
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureCopy();

      const targetCount = width < 640 ? 14 : 24;
      if (glyphs.length !== targetCount) {
        glyphs = Array.from({ length: targetCount }, () => createGlyph(true));
      } else {
        glyphs.forEach(g => {
          if (g.x > width + 20) g.x = Math.random() * width;
          if (g.y > height + 24) g.y = Math.random() * height;
        });
      }
    }

    // 1 in open space, easing down to 0.12 behind the text column
    function copyFade(x, y) {
      if (!copyRect) return 1;
      const dx = Math.max(copyRect.x1 - x, 0, x - copyRect.x2);
      const dy = Math.max(copyRect.y1 - y, 0, y - copyRect.y2);
      const d = Math.hypot(dx, dy);
      return 0.12 + 0.88 * Math.min(1, d / 60);
    }

    function drawGlyph(g) {
      const edgeFade = Math.min(1, Math.min(g.y / 70, (height - g.y) / 70));
      const alpha = Math.max(0, edgeFade) * copyFade(g.x, g.y) * globeFade(g.x, g.y);
      if (alpha <= 0.02) return;

      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);
      ctx.globalAlpha = alpha;
      ctx.font = `600 ${g.size.toFixed(1)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const boxW = ctx.measureText(g.label).width + 14;
      const boxH = g.size + 8;
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 3);
      else ctx.rect(-boxW / 2, -boxH / 2, boxW, boxH);
      ctx.stroke();

      ctx.fillStyle = g.color;
      ctx.fillText(g.label, 0, 0.5);
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        g.phase += 0.014;
        g.x += g.vx + Math.sin(g.phase) * 0.14;
        g.y += g.vy;
        g.angle += g.vAngle;
        if (g.y < -20) { glyphs[i] = createGlyph(false); continue; }
        if (g.x < -60) g.x = width + 60;
        if (g.x > width + 60) g.x = -60;
        drawGlyph(g);
      }
      rafId = window.requestAnimationFrame(tick);
    }

    // Run only while the tab is visible and the hero is on screen
    function syncLoop() {
      const shouldRun = !document.hidden && heroVisible;
      if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (shouldRun && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    document.addEventListener('visibilitychange', syncLoop);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        syncLoop();
      }).observe(hero);
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });
    // re-measure once web fonts settle (the text column changes size)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureCopy);
    window.addEventListener('heroglobe', measureGlobe);
    resize();
    syncLoop();
  }

  /* ===========================
     PAGE-WIDE RANDOM WANDERING GLOBE
  =========================== */
  function initRandomGlobe() {
    const globe = document.getElementById('pageBgGlobe');
    if (!globe) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      globe.style.transform = 'translate3d(calc(50vw - 50%), calc(50vh - 50%), 0)';
      return;
    }

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let x = vw * 0.35 + (Math.random() - 0.5) * vw * 0.25;
    let y = vh * 0.4 + (Math.random() - 0.5) * vh * 0.25;
    let wanderAngle = Math.random() * Math.PI * 2;
    let vx = Math.cos(wanderAngle) * 0.55;
    let vy = Math.sin(wanderAngle) * 0.55;
    let rot = Math.random() * 360;
    let rafId = null;

    function step() {
      const size = globe.offsetWidth || 340;

      // organic steering so it never follows a fixed orbit
      wanderAngle += (Math.random() - 0.5) * 0.09;
      const speed = 0.65;
      vx += (Math.cos(wanderAngle) * speed - vx) * 0.025;
      vy += (Math.sin(wanderAngle) * speed - vy) * 0.025;

      // soft walls keep it roaming the screen without leaving it
      const pad = size * 0.2;
      if (x < -pad) { vx += 0.04; wanderAngle = (Math.random() - 0.5) * 1.2; }
      else if (x > vw - size + pad) { vx -= 0.04; wanderAngle = Math.PI + (Math.random() - 0.5) * 1.2; }
      if (y < -pad) { vy += 0.04; wanderAngle = Math.PI * 0.5 + (Math.random() - 0.5) * 1.2; }
      else if (y > vh - size + pad) { vy -= 0.04; wanderAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.2; }

      x += vx;
      y += vy;
      rot = (rot + 0.055) % 360;

      globe.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      rafId = window.requestAnimationFrame(step);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    });

    window.addEventListener('resize', () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    }, { passive: true });
    rafId = window.requestAnimationFrame(step);
  }

  /* ===========================
     HERO 3D GLOBE (Three.js)
     "has-globe" is set in the page head unless reduced motion or data saver
     is on. If the globe cannot start, the original artwork comes back.
  =========================== */
  function initHeroGlobe() {
    const root = document.documentElement;
    const host = document.getElementById('heroGlobe');
    if (!host || !root.classList.contains('has-globe')) return;

    const restoreArtwork = () => {
      if (host.classList.contains('is-ready')) return;
      root.classList.remove('has-globe');
      window.dispatchEvent(new Event('heroglobe'));
    };
    const script = document.createElement('script');
    script.src = 'assets/js/globe.js?v=5';
    script.async = true;
    script.onload = restoreArtwork; // no effect once the globe has started
    script.onerror = restoreArtwork;
    document.head.appendChild(script);
    setTimeout(restoreArtwork, 8000);
  }

  /* ===========================
     SUBTLE GREEN CURSOR GLOW
  =========================== */
  function initCursorGlow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    let rafPending = false;
    let clientX = 0;
    let clientY = 0;

    function updateGlow() {
      rafPending = false;
      root.style.setProperty('--cursor-x', `${clientX}px`);
      root.style.setProperty('--cursor-y', `${clientY}px`);
      root.style.setProperty('--cursor-opacity', '1');
    }

    window.addEventListener('mousemove', (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateGlow);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      root.style.setProperty('--cursor-opacity', '0');
    }, { passive: true });
  }

  /* ===========================
     DIRECT CONTACT FORM (WHATSAPP DEFAULT + EMAIL)
  =========================== */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('formStatus');
    const emailBtn = document.getElementById('sendEmailBtn');
    if (!form) return;

    // How each topic reads inside a sentence
    const TOPIC_PHRASES = {
      'Software / Product Engineering Role': ' about a software or product engineering role',
      'Backend & API Development': ' about backend and API development',
      'Applied AI / ML Engineering': ' about applied AI and machine learning work',
      'Research Collaboration': ' about a research collaboration'
    };
    const introLine = (data) =>
      `My name is ${data.name}. I found your portfolio and wanted to get in touch${TOPIC_PHRASES[data.subject] || ''}.`;

    function getValidatedPayload() {
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const subject = document.getElementById('contactSubject').value;
      const message = document.getElementById('contactMessage').value.trim();

      if (!form.reportValidity() || !name || !email || !message) {
        if (statusEl) {
          statusEl.innerHTML = '<span style="color:#B3261E;">Please complete all fields before sending.</span>';
          statusEl.dataset.state = 'error';
        }
        return null;
      }
      return { name, email, subject: subject || 'Portfolio Inquiry', message };
    }

    form.addEventListener('input', () => {
      if (statusEl && statusEl.dataset.state === 'error') {
        statusEl.textContent = '';
        delete statusEl.dataset.state;
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = getValidatedPayload();
      if (!data) return;

      const waBody = [
        'Hi Khalid,',
        '',
        introLine(data),
        '',
        data.message,
        '',
        `You can also reach me at ${data.email}.`,
        '',
        'Best regards,',
        data.name
      ].join('\n');

      const waUrl = `https://wa.me/8801760535087?text=${encodeURIComponent(waBody)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (IS_LOCAL_DEV) {
        fetch('/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, date: new Date().toISOString() })
        }).catch(() => {});
      }

      if (statusEl) {
        delete statusEl.dataset.state;
        statusEl.innerHTML = `<span style="color:var(--forest); font-weight:600;">Opening WhatsApp. <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--forest); text-decoration:underline;">If nothing happens, open it here</a>.</span>`;
      }
    });

    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        const data = getValidatedPayload();
        if (!data) return;

        const emailSubject = `${data.subject === 'Other Inquiries' ? 'Portfolio Inquiry' : data.subject} | ${data.name}`;
        const emailBody = [
          'Hi Khalid,',
          '',
          introLine(data),
          '',
          data.message,
          '',
          'Best regards,',
          data.name,
          data.email
        ].join('\n');

        const mailtoUrl = `mailto:skroushankhalid.17@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        window.location.href = mailtoUrl;

        if (statusEl) {
          delete statusEl.dataset.state;
          statusEl.innerHTML = `<span style="color:var(--forest); font-weight:600;">Opening your email app. <a href="${mailtoUrl}" style="color:var(--forest); text-decoration:underline;">If nothing happens, open it here</a>.</span>`;
        }
      });
    }
  }

  /* ===========================
     INITIALIZE ON DOM READY
  =========================== */
  function init() {
    initNavigation();
    initCopyButtons();
    initScrollProgress();
    initBackToTop();
    initFloatingWhatsApp();
    initScrollAnimations();
    initHeroParticles();
    initRandomGlobe();
    initHeroGlobe();
    initCursorGlow();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
