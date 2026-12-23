/* =========================================================
   Muhammad Ameen — SEO Portfolio
   Interactions: nav, scroll-spy, reveal, copy, form
   ========================================================= */
(function () {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme (light / dark) ---------- */
  const themeBtn = $('#themeToggle');
  const getTheme = () => document.documentElement.getAttribute('data-theme') || 'light';

  const applyTheme = (t) => {
    document.documentElement.setAttribute('data-theme', t);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    }
    try { localStorage.setItem('theme', t); } catch (e) { /* private mode */ }
  };

  if (themeBtn) {
    applyTheme(getTheme());
    themeBtn.addEventListener('click', () => applyTheme(getTheme() === 'dark' ? 'light' : 'dark'));
  }

  /* ---------- Sticky header shadow + scroll progress + back-to-top ---------- */
  const header   = $('#siteHeader');
  const toTop    = $('#toTop');
  const progress = $('#scrollProgress');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    toTop.classList.toggle('show', y > 520);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Mobile navigation ---------- */
  const toggle = $('#navToggle');
  const nav    = $('#navLinks');

  const closeNav = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeNav();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('open')) return;
    if (!e.target.closest('#navLinks') && !e.target.closest('#navToggle')) closeNav();
  });

  /* ---------- Smooth scroll (accounts for sticky header) ---------- */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;

      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const offset = header.offsetHeight + 10;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });

      history.replaceState(null, '', id);
    });
  });

  /* ---------- Scroll spy ---------- */
  const sections = $$('main section[id]');
  const navLinks = $$('.nav-links a[href^="#"]');

  const setActive = (id) => {
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + id);
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');

  const showEl = (el, index) => {
    el.style.transitionDelay = Math.min(index, 5) * 70 + 'ms';
    el.classList.add('in');
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement.children).filter((c) =>
            c.classList.contains('reveal')
          );
          showEl(el, siblings.indexOf(el));
          obs.unobserve(el);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Everything in the hero animates on load so the first screen is never
    // left half-empty for visitors who don't scroll. Everything else waits.
    const heroReveals = $$('.hero .reveal');
    heroReveals.forEach((el, i) => showEl(el, i));

    revealEls
      .filter((el) => !el.classList.contains('in'))
      .forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Count-up metrics (featured case study) ---------- */
  const counters = $$('[data-count]');

  const runCounter = (el) => {
    const raw    = el.dataset.count;
    const target = parseFloat(raw);
    const suffix = el.dataset.suffix || '';
    const dec    = (String(raw).split('.')[1] || '').length;

    if (isNaN(target)) return;

    if (prefersReduced) { el.textContent = raw + suffix; return; }

    const dur = 1500;
    const t0  = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length && 'IntersectionObserver' in window && !prefersReduced) {
    // Start from zero so the count-up is visible when the card scrolls in
    counters.forEach((el) => { el.textContent = '0' + (el.dataset.suffix || ''); });

    const cio = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  /* ---------- Copy email ---------- */
  const copyBtn = $('#copyEmail');
  const copyLabel = $('#copyEmailLabel');

  copyBtn.addEventListener('click', async () => {
    const value = copyBtn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      copyLabel.textContent = 'Copied';
      showToast('Email copied to clipboard');
    } catch (err) {
      // Fallback for browsers without clipboard permissions
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        copyLabel.textContent = 'Copied';
        showToast('Email copied to clipboard');
      } catch (e) {
        window.location.href = 'mailto:' + value;
      }
      document.body.removeChild(ta);
    }
    setTimeout(() => { copyLabel.textContent = 'Copy'; }, 2200);
  });

  /* ---------- Contact form ---------- */
  const form = $('#contactForm');
  const note = $('#formNote');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = $('#fName');
    const email   = $('#fEmail');
    const company = $('#fCompany');
    const type    = $('#fType');
    const message = $('#fMsg');

    let valid = true;
    [name, email, message].forEach((field) => {
      const bad =
        !field.value.trim() ||
        (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
      field.classList.toggle('invalid', bad);
      if (bad) valid = false;
    });

    if (!valid) {
      note.classList.remove('ok');
      note.textContent = 'Please add your name, a valid email, and a message.';
      const firstBad = form.querySelector('.invalid');
      if (firstBad) firstBad.focus();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Sending…';

    // Post directly to FormSubmit, which delivers the message to khanmameen117@gmail.com
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
      .then((res) => {
        if (!res.ok) throw new Error('submit failed');
        form.reset();
        note.classList.add('ok');
        note.textContent = '✅ Message sent — I\'ll get back to you within one business day.';
        showToast('Message sent — thanks for reaching out!');
      })
      .catch(() => {
        // Fallback: normal browser POST (still reaches the inbox, redirects back with ?sent=1)
        form.submit();
        return;
      })
      .finally(() => {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
      });
  });

  $$('#contactForm input, #contactForm textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('invalid'));
  });

  /* ---------- Success landing (fallback POST redirects back with ?sent=1) ---------- */
  if (new URLSearchParams(window.location.search).get('sent')) {
    note.classList.add('ok');
    note.textContent = '✅ Message sent — I\'ll get back to you within one business day.';
    showToast('Message sent — thanks for reaching out!');
    history.replaceState(null, '', window.location.pathname);
  }

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
