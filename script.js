/* =========================================================
   Muhammad Ameen — SEO Portfolio
   Interactions: nav, scroll-spy, reveal, copy, form
   ========================================================= */
(function () {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Sticky header shadow ---------- */
  const header = $('#siteHeader');
  const toTop  = $('#toTop');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    toTop.classList.toggle('show', y > 520);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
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

    const subject = `SEO enquiry — ${type.value} — ${name.value.trim()}`;
    const body = [
      `Name: ${name.value.trim()}`,
      `Email: ${email.value.trim()}`,
      `Company: ${company.value.trim() || '—'}`,
      `Regarding: ${type.value}`,
      '',
      message.value.trim()
    ].join('\n');

    window.location.href =
      'mailto:khanmameen117@gmail.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body);

    note.classList.add('ok');
    note.textContent = 'Opening your email app — if nothing happens, email khanmameen117@gmail.com directly.';
  });

  $$('#contactForm input, #contactForm textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('invalid'));
  });

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
