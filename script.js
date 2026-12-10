/* ============================================================
   SK. ROUSHAN KHALID : EDITORIAL INTERACTION ENGINE
   Modern Editorial × Swiss Minimalism
   Navigation, Dhaka Live Time, Toast System, Clipboard Utility,
   and Restrained Scroll Progress
   ============================================================ */

(function () {
  'use strict';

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
    toast.innerHTML = `
      <span style="display:flex;align-items:center;">${defaultIcon}</span>
      <span>${message}</span>
    `;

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
  async function copyToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-999999px';
        textarea.style.top = '-999999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(successMessage || 'Copied to clipboard');
    } catch (err) {
      console.warn('Copy failed:', err);
      showToast('Could not copy to clipboard');
    }
  }

  /* ===========================
     LIVE DHAKA CLOCK (UTC+6)
  =========================== */
  function initDhakaClock() {
    const el = document.getElementById('dhakaTime');
    if (!el) return;

    function updateTime() {
      try {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
        el.textContent = `Dhaka, BD • ${timeStr}`;
      } catch (err) {
        el.textContent = 'Dhaka, BD (UTC+6)';
      }
    }

    updateTime();
    setInterval(updateTime, 1000);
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
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', highlightNav, { passive: true });
    highlightNav();

    // Mobile Menu
    if (navToggle && navLinksContainer) {
      navToggle.addEventListener('click', () => {
        const isOpen = navLinksContainer.classList.toggle('open');
        navToggle.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      navLinksContainer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navLinksContainer.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });

      document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && navLinksContainer.classList.contains('open')) {
          navLinksContainer.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinksContainer.classList.contains('open')) {
          navLinksContainer.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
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
     RESTRAINED SCROLL REVEALS
     (Safe: Never hides above-the-fold or if observer unavailable)
  =========================== */
  function initScrollAnimations() {
    const targets = document.querySelectorAll(
      '.section-header, .about-narrative-card, .about-pillars-card, .expertise-card, .impact-card-block, .trajectory-col-card, .contact-card-frame'
    );
    if (!targets.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.remove('reveal-pending');
        el.classList.add('is-revealed');
        obs.unobserve(el);
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -32px 0px'
    });

    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewportH * 0.92) {
        el.classList.add('reveal-ready', 'reveal-pending');
        el.style.transitionDelay = `${(idx % 3) * 55}ms`;
        observer.observe(el);
      } else {
        el.classList.add('is-revealed');
      }
    });
  }

  /* ===========================
     EDITORIAL SWISS & AI/SYSTEMS FLOATING GLYPHS
     (Bespoke drifting telemetry marks, no generic particle web)
  =========================== */
  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    const hero = document.getElementById('hero');
    if (!canvas || !hero) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let glyphs = [];
    let rafId = null;

    const tokens = [
      'Software Systems', 'Product Engineering', 'Backend APIs', 'Smart System Design',
      'Applied AI/ML', 'Document Search', 'Scalable APIs', 'Data Architecture',
      'Async Workflows', 'Reliable Deployment', 'Offline Sync', 'Data Pipelines',
      'Clean Architecture', 'Reliability', 'Scalability', 'Problem Solving'
    ];
    const palette = [
      'rgba(36, 60, 53, 0.34)',   // Forest
      'rgba(27, 79, 66, 0.32)',   // Forest Vivid
      'rgba(47, 90, 56, 0.28)',   // Sage Deep
      'rgba(5, 150, 105, 0.30)'   // Emerald
    ];

    function createGlyph(randomY = true) {
      const label = tokens[Math.floor(Math.random() * tokens.length)];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 24,
        label,
        size: 10.5 + Math.random() * 2.5,
        vy: -0.22 - Math.random() * 0.24,
        vx: (Math.random() - 0.5) * 0.14,
        angle: (Math.random() - 0.5) * 0.12,
        vAngle: (Math.random() - 0.5) * 0.0012,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 14 : 24;
      glyphs = Array.from({ length: targetCount }, () => createGlyph(true));
    }

    function drawGlyph(g) {
      const edgeFade = Math.min(1, Math.min(g.y / 70, (height - g.y) / 70));
      if (edgeFade <= 0.02) return;

      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);
      ctx.globalAlpha = Math.max(0, edgeFade);
      ctx.font = `600 ${g.size.toFixed(1)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const textW = ctx.measureText(g.label).width;
      const padX = 7;
      const boxW = textW + padX * 2;
      const boxH = g.size + 8;

      ctx.strokeStyle = g.color;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 3);
      } else {
        ctx.rect(-boxW / 2, -boxH / 2, boxW, boxH);
      }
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

        if (g.y < -20) {
          glyphs[i] = createGlyph(false);
          continue;
        }
        if (g.x < -20) g.x = width + 20;
        if (g.x > width + 20) g.x = -20;

        drawGlyph(g);
      }

      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    rafId = window.requestAnimationFrame(tick);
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
    const rotSpeed = 0.055;
    let rafId = null;

    function onResize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
    }

    function step() {
      const size = globe.offsetWidth || 340;

      // Random organic steering so it never follows a fixed orbit
      wanderAngle += (Math.random() - 0.5) * 0.09;
      const speed = 0.65;
      const targetVx = Math.cos(wanderAngle) * speed;
      const targetVy = Math.sin(wanderAngle) * speed;

      vx += (targetVx - vx) * 0.025;
      vy += (targetVy - vy) * 0.025;

      // Soft boundary steering so it roams the whole screen without disappearing
      const pad = size * 0.2;
      if (x < -pad) {
        vx += 0.04;
        wanderAngle = (Math.random() - 0.5) * 1.2;
      } else if (x > vw - size + pad) {
        vx -= 0.04;
        wanderAngle = Math.PI + (Math.random() - 0.5) * 1.2;
      }
      if (y < -pad) {
        vy += 0.04;
        wanderAngle = Math.PI * 0.5 + (Math.random() - 0.5) * 1.2;
      } else if (y > vh - size + pad) {
        vy -= 0.04;
        wanderAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.2;
      }

      x += vx;
      y += vy;
      rot = (rot + rotSpeed) % 360;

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

    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(step);
  }

  /* ===========================
     INITIALIZE ON DOM READY
  =========================== */
  function init() {
    initDhakaClock();
    initNavigation();
    initCopyButtons();
    initScrollProgress();
    initBackToTop();
    initFloatingWhatsApp();
    initScrollAnimations();
    initHeroParticles();
    initRandomGlobe();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
