/* Homepage: header, hero arch + next free times, price list, team, opening hours. */
(function () {
  'use strict';
  const K = window.Kruna;
  const $ = (id) => document.getElementById(id);
  const esc = K.esc;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header ----------------------------------------------------------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = document.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.main-nav a').forEach((a) =>
    a.addEventListener('click', () => {
      header.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  /* Hero arch: an upper dental arch drawn from real tooth proportions ---- */
  function drawArch() {
    const svg = $('arch');
    if (!svg) return;
    const W = 460;
    const cx = W / 2;
    const top = 34;
    const A = 192;
    const B = 168;
    const PHI = 1.74;
    // centre → back: incisors, lateral, canine, premolars, molars (mesio-distal width, depth) in mm
    const teeth = [
      [8.6, 7.2], [6.6, 6.6], [7.6, 8.2], [7, 9], [6.6, 9.2], [10.2, 11], [9.2, 10.4],
    ];
    const pt = (p) => [cx + A * Math.sin(p), top + B * (1 - Math.cos(p))];
    const N = 600;
    const lens = [0];
    for (let i = 1; i <= N; i++) {
      const [x0, y0] = pt((PHI * (i - 1)) / N);
      const [x1, y1] = pt((PHI * i) / N);
      lens.push(lens[i - 1] + Math.hypot(x1 - x0, y1 - y0));
    }
    const total = lens[N];
    const gap = 3.2;
    const sumW = teeth.reduce((s, t) => s + t[0], 0);
    const scale = (total - gap * teeth.length) / sumW;
    const phiAt = (L) => {
      let i = lens.findIndex((v) => v >= L);
      if (i <= 0) return 0;
      const f = (L - lens[i - 1]) / (lens[i] - lens[i - 1]);
      return (PHI * (i - 1 + f)) / N;
    };
    const f = (n) => n.toFixed(2);

    // gum: a soft horseshoe band the teeth sit on
    let gum = '';
    for (let k = 0; k <= 80; k++) {
      const [x, y] = pt(-PHI - 0.04 + ((2 * PHI + 0.08) * k) / 80);
      gum += `${k ? 'L' : 'M'}${f(x)} ${f(y)}`;
    }
    const gumW = Math.max(...teeth.map((t) => t[1])) * scale * 0.82 + 16;
    let out = `<path class="gum" d="${gum}" stroke-width="${f(gumW)}"/>`;

    let acc = gap / 2;
    teeth.forEach(([w, d], i) => {
      const ww = w * scale;
      const dd = d * scale * 0.82;
      const p = phiAt(acc + ww / 2);
      acc += ww + gap;
      const [x, y] = pt(p);
      const ang = (Math.atan2(B * Math.sin(p), A * Math.cos(p)) * 180) / Math.PI;
      // incisors: flat chisel shape; canine: pointed oval; back teeth: rounded squares with fissures
      const rx = i < 2 ? Math.min(ww, dd) * 0.3 : i === 2 ? Math.min(ww, dd) * 0.5 : Math.min(ww, dd) * 0.32;
      let groove = '';
      if (i === 3 || i === 4) groove = `M${f(-ww * 0.26)} 0Q0 ${f(dd * 0.12)} ${f(ww * 0.26)} 0`;
      if (i >= 5) groove = `M${f(-ww * 0.3)} ${f(-dd * 0.04)}Q0 ${f(dd * 0.14)} ${f(ww * 0.3)} ${f(-dd * 0.04)}M${f(-ww * 0.05)} ${f(-dd * 0.3)}L${f(ww * 0.06)} ${f(dd * 0.3)}`;
      [1, -1].forEach((side) => {
        const tx = side === 1 ? x : W - x;
        const ta = side === 1 ? ang : -ang;
        // outer <g> positions the tooth; inner <g> is what CSS scales in on load
        out += `<g transform="translate(${f(tx)} ${f(y)}) rotate(${f(ta)})"><g class="tooth" style="--i:${i}">
          <rect class="tooth-body" x="${f(-ww / 2)}" y="${f(-dd / 2)}" width="${f(ww)}" height="${f(dd)}" rx="${f(rx)}"/>
          ${groove ? `<path class="groove" d="${groove}"/>` : ''}
        </g></g>`;
      });
    });
    svg.innerHTML = out;
    if (!reduceMotion) requestAnimationFrame(() => svg.classList.add('is-lit'));
    else svg.classList.add('is-static');
  }

  /* Next free times --------------------------------------------------- */
  function dayLabel(key) {
    if (key === K.todayKey()) return K.t('today');
    return K.cap(K.fmtDate(K.parseKey(key), { weekday: 'short', day: 'numeric', month: 'long' }));
  }
  function renderNext() {
    const list = K.nextFree(4, 'checkup');
    $('nextList').innerHTML = list.length
      ? list
          .map(
            (s) => `<li><button type="button" class="next-item" data-date="${s.date}" data-start="${s.start}" data-doc="${s.doctor}">
              <span class="next-time">${K.fmtTime(s.start)}</span>
              <span class="next-info"><span class="next-day">${esc(dayLabel(s.date))}</span><span class="next-doc" style="--c:${K.doctor(s.doctor).color}">${esc(K.doctor(s.doctor).name)}</span></span>
              <span class="next-book">${esc(K.t('nextBook'))}</span>
            </button></li>`
          )
          .join('')
      : `<li class="next-none">${esc(K.t('nextNone'))}</li>`;
  }

  /* Prices ------------------------------------------------------------ */
  // one photo per category: [file, height at 800px wide]
  const CAT_PHOTOS = {
    general: ['hygiene', 597],
    restorative: ['exam', 597],
    cosmetic: ['smile', 597],
    surgery: ['implant', 597],
    kids: ['kids', 597],
  };
  function renderPrices() {
    $('priceList').innerHTML = K.CATEGORIES.map((c) => {
      const rows = K.SERVICES.filter((s) => s.cat === c.id)
        .map(
          (s) => `<li class="price-row">
            <div class="price-name"><strong>${esc(K.L(s.name))}</strong><span>${esc(K.L(s.desc))}</span></div>
            <span class="price-len">${esc(K.t('min', { n: s.dur }))}</span>
            <span class="price-val">${esc(K.fmtPrice(s))}${s.price ? `<small>${esc(K.fmtEur(s))}</small>` : ''}</span>
            <button type="button" class="btn btn-quiet btn-sm" data-book-service="${s.id}" aria-label="${esc(K.t('book'))}: ${esc(K.L(s.name))}">${esc(K.t('book'))}</button>
          </li>`
        )
        .join('');
      const ph = CAT_PHOTOS[c.id];
      const thumb = ph
        ? `<figure class="price-thumb"><img src="assets/img/photos/${ph[0]}-800.webp" width="800" height="${ph[1]}" loading="lazy" decoding="async" alt="" /></figure>`
        : '';
      return `<div class="price-group"><div class="price-cat"><h3>${esc(K.L(c.name))}</h3>${thumb}</div><ul>${rows}</ul></div>`;
    }).join('');
  }

  /* Team -------------------------------------------------------------- */
  function renderTeam() {
    $('teamList').innerHTML = K.DOCTORS.map(
      (d) => `<article class="doc">
        <div class="doc-tab" style="--shade:${d.shade};--c:${d.color}" aria-hidden="true"><span>${d.initials}</span></div>
        <h3>${esc(d.name)}</h3>
        <p class="doc-role" style="--c:${d.color}">${esc(K.L(d.role))}</p>
        <p class="doc-bio">${esc(K.L(d.bio))}</p>
        <button type="button" class="btn btn-ghost btn-sm" data-book-doctor="${d.id}">${esc(K.L(d.bookWith))}</button>
      </article>`
    ).join('');
  }

  /* Opening hours ------------------------------------------------------ */
  function renderHours() {
    const names = K.weekdayNames('long');
    const todayIdx = (new Date().getDay() + 6) % 7;
    $('hoursTable').innerHTML =
      '<tbody>' +
      names
        .map((n, i) => {
          const h = K.CLINIC.hours[(i + 1) % 7];
          const val = h ? `${String(h[0]).padStart(2, '0')}:00 – ${h[1]}:00` : K.t('closed');
          const isToday = i === todayIdx;
          return `<tr${isToday ? ' class="is-today"' : ''}><th scope="row">${esc(K.cap(n))}${
            isToday ? ` <span class="tag">${esc(K.t('today'))}</span>` : ''
          }</th><td${h ? '' : ' class="is-closed"'}>${esc(val)}</td></tr>`;
        })
        .join('') +
      '</tbody>';
  }

  /* Wiring ------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const svcBtn = e.target.closest('[data-book-service]');
    if (svcBtn) return K.booking.preselect({ service: svcBtn.dataset.bookService });
    const docBtn = e.target.closest('[data-book-doctor]');
    if (docBtn) return K.booking.preselect({ doctor: docBtn.dataset.bookDoctor });
    const next = e.target.closest('.next-item');
    if (next) {
      K.booking.preselect({
        service: 'checkup',
        doctor: 'any',
        date: next.dataset.date,
        start: Number(next.dataset.start),
        slotDoctor: next.dataset.doc,
      });
    }
  });

  function renderAll() {
    renderNext();
    renderPrices();
    renderTeam();
    renderHours();
  }

  $('year').textContent = new Date().getFullYear();
  K.applyI18n();
  drawArch();
  renderAll();
  K.store.on(renderNext);
  document.addEventListener('kruna:lang', renderAll);
})();
