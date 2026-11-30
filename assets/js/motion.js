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

  /* Pinned scroll story: the media frame follows the step in the middle of the screen */
  const steps = [...document.querySelectorAll('.story-step')];
  const frames = [...document.querySelectorAll('.story-frame img')];
  const bars = [...document.querySelectorAll('.story-progress i')];
  if (steps.length) {
    const setStep = (n) => {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === n));
      frames.forEach((f, i) => f.classList.toggle('is-active', i === n));
      bars.forEach((b, i) => b.classList.toggle('is-done', i <= n));
    };
    const sio = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setStep(Number(en.target.dataset.step))),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    steps.forEach((s) => sio.observe(s));
  }

  if (reduce || !root.classList.contains('motion')) return;

  /* Reveals ------------------------------------------------------------- */
  const groups = [
    ['.section-head', false],
    ['.price-group', true],
    ['.booker', false],
    ['.gallery-slide', true],
    ['.tech-item', true],
    ['.est-card', false],
    ['.est-copy', false],
    ['.bento-tile', true],
    ['.story-steps h2', false],
    ['.faq-head', false],
    ['.faq-list details', true],
    ['.big-cta-title', false],
    ['.big-cta-row', false],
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
  /* Manifesto: words light up as the paragraph scrolls past ------------ */
  const man = document.querySelector('.manifesto');
  if (man) {
    const words = man.textContent.trim().split(/\s+/);
    man.setAttribute('aria-label', man.textContent.trim());
    man.innerHTML = words.map((w) => `<span class="mw" aria-hidden="true">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`).join(' ');
    const spans = [...man.children];
    const lit = () => {
      const r = man.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.3)));
      const n = Math.round(p * spans.length);
      spans.forEach((sp, i) => sp.classList.toggle('is-lit', i < n));
    };
    window.addEventListener('scroll', () => requestAnimationFrame(lit), { passive: true });
    lit();
  }

  /* Closing headline rises letter by letter ----------------------------- */
  const big = document.querySelector('.big-cta-title span');
  if (big) {
    const txt = big.textContent;
    big.parentElement.setAttribute('aria-label', txt);
    big.setAttribute('aria-hidden', 'true');
    let n = 0; // letters animate one by one, but words never break apart
    big.innerHTML = txt.split(' ').map((w) => `<span class="bw">${[...w].map((ch) => `<i style="--i:${n++}">${ch}</i>`).join('')}</span>`).join(' ');
  }

  /* Pointer niceties: magnetic buttons + custom cursor (precise pointers only) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
      });
      el.addEventListener('mouseleave', () => (el.style.transform = ''));
    });

    const cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span></span>';
    document.body.appendChild(cur);
    const dot = cur.firstChild;
    let mx = -100, my = -100, cx = -100, cy = -100, raf = 0;
    const tick = () => {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cur.classList.add('is-on');
      const t = e.target;
      const label = t.closest && t.closest('.gallery-track');
      cur.classList.toggle('is-label', !!label);
      dot.textContent = label ? (K.t ? K.t('dragLbl') : 'Drag') : '';
      cur.classList.toggle('is-link', !label && !!(t.closest && t.closest('a, button, summary, select, label, .price-row')));
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
  }

  K.motionReady = true;
})();
