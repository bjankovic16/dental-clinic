/* Homepage: header, hero arch + next free times, price list, team, opening hours. */
(function () {
  'use strict';
  const K = window.Kruna;
  const $ = (id) => document.getElementById(id);
  const esc = K.esc;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header ----------------------------------------------------------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  };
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
  // photo shown next to the cursor when hovering a treatment (desktop)
  const SVC_PHOTO = {
    checkup: 'exam', hygiene: 'hygiene', emergency: 'exam', filling: 'exam', crown: 'shade', rootcanal: 'microscope',
    whitening: 'smile', veneers: 'shade', implant: 'implant', implantplace: 'implant', ortho: 'aligners', kids: 'kids',
  };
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
          (s) => `<li class="price-row" data-photo="${SVC_PHOTO[s.id] || ''}">
            <div class="price-name"><strong>${esc(K.L(s.name))}</strong><span>${esc(K.L(s.desc))}</span></div>
            <span class="price-len">${esc(K.t('min', { n: s.dur }))}</span>
            <span class="price-val">${esc(K.fmtPrice(s))}${s.price ? `<small>${esc(K.fmtEur(s))}</small>` : ''}</span>
            <button type="button" class="btn btn-quiet btn-sm" data-book-service="${s.id}" aria-label="${esc(K.t('book'))}: ${esc(K.L(s.name))}">${esc(K.t('book'))}</button>
          </li>`
        )
        .join('');
      const ph = CAT_PHOTOS[c.id];
      const thumb = ph
        ? `<figure class="price-thumb"><img src="${K.base}assets/img/photos/${ph[0]}-800.webp" width="800" height="${ph[1]}" loading="lazy" decoding="async" alt="" /></figure>`
        : '';
      const off = priceCat !== 'all' && priceCat !== c.id;
      return `<div class="price-group" data-cat="${c.id}"${off ? ' hidden' : ''}><div class="price-cat"><h3>${esc(K.L(c.name))}</h3>${thumb}</div><ul>${rows}</ul></div>`;
    }).join('');
    renderPriceFilter();
  }

  /* Category chips above the price list: one tap to the treatments you care about */
  let priceCat = 'all';
  function renderPriceFilter() {
    const el = $('priceFilter');
    if (!el) return;
    const cats = [{ id: 'all', label: K.t('priceAll') }].concat(K.CATEGORIES.map((c) => ({ id: c.id, label: K.L(c.name) })));
    el.innerHTML = cats
      .map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === priceCat}">${esc(c.label)}</button>`)
      .join('');
  }
  $('priceFilter') &&
    $('priceFilter').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      priceCat = b.dataset.cat;
      document.querySelectorAll('#priceFilter [data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelectorAll('#priceList .price-group').forEach((g) => (g.hidden = priceCat !== 'all' && g.dataset.cat !== priceCat));
      K.track('price_filter', { category: priceCat });
    });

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

  /* Hover preview on the price list (desktop with a precise pointer) ---- */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    const prev = document.createElement('div');
    prev.className = 'hover-preview';
    prev.setAttribute('aria-hidden', 'true');
    prev.innerHTML = '<img alt="" />';
    document.body.appendChild(prev);
    const img = prev.firstChild;
    let tx = 0, ty = 0, x = 0, y = 0, on = false, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      prev.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(tx - x) * 0.04}deg)`;
      raf = on || Math.abs(tx - x) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const list = $('priceList');
    list.addEventListener('mousemove', (e) => {
      const row = e.target.closest('.price-row');
      tx = e.clientX + 28;
      ty = e.clientY - 110;
      if (!row || !row.dataset.photo) {
        on = false;
        prev.classList.remove('is-on');
        return;
      }
      const src = `${K.base}assets/img/photos/${row.dataset.photo}-800.webp`;
      if (!img.src.endsWith(src.replace(/^\.\.\//, ''))) img.src = src;
      if (!on) {
        on = true;
        if (!prev.classList.contains('is-on')) { x = tx; y = ty; }
        prev.classList.add('is-on');
      }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    list.addEventListener('mouseleave', () => {
      on = false;
      prev.classList.remove('is-on');
    });
  }

  /* Treatment estimator ------------------------------------------------- */
  const EST = ['implantplace', 'crown', 'veneers', 'filling', 'rootcanal', 'whitening', 'hygiene', 'checkup'];
  const qty = { checkup: 1 };
  function estTotal() {
    return EST.reduce((sum, id) => sum + (qty[id] || 0) * K.service(id).price, 0);
  }
  function renderEstimator() {
    const box = $('estimator');
    if (!box) return;
    const total = estTotal();
    const anyFrom = EST.some((id) => qty[id] && K.service(id).from);
    const rows = EST.map((id) => {
      const s = K.service(id);
      const n = qty[id] || 0;
      return `<li class="est-row${n ? ' is-on' : ''}">
        <div class="est-name"><strong>${esc(K.L(s.name))}</strong><span>${esc(K.fmtPrice(s))}</span></div>
        <div class="stepper" role="group" aria-label="${esc(K.L(s.name))}">
          <button type="button" data-est="${id}" data-d="-1" aria-label="${esc(K.t('estLess'))}"${n ? '' : ' disabled'}>−</button>
          <output aria-live="polite">${n}</output>
          <button type="button" data-est="${id}" data-d="1" aria-label="${esc(K.t('estMore'))}">+</button>
        </div>
      </li>`;
    }).join('');
    const eur = total ? '≈ ' + new Intl.NumberFormat(K.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(total / K.CLINIC.eurRate) : '';
    const totalTxt = total ? `${anyFrom ? K.t('from', { p: '' }).trim() + ' ' : ''}${K.fmtNum(total)} RSD` : '';
    const lines = EST.filter((id) => qty[id]).map((id) => `${qty[id]} × ${K.L(K.service(id).name)}`);
    const msg = [K.t('estMsg'), ...lines, totalTxt ? `${K.t('estTotal')}: ${totalTxt} (${eur})` : ''].join('\n');
    box.innerHTML = `<ul class="est-list">${rows}</ul>
      <div class="est-sum">
        <div class="est-total"><span>${esc(K.t('estTotal'))}</span>
          <b>${total ? esc(totalTxt) : '—'}</b><small>${total ? esc(eur) : esc(K.t('estEmpty'))}</small></div>
        <p class="est-note">${esc(K.t('estNote'))}</p>
        <div class="est-actions">
          <a class="btn btn-wa-solid${total ? '' : ' is-disabled'}" href="${total ? esc(K.waLink(msg)) : '#estimate'}" target="_blank" rel="noopener" data-track="whatsapp_estimate"${total ? '' : ' aria-disabled="true"'}>${esc(K.t('estSend'))}</a>
          <button type="button" class="btn btn-ghost-light" data-est-book>${esc(K.t('estBook'))}</button>
        </div>
      </div>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-est]');
    if (b) {
      const id = b.dataset.est;
      qty[id] = Math.max(0, Math.min(16, (qty[id] || 0) + Number(b.dataset.d)));
      renderEstimator();
      const again = document.querySelector(`[data-est="${id}"][data-d="${b.dataset.d}"]`);
      if (again && !again.disabled) again.focus();
      else {
        const other = document.querySelector(`[data-est="${id}"][data-d="1"]`);
        if (other) other.focus();
      }
      return;
    }
    if (e.target.closest('[data-est-book]')) K.booking.preselect({ service: qty.implantplace ? 'implant' : 'checkup' });
    const dis = e.target.closest('.is-disabled');
    if (dis) e.preventDefault();
  });

  /* Sticky call-to-action bar on phones --------------------------------- */
  const sticky = $('stickyCta');
  if (sticky) {
    const hideFor = ['booking', 'visit', 'estimate'].map((id) => $(id)).filter(Boolean).concat([...document.querySelectorAll('.big-cta, .site-footer')]);
    const inView = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? inView.add(en.target) : inView.delete(en.target)));
      update();
    });
    hideFor.forEach((el) => io.observe(el));
    const update = () => {
      const show = window.scrollY > window.innerHeight * 0.9 && inView.size === 0;
      sticky.classList.toggle('is-on', show);
      if (show) sticky.removeAttribute('inert');
      else sticky.setAttribute('inert', '');
    };
    window.addEventListener('scroll', update, { passive: true });
  }

  /* Contact clicks feed the ad tracking --------------------------------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    if (/^tel:/.test(h)) K.track('contact', { method: 'phone' });
    else if (/wa\.me\//.test(h)) K.track('contact', { method: 'whatsapp', where: a.dataset.track || 'link' });
    else if (/^viber:/.test(h)) K.track('contact', { method: 'viber' });
    else if (/google\.com\/maps/.test(h)) K.track('directions');
  });

  /* Language links keep the section you are looking at ------------------ */
  document.querySelectorAll('[data-lang-link]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (location.hash) {
        e.preventDefault();
        window.location.href = a.getAttribute('href').split('#')[0] + location.hash;
      }
    })
  );

  /* Optional analytics (only when IDs are set in store.js) --------------- */
  const an = K.CLINIC.analytics || {};
  if (an.ga4) {
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(an.ga4)}`;
    document.head.appendChild(sc);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', an.ga4);
  }
  if (an.metaPixel) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', an.metaPixel);
    window.fbq('track', 'PageView');
  }

  /* Kinetic hero headline: words rise out of masks ---------------------- */
  function splitHeadline() {
    const h = document.querySelector('.kinetic');
    if (!h || h.dataset.split) return;
    h.dataset.split = '1';
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  }

  function renderBigNext() {
    const el = $('bigNext');
    if (!el) return;
    const n = K.nextFree(1, 'checkup')[0];
    el.textContent = n ? K.t('bigCtaNext', { t: `${dayLabel(n.date)}, ${K.fmtTime(n.start)}` }) : '';
    el.hidden = !n;
  }

  function renderAll() {
    renderNext();
    renderPrices();
    renderTeam();
    renderHours();
    renderEstimator();
    renderBigNext();
  }

  /* "Made by Sajtify" bar on the demo: hideable for this visit only ----- */
  const demo = $('demoBar');
  if (demo) {
    try {
      if (sessionStorage.getItem('demoBarHidden') === '1') demo.hidden = true;
    } catch (e) { /* storage blocked: keep the bar */ }
    demo.querySelector('.demo-close').addEventListener('click', () => {
      demo.hidden = true;
      try { sessionStorage.setItem('demoBarHidden', '1'); } catch (e) { /* ignore */ }
    });
  }

  /* 3D hero: loaded after the page is usable, and only where a GPU can draw it.
     Without one (software WebGL, data saver, 2G) the drawn arch stays instead. */
  function load3D() {
    const host = $('hero3d');
    if (!host) return;
    const go = () => {
      const sc = document.createElement('script');
      sc.type = 'module';
      sc.src = `${K.base}assets/js/hero3d.min.js`;
      document.body.appendChild(sc);
    };
    if (host.dataset.capture === '1') return go(); // video renders step it frame by frame
    const net = navigator.connection;
    if (net && (net.saveData || /(^|-)2g$/.test(net.effectiveType || ''))) return;
    try {
      const cv = document.createElement('canvas');
      const gl = cv.getContext('webgl2') || cv.getContext('webgl');
      if (!gl) return;
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return;
    } catch (e) {
      return;
    }
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    const start = () => idle(go, { timeout: 1500 });
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }

  $('year').textContent = new Date().getFullYear();
  K.applyI18n();
  splitHeadline();
  drawArch();
  renderAll();
  load3D();
  K.store.on(() => {
    renderNext();
    renderBigNext();
  });
  document.addEventListener('kruna:lang', renderAll);
})();
