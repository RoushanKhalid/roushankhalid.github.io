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
     DIRECT CONTACT FORM (WHATSAPP DEFAULT + EMAIL)
  =========================== */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('formStatus');
    const emailBtn = document.getElementById('sendEmailBtn');
    if (!form) return;

    function getValidatedPayload() {
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const subject = document.getElementById('contactSubject').value;
      const message = document.getElementById('contactMessage').value.trim();

      if (!form.reportValidity() || !name || !email || !message) {
        if (statusEl) {
          statusEl.innerHTML = '<span style="color:#B3261E;">Please fill out all required fields.</span>';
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
        `I'm reaching out from your portfolio regarding *${data.subject}*.`,
        '',
        '*Message:*',
        data.message,
        '',
        '*Contact Details:*',
        `• Name: ${data.name}`,
        `• Email: ${data.email}`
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
        statusEl.innerHTML = `<span style="color:var(--forest); font-weight:600;">Opening WhatsApp... <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--forest); text-decoration:underline;">Click here if it didn't open</a>.</span>`;
      }
    });

    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        const data = getValidatedPayload();
        if (!data) return;

        const emailSubject = `[Portfolio] ${data.subject} — ${data.name}`;
        const emailBody = [
          'Hi Khalid,',
          '',
          `I am reaching out via your portfolio regarding: ${data.subject}.`,
          '',
          'Message:',
          data.message,
          '',
          'Best regards,',
          data.name,
          `Email: ${data.email}`
        ].join('\n');

        const mailtoUrl = `mailto:skroushankhalid.17@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        window.location.href = mailtoUrl;

        if (statusEl) {
          delete statusEl.dataset.state;
          statusEl.innerHTML = `<span style="color:var(--forest); font-weight:600;">Opening your email client... <a href="${mailtoUrl}" style="color:var(--forest); text-decoration:underline;">Click here if it didn't open</a>.</span>`;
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
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
