/* ============================================================
   PORTFOLIO — script.js
   Handles: Nav, Theme, Animations, Filter, Form Validation
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ═══════════════════════════════
     1. THEME TOGGLE
  ═══════════════════════════════ */
  const THEME_KEY = 'portfolio-theme';
  const themeToggle = $('#themeToggle');
  const html = document.documentElement;

  function setTheme(t) {
    html.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.innerHTML = t === 'dark' ? '☀️' : '🌙';
    }
  }

  const saved = localStorage.getItem(THEME_KEY) ||
    (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  setTheme(saved);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ═══════════════════════════════
     2. NAVBAR — scroll + hamburger
  ═══════════════════════════════ */
  const navbar   = $('#navbar');
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    // Scroll-to-top button
    const st = $('#scrollTop');
    if (st) st.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  // Hamburger
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });

    // Close mobile nav on link click
    $$('a', mobileNav).forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  /* ═══════════════════════════════
     3. SCROLL REVEAL
  ═══════════════════════════════ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ═══════════════════════════════
     4. SKILL BAR ANIMATION
  ═══════════════════════════════ */
  const bars = $$('.skill-bar-fill');
  if ('IntersectionObserver' in window && bars.length) {
    const barIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('animate');
          barIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    bars.forEach(b => barIO.observe(b));
  } else {
    bars.forEach(b => b.classList.add('animate'));
  }

  /* ═══════════════════════════════
     5. PROJECTS FILTER
  ═══════════════════════════════ */
  const filterBtns  = $$('.filter-btn');
  const projectCards = $$('.project-card[data-cat]');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const cat = btn.dataset.filter;
        projectCards.forEach(card => {
          const match = cat === 'all' || card.dataset.cat === cat;
          card.style.display = match ? '' : 'none';
          card.setAttribute('aria-hidden', String(!match));
        });
      });
    });
  }

  /* ═══════════════════════════════
     6. CONTACT FORM VALIDATION
  ═══════════════════════════════ */
  const form = $('#contactForm');
  if (form) {
    const successMsg = $('#formSuccess');

    function showError(input, msg) {
      input.classList.add('error');
      const errEl = form.querySelector(`[data-error="${input.id}"]`);
      if (errEl) { errEl.textContent = msg; errEl.classList.add('show'); }
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `${input.id}-error`);
    }

    function clearError(input) {
      input.classList.remove('error');
      const errEl = form.querySelector(`[data-error="${input.id}"]`);
      if (errEl) { errEl.textContent = ''; errEl.classList.remove('show'); }
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }

    function validateField(input) {
      const v = input.value.trim();
      clearError(input);

      if (input.required && !v) {
        showError(input, 'This field is required.'); return false;
      }
      if (input.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        showError(input, 'Please enter a valid email address.'); return false;
      }
      if (input.id === 'msg' && v.length < 20) {
        showError(input, 'Message must be at least 20 characters.'); return false;
      }
      return true;
    }

    // Live validation
    $$('input, textarea, select', form).forEach(el => {
      el.addEventListener('blur', () => validateField(el));
      el.addEventListener('input', () => {
        if (el.classList.contains('error')) validateField(el);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const fields = $$('input[required], textarea[required], select[required]', form);
      const valid = fields.map(validateField).every(Boolean);

      if (!valid) {
        const first = fields.find(f => f.classList.contains('error'));
        if (first) first.focus();
        return;
      }

      // Simulate submission
      const btn = form.querySelector('.form-submit');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        form.style.display = 'none';
        if (successMsg) { successMsg.classList.add('show'); successMsg.focus(); }
      }, 1200);
    });
  }

  /* ═══════════════════════════════
     7. SCROLL TO TOP
  ═══════════════════════════════ */
  const scrollTopBtn = $('#scrollTop');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ═══════════════════════════════
     8. SMOOTH ANCHOR SCROLLING
  ═══════════════════════════════ */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ═══════════════════════════════
     9. LAZY LOAD IMAGES
  ═══════════════════════════════ */
  if ('IntersectionObserver' in window) {
    const lazyImgs = $$('img[loading="lazy"]');
    const imgIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const img = e.target;
          if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
          obs.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
    lazyImgs.forEach(img => imgIO.observe(img));
  }

  /* ═══════════════════════════════
     10. TYPEWRITER (Hero)
  ═══════════════════════════════ */
  const typeEl = $('#typewriter');
  if (typeEl) {
    const words = ['Full-Stack Developer', 'UI/UX Enthusiast', 'Problem Solver', 'Open Source Contributor'];
    let wi = 0, ci = 0, deleting = false;

    function type() {
      const word = words[wi];
      typeEl.textContent = deleting ? word.slice(0, ci--) : word.slice(0, ci++);

      if (!deleting && ci > word.length) { deleting = true; setTimeout(type, 1800); return; }
      if (deleting && ci < 0) { deleting = false; wi = (wi + 1) % words.length; ci = 0; }

      setTimeout(type, deleting ? 60 : 90);
    }
    type();
  }

})();
