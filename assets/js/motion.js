/* Scroll motion: section reveals, photo wipe-ins, gentle parallax and the studio gallery.
   Everything here is skipped when the visitor prefers reduced motion. */
(function () {
  'use strict';
  const K = window.Kruna || {};
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Studio gallery (works with or without motion) ----------------------- */
  const track = document.querySelector('.gallery-track');
  if (track) {
    const prev = document.querySelector('[data-gal="prev"]');
    const next = document.querySelector('[data-gal="next"]');
    const bar = document.querySelector('.gallery-progress i');
    const step = () => {
      const slide = track.querySelector('.gallery-slide');
      return slide ? slide.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
    };
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.transform = `scaleX(${0.18 + p * 0.82})`;
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft > max - 8;
    };
    const behave = reduce ? 'auto' : 'smooth';
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: behave }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: behave }));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: behave }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: behave }); }
    });
    // drag to scroll with a mouse (touch already scrolls natively)
    let dragX = null;
    let startLeft = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragX = e.clientX;
      startLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      track.scrollLeft = startLeft - (e.clientX - dragX);
    });
    window.addEventListener('pointerup', () => {
      if (dragX === null) return;
      dragX = null;
      track.classList.remove('is-dragging');
    });
    window.addEventListener('resize', update);
    update();
  }

  if (reduce || !root.classList.contains('motion')) return;

  /* Reveals ------------------------------------------------------------- */
  const groups = [
    ['.section-head', false],
    ['.price-group', true],
    ['.booker', false],
    ['.gallery-slide', true],
    ['.tech-item', true],
    ['.steps li', true],
    ['.abroad-copy', false],
    ['.abroad-steps li', true],
    ['.abroad-photo', false],
    ['.doc', true],
    ['.visit-main', false],
    ['.visit-photo', false],
    ['.mine', false],
  ];
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
  );
  groups.forEach(([sel, stagger]) => {
    const els = document.querySelectorAll(sel);
    els.forEach((el, i) => {
      el.setAttribute('data-reveal', '');
      if (stagger) el.style.setProperty('--d', String(i % 4));
      io.observe(el);
    });
  });

  /* Parallax for large photos ------------------------------------------- */
  const par = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  function parallax() {
    ticking = false;
    const vh = window.innerHeight;
    par.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 around the centre
      el.style.transform = `translate3d(0, ${(k * -6).toFixed(2)}%, 0) scale(1.14)`;
    });
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(parallax);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  parallax();
  K.motionReady = true;
})();
