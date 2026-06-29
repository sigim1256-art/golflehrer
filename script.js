/* ============================================================
   LUCAS ITURBIDE — site behavior
   ============================================================ */
(() => {
  'use strict';

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const hide = () => {
      preloader.classList.add('is-done');
      setTimeout(() => preloader.remove(), 700);
    };
    window.addEventListener('load', () => setTimeout(hide, 850));
    // Failsafe — never let preloader trap users
    setTimeout(hide, 3500);
  }

  /* ---------- NAV SCROLL STATE ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 24) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');

    const toTop = document.getElementById('toTop');
    if (window.scrollY > 600) toTop.classList.add('is-visible');
    else toTop.classList.remove('is-visible');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- MOBILE NAV ---------- */
  const burger = document.getElementById('burger');
  const navMobile = document.getElementById('navMobile');
  if (burger && navMobile) {
    const close = () => {
      burger.setAttribute('aria-expanded', 'false');
      navMobile.classList.remove('is-open');
      navMobile.setAttribute('aria-hidden', 'true');
    };
    const toggle = () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      if (open) { close(); return; }
      burger.setAttribute('aria-expanded', 'true');
      navMobile.classList.add('is-open');
      navMobile.setAttribute('aria-hidden', 'false');
    };
    burger.addEventListener('click', toggle);
    navMobile.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------- ACTIVE SECTION HIGHLIGHT ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav__menu a'));
  const sectionIds = navLinks.map(a => a.getAttribute('href')).filter(h => h && h.startsWith('#'));
  const sections = sectionIds.map(id => document.querySelector(id)).filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach(a => {
      const match = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', match);
    });
  };
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- REVEAL ON SCROLL ---------- */
  // Auto-decorate elements that should reveal
  const revealSelectors = [
    '.section__head', '.section__title', '.section__lede', '.about__quote',
    '.about__credentials li', '.tl__item', '.card', '.pillar', '.method__step',
    '.tech', '.voice', '.travel__list li', '.travel__postcard', '.art__tile',
    '.contact__info li', '.contact__form', '.faq__item', '.stat', '.hero__card',
    '.method__tech', '.training__note'
  ];
  document.querySelectorAll(revealSelectors.join(',')).forEach((el, i) => {
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    el.style.setProperty('--delay', `${(i % 6) * 0.06}s`);
  });

  if ('IntersectionObserver' in window) {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('[data-reveal]').forEach(el => ro.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));
  }

  /* ---------- COUNTERS ---------- */
  const counters = document.querySelectorAll('.stat__num');
  const animateCount = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.floor(target * eased);
      el.textContent = val.toLocaleString('de-DE');
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString('de-DE');
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => co.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- HERO PARALLAX (subtle, perf-friendly) ---------- */
  const trajectory = document.querySelector('.hero__trajectory');
  const heroLines = document.querySelector('.hero__lines');
  let raf = null;
  const onMove = (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const x = (e.clientX / window.innerWidth - 0.5) * 14;
      const y = (e.clientY / window.innerHeight - 0.5) * 10;
      if (trajectory) trajectory.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (heroLines) heroLines.style.transform = `translate3d(${x * -.6}px, ${y * -.6}px, 0)`;
      raf = null;
    });
  };
  if (window.matchMedia('(hover:hover)').matches) {
    window.addEventListener('mousemove', onMove, { passive: true });
  }

  /* ---------- TO TOP ---------- */
  const toTopBtn = document.getElementById('toTop');
  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- CONTACT FORM ---------- */
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Native validity check
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Wird gesendet…';
      }

      // Simulate submission (in production this would POST to a backend)
      setTimeout(() => {
        form.reset();
        if (btn) {
          btn.disabled = false;
          btn.querySelector('span').textContent = 'Anfrage absenden';
        }
        if (success) {
          success.hidden = false;
          success.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => { success.hidden = true; }, 7000);
        }
      }, 900);
    });
  }

  /* ---------- BOOKING SLOTS ---------- */
  const slots = document.querySelectorAll('.slot:not(.slot--full)');
  const bookingCta = document.getElementById('bookingCta');
  const messageField = document.querySelector('textarea[name="message"]');
  slots.forEach(s => {
    s.addEventListener('click', () => {
      slots.forEach(x => x.classList.remove('is-selected'));
      s.classList.add('is-selected');
      const day = s.dataset.day;
      const time = s.dataset.date;
      if (bookingCta) {
        bookingCta.querySelector('span').textContent = `${day} · ${time} reservieren`;
      }
      // Prefill contact form message
      if (messageField && !messageField.value) {
        messageField.value = `Ich möchte einen Termin am ${day} um ${time} Uhr für eine Einzelstunde buchen.`;
      }
    });
  });

  /* ---------- YEAR ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- SMOOTH SCROLL FOR HASH LINKS (offset for sticky nav) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('nav')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navH + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();
