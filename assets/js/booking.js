/* Patient booking widget: treatment + dentist → month calendar → free times → details → confirmation. */
(function () {
  'use strict';
  const K = window.Kruna;
  const $ = (id) => document.getElementById(id);
  const esc = K.esc;

  const state = {
    service: 'checkup',
    doctor: 'any',
    month: null, // Date, first of month
    date: null, // 'YYYY-MM-DD'
    start: null, // minutes
    slotDoctor: null,
    done: null, // appointment just booked
    sent: null, // endpoint delivery: 'pending' | 'ok' | 'fail' (null = WhatsApp hand-off)
    error: null,
    cancelAsk: null,
    form: { name: '', phone: '', email: '', note: '' },
  };
  let focusAfter = null;

  const monthOf = (key) => {
    const d = K.parseKey(key);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  };
  const svc = () => K.service(state.service);

  function firstFreeDay(fromKey) {
    const from = K.parseKey(fromKey);
    for (let i = 0; i <= K.CLINIC.horizonDays; i++) {
      const key = K.dateKey(K.addDays(from, i));
      if (K.freeStarts(key, state.service, state.doctor).length) return key;
    }
    return null;
  }

  function pickDoctor(ids, key) {
    return ids.slice().sort((a, b) => K.bookedMinutes(a, key) - K.bookedMinutes(b, key))[0];
  }

  function longDate(key) {
    return K.cap(K.fmtDate(K.parseKey(key), { weekday: 'long', day: 'numeric', month: 'long' }));
  }

  /* ---------------------------------------------------------------- */
  function renderControls() {
    const sel = $('bkService');
    sel.innerHTML = K.CATEGORIES.map((c) => {
      const opts = K.SERVICES.filter((s) => s.cat === c.id)
        .map((s) => `<option value="${s.id}"${s.id === state.service ? ' selected' : ''}>${esc(K.L(s.name))} (${K.t('min', { n: s.dur })})</option>`)
        .join('');
      return `<optgroup label="${esc(K.L(c.name))}">${opts}</optgroup>`;
    }).join('');

    const docs = [{ id: 'any' }].concat(K.DOCTORS);
    $('bkDoctors').innerHTML = docs
      .map((d) => {
        const offers = d.id === 'any' || d.services.includes(state.service);
        const label = d.id === 'any' ? K.t('anyDentist') : d.name;
        const avatar =
          d.id === 'any'
            ? '<span class="avatar avatar-any" aria-hidden="true"><i></i><i></i><i></i></span>'
            : `<span class="avatar" style="--c:${d.color}" aria-hidden="true">${d.initials}</span>`;
        return `<button type="button" class="doc-chip" data-doc="${d.id}" aria-pressed="${state.doctor === d.id}"${offers ? '' : ' disabled'}>${avatar}<span>${esc(label)}</span></button>`;
      })
      .join('');
  }

  function dayStatus(key) {
    if (!K.bookable(key)) return { st: 'closed', load: 0 };
    const free = K.freeStarts(key, state.service, state.doctor).length;
    const load = K.dayLoad(key, state.doctor, state.service);
    if (!free) return { st: 'full', load: 1 };
    return { st: load > 0.62 || free < 5 ? 'busy' : 'free', load };
  }

  function renderCalendar() {
    const m = state.month;
    $('bkMonth').textContent = K.cap(K.fmtDate(m, { month: 'long', year: 'numeric' }));

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = K.addDays(now, K.CLINIC.horizonDays);
    $('bkPrev').disabled = m <= thisMonth;
    $('bkNext').disabled = new Date(m.getFullYear(), m.getMonth() + 1, 1) > lastDay;

    const names = K.weekdayNames('short');
    let html = names.map((n) => `<span class="cal-wd" aria-hidden="true">${esc(n.replace('.', ''))}</span>`).join('');
    const offset = (m.getDay() + 6) % 7;
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    for (let i = 0; i < offset; i++) html += '<span class="cal-cell is-blank"></span>';
    const today = K.todayKey();
    const stText = { free: K.t('stFree'), busy: K.t('stBusy'), full: K.t('stFull'), closed: K.t('stClosed') };
    for (let d = 1; d <= days; d++) {
      const date = new Date(m.getFullYear(), m.getMonth(), d);
      const key = K.dateKey(date);
      const { st, load } = dayStatus(key);
      const off = st === 'closed' || st === 'full';
      const label = `${longDate(key)}, ${stText[st]}`;
      html += `<button type="button" class="cal-cell st-${st}${key === today ? ' is-today' : ''}" data-date="${key}"
        aria-pressed="${key === state.date}" aria-label="${esc(label)}"${off ? ' disabled' : ''}>
        <span class="cal-num">${d}</span>
        ${st === 'closed' ? '' : `<span class="cal-bar"><i style="width:${Math.round(Math.max(load, 0.06) * 100)}%"></i></span>`}
      </button>`;
    }
    $('bkGrid').innerHTML = html;
  }

  function strip(key) {
    const ch = K.clinicHours(key);
    if (!ch) return '';
    const [a, b] = ch;
    const pct = (x) => `${(((x - a) / (b - a)) * 100).toFixed(3)}%`;
    const span = (x, y) => `left:${pct(x)};width:calc(${pct(y)} - ${pct(x)})`;
    const docs = state.doctor === 'any' ? K.doctorsFor(state.service) : [K.doctor(state.doctor)];
    const lanes = docs
      .map((d) => {
        const wh = K.workHours(d.id, key);
        let seg = '';
        if (!wh) seg += `<i class="seg seg-off" style="${span(a, b)}"></i>`;
        else {
          if (wh[0] > a) seg += `<i class="seg seg-off" style="${span(a, wh[0])}"></i>`;
          if (wh[1] < b) seg += `<i class="seg seg-off" style="${span(wh[1], b)}"></i>`;
        }
        K.store.forDate(key).forEach((ap) => {
          if (ap.doctor === d.id) seg += `<i class="seg seg-busy" style="${span(ap.start, ap.start + ap.dur)}"></i>`;
        });
        if (state.start != null && state.slotDoctor === d.id) {
          seg += `<i class="seg seg-pick" style="${span(state.start, state.start + svc().dur)}"></i>`;
        }
        return `<div class="lane" style="--c:${d.color}">
          <span class="lane-who" title="${esc(d.name)}">${d.initials}</span>
          <div class="lane-track">${seg}</div>
        </div>`;
      })
      .join('');
    let ticks = '';
    for (let h = a; h <= b - 90; h += 120) ticks += `<span style="left:${pct(h)}">${h / 60}</span>`;
    ticks += `<span class="tick-end" style="left:100%">${b / 60}</span>`;
    return `<div class="strip">
      <span class="strip-label">${esc(K.t('dayGlance'))}</span>
      ${lanes}
      <div class="strip-ticks">${ticks}</div>
    </div>`;
  }

  function slotGroups(key) {
    const starts = K.freeStarts(key, state.service, state.doctor);
    if (!starts.length) {
      return `<div class="empty">
        <p>${esc(K.t('noSlots'))}</p>
        <button type="button" class="btn btn-ghost btn-sm" data-act="nextday">${esc(K.t('nextFreeDay'))}</button>
      </div>`;
    }
    const parts = [
      { key: 'morning', test: (t) => t < 12 * 60 },
      { key: 'afternoon', test: (t) => t >= 12 * 60 && t < 17 * 60 },
      { key: 'evening', test: (t) => t >= 17 * 60 },
    ];
    return parts
      .map((p) => {
        const list = starts.filter((s) => p.test(s.start));
        if (!list.length) return '';
        return `<div class="slot-group">
          <h4>${esc(K.t(p.key))}</h4>
          <div class="slots">${list
            .map(
              (s) =>
                `<button type="button" class="slot" data-start="${s.start}" data-docs="${s.doctors.join(',')}" aria-pressed="${s.start === state.start}">${K.fmtTime(s.start)}</button>`
            )
            .join('')}</div>
        </div>`;
      })
      .join('');
  }

  function formHtml(key) {
    const s = svc();
    const doc = K.doctor(state.slotDoctor);
    const f = state.form;
    return `<form class="bk-form" id="bkForm" novalidate>
      <div class="bk-summary">
        <strong>${esc(longDate(key))}, ${K.fmtTime(state.start)}</strong>
        <span>${esc(K.t('summary', { svc: K.L(s.name), doc: doc.name }))}, ${esc(K.t('min', { n: s.dur }))}, ${esc(K.fmtPrice(s))}</span>
      </div>
      <div class="form-grid">
        <label class="field"><span class="field-label">${esc(K.t('fName'))}</span>
          <input name="name" autocomplete="name" required value="${esc(f.name)}" /></label>
        <label class="field"><span class="field-label">${esc(K.t('fPhone'))}</span>
          <input name="phone" type="tel" autocomplete="tel" inputmode="tel" required value="${esc(f.phone)}" placeholder="+381 6x xxx xxxx" /></label>
        <label class="field"><span class="field-label">${esc(K.t('fEmail'))}</span>
          <input name="email" type="email" autocomplete="email" value="${esc(f.email)}" /></label>
        <label class="field field-wide"><span class="field-label">${esc(K.t('fNote'))}</span>
          <textarea name="note" rows="2" placeholder="${esc(K.t('fNotePh'))}">${esc(f.note)}</textarea></label>
      </div>
      ${state.error ? `<p class="form-error" role="alert">${esc(K.t(state.error))}</p>` : ''}
      <button type="submit" class="btn btn-primary btn-block">${esc(K.t('confirm'))}</button>
    </form>`;
  }

  /** The booking as a message the clinic can read at a glance. */
  function bookingMessage(a) {
    const s = K.service(a.service);
    return [
      K.t('waIntro'),
      '',
      K.L(s.name),
      `${longDate(a.date)}, ${K.fmtTime(a.start)}`,
      K.doctor(a.doctor).name,
      `${K.t('waName')}: ${a.patient}`,
      `${K.t('waPhone')}: ${a.phone}`,
      a.note ? `${K.t('waNote')}: ${a.note}` : '',
    ].filter((x, i) => x || i === 1).join('\n');
  }
  K.waLink = (text) => `https://wa.me/${K.CLINIC.whatsappNumber}?text=${encodeURIComponent(text)}`;

  function doneHtml() {
    const a = state.done;
    const s = K.service(a.service);
    const delivered = state.sent === 'ok' || state.sent === 'pending';
    const viaWa = !delivered; // no endpoint configured, or it failed
    return `<div class="done">
      <svg class="done-mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="m15 24.5 6 6 12-13"/></svg>
      <h3 tabindex="-1" id="bkDoneTitle">${esc(K.t(viaWa ? 'doneTitleWa' : 'doneTitle'))}</h3>
      <p class="done-when">${esc(longDate(a.date))}, ${K.fmtTime(a.start)}</p>
      <p>${esc(K.t('summary', { svc: K.L(s.name), doc: K.doctor(a.doctor).name }))}</p>
      <p class="muted">${esc(K.t(state.sent === 'fail' ? 'sendFail' : viaWa ? 'doneTextWa' : 'doneText'))}</p>
      <div class="done-actions">
        ${viaWa ? `<a class="btn btn-primary btn-sm btn-wa" href="${esc(K.waLink(bookingMessage(a)))}" target="_blank" rel="noopener" data-track="whatsapp_booking">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.6 8.4c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .6.5l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.8 1.1 1.5 2 2 .3.2.5.1.6 0l.6-.7c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .5-.2 1.2-.8 1.5-.5.3-1.4.5-3-.2-1.7-.8-2.9-2.3-3.6-3.5-.6-1-.6-2-.4-2.8Z"/></svg>
            ${esc(K.t('sendWa'))}</a>` : ''}
        <button type="button" class="btn ${viaWa ? 'btn-ghost' : 'btn-primary'} btn-sm" data-act="ics" data-id="${a.id}">${esc(K.t('addCal'))}</button>
        <button type="button" class="btn btn-quiet btn-sm" data-act="again">${esc(K.t('bookAnother'))}</button>
      </div>
    </div>`;
  }

  function deliver(a) {
    const url = K.CLINIC.booking && K.CLINIC.booking.endpoint;
    if (!url) {
      state.sent = null;
      return;
    }
    state.sent = 'pending';
    const s = K.service(a.service);
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...a, serviceName: K.L(s.name), doctorName: K.doctor(a.doctor).name, when: `${longDate(a.date)}, ${K.fmtTime(a.start)}`, message: bookingMessage(a) }),
    })
      .then((r) => (state.sent = r.ok ? 'ok' : 'fail'))
      .catch(() => (state.sent = 'fail'))
      .finally(() => state.done && state.done.id === a.id && render());
  }

  function renderDay() {
    const el = $('bkDay');
    if (state.done) {
      el.innerHTML = doneHtml();
      return;
    }
    if (!state.date) {
      el.innerHTML = `<div class="empty"><p>${esc(K.t('pickDay'))}</p></div>`;
      return;
    }
    const s = svc();
    el.innerHTML = `<div class="day-head">
        <h3>${esc(longDate(state.date))}</h3>
        <span>${esc(K.L(s.name))}, ${esc(K.t('min', { n: s.dur }))}</span>
      </div>
      ${strip(state.date)}
      <div class="slot-wrap">${slotGroups(state.date)}</div>
      ${state.start != null ? formHtml(state.date) : ''}`;
  }

  function renderMine() {
    const list = K.store.mine();
    $('bkMine').hidden = !list.length;
    $('bkMineList').innerHTML = list
      .map((a) => {
        const d = K.parseKey(a.date);
        const s = K.service(a.service);
        const asking = state.cancelAsk === a.id;
        return `<li class="mine-item">
          <div class="mine-date" aria-hidden="true">
            <span class="mine-day">${d.getDate()}</span>
            <span class="mine-mon">${esc(K.fmtDate(d, { month: 'short' }).replace('.', ''))}</span>
          </div>
          <div class="mine-info">
            <strong>${esc(K.cap(K.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })))}, ${K.fmtTime(a.start)}</strong>
            <span>${esc(K.t('summary', { svc: K.L(s.name), doc: K.doctor(a.doctor).name }))}</span>
          </div>
          <div class="mine-actions">${
            asking
              ? `<span class="mine-ask">${esc(K.t('cancelAsk'))}</span>
                 <button type="button" class="btn btn-danger btn-sm" data-act="cancel-yes" data-id="${a.id}">${esc(K.t('cancelYes'))}</button>
                 <button type="button" class="btn btn-ghost btn-sm" data-act="cancel-no">${esc(K.t('cancelNo'))}</button>`
              : `<button type="button" class="btn btn-ghost btn-sm" data-act="ics" data-id="${a.id}">${esc(K.t('addCal'))}</button>
                 <button type="button" class="btn btn-quiet btn-sm" data-act="cancel" data-id="${a.id}">${esc(K.t('cancel'))}</button>`
          }</div>
        </li>`;
      })
      .join('');
  }

  function render() {
    renderControls();
    renderCalendar();
    renderDay();
    renderMine();
    if (focusAfter) {
      const el = document.querySelector(focusAfter);
      if (el) el.focus({ preventScroll: true });
      focusAfter = null;
    }
  }

  /* ---------------------------------------------------------------- */
  function exportOne(id) {
    const a = K.store.get(id);
    if (!a) return;
    const ics = K.toICS([a], (x) => ({
      summary: `Kruna Dental Studio: ${K.L(K.service(x.service).name)}`,
      description: `${K.doctor(x.doctor).name}\n${K.CLINIC.phone}`,
    }));
    K.download(`kruna-${a.date}-${K.fmtTime(a.start).replace(':', '')}.ics`, ics, 'text/calendar');
  }

  function scrollIntoViewIfNarrow(el) {
    if (window.matchMedia('(max-width: 900px)').matches) {
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function bind() {
    $('bkService').addEventListener('change', (e) => {
      state.service = e.target.value;
      const d = K.doctor(state.doctor);
      if (d && !d.services.includes(state.service)) state.doctor = 'any';
      state.start = null;
      state.error = null;
      if (!state.date || !K.freeStarts(state.date, state.service, state.doctor).length) {
        state.date = firstFreeDay(K.todayKey());
        if (state.date) state.month = monthOf(state.date);
      }
      render();
    });

    $('bkDoctors').addEventListener('click', (e) => {
      const b = e.target.closest('[data-doc]');
      if (!b || b.disabled) return;
      state.doctor = b.dataset.doc;
      state.start = null;
      state.error = null;
      state.done = null;
      if (!state.date || !K.freeStarts(state.date, state.service, state.doctor).length) {
        state.date = firstFreeDay(K.todayKey());
        if (state.date) state.month = monthOf(state.date);
      }
      focusAfter = `[data-doc="${state.doctor}"]`;
      render();
    });

    $('bkPrev').addEventListener('click', () => {
      state.month = new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1);
      renderCalendar();
    });
    $('bkNext').addEventListener('click', () => {
      state.month = new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1);
      renderCalendar();
    });

    $('bkGrid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-date]');
      if (!b || b.disabled) return;
      state.date = b.dataset.date;
      state.start = null;
      state.done = null;
      state.error = null;
      focusAfter = `[data-date="${state.date}"]`;
      render();
      scrollIntoViewIfNarrow($('bkDay'));
    });

    const day = $('bkDay');
    day.addEventListener('click', (e) => {
      const slot = e.target.closest('[data-start]');
      if (slot) {
        state.start = Number(slot.dataset.start);
        state.slotDoctor = pickDoctor(slot.dataset.docs.split(','), state.date);
        K.track('booking_slot_selected', { service: state.service });
        state.error = null;
        focusAfter = `[data-start="${state.start}"]`;
        render();
        const form = $('bkForm');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      const act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'nextday') {
        const next = firstFreeDay(K.dateKey(K.addDays(K.parseKey(state.date), 1)));
        if (next) {
          state.date = next;
          state.month = monthOf(next);
          render();
        }
      } else if (act.dataset.act === 'again') {
        state.done = null;
        state.start = null;
        render();
      } else if (act.dataset.act === 'ics') {
        exportOne(act.dataset.id);
      }
    });

    day.addEventListener('input', (e) => {
      if (e.target.name && e.target.name in state.form) state.form[e.target.name] = e.target.value;
    });

    day.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = state.form;
      state.error = null;
      if (f.name.trim().length < 2) state.error = 'errName';
      else if (f.phone.replace(/\D/g, '').length < 6) state.error = 'errPhone';
      if (state.error) {
        focusAfter = state.error === 'errName' ? '#bkForm [name="name"]' : '#bkForm [name="phone"]';
        render();
        return;
      }
      const s = svc();
      const res = K.store.add({
        date: state.date,
        start: state.start,
        dur: s.dur,
        service: s.id,
        doctor: state.slotDoctor,
        patient: f.name.trim(),
        phone: f.phone.trim(),
        email: f.email.trim(),
        note: f.note.trim(),
      });
      if (res.error) {
        state.error = 'errTaken';
        state.start = null;
        render();
        return;
      }
      K.store.addMine(res.appt.id);
      state.done = res.appt;
      deliver(res.appt);
      K.track('booking_completed', { service: s.id, doctor: res.appt.doctor, value: s.price, currency: 'RSD' });
      state.start = null;
      state.form.note = '';
      focusAfter = '#bkDoneTitle';
      render();
      K.toast(K.t('booked'));
    });

    $('bkMineList').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]');
      if (!act) return;
      const id = act.dataset.id;
      if (act.dataset.act === 'ics') exportOne(id);
      else if (act.dataset.act === 'cancel') {
        state.cancelAsk = id;
        focusAfter = `[data-act="cancel-no"]`;
        renderMine();
        document.querySelector(focusAfter).focus();
        focusAfter = null;
      } else if (act.dataset.act === 'cancel-no') {
        state.cancelAsk = null;
        renderMine();
      } else if (act.dataset.act === 'cancel-yes') {
        state.cancelAsk = null;
        if (state.done && state.done.id === id) state.done = null;
        K.store.remove(id);
        K.toast(K.t('cancelled'));
      }
    });
  }

  /* Public: let other parts of the page jump into the widget with choices made. */
  K.booking = {
    preselect(opts) {
      opts = opts || {};
      if (opts.service) state.service = opts.service;
      if (opts.doctor) {
        state.doctor = opts.doctor;
        const d = K.doctor(opts.doctor);
        if (d && !d.services.includes(state.service)) state.service = d.services[0];
      } else if (opts.service) {
        const d = K.doctor(state.doctor);
        if (d && !d.services.includes(state.service)) state.doctor = 'any';
      }
      state.done = null;
      state.error = null;
      state.start = null;
      if (opts.date) state.date = opts.date;
      if (!state.date || !K.freeStarts(state.date, state.service, state.doctor).length) state.date = firstFreeDay(K.todayKey());
      if (state.date) state.month = monthOf(state.date);
      if (opts.date && opts.start != null) {
        const hit = K.freeStarts(state.date, state.service, state.doctor).find((s) => s.start === opts.start);
        if (hit) {
          state.start = opts.start;
          state.slotDoctor = opts.slotDoctor && hit.doctors.includes(opts.slotDoctor) ? opts.slotDoctor : pickDoctor(hit.doctors, state.date);
        }
      }
      render();
      const target = state.start != null ? $('bkDay') : $('booking');
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (state.start != null) setTimeout(() => {
        const n = document.querySelector('#bkForm [name="name"]');
        if (n) n.focus({ preventScroll: true });
      }, 450);
    },
  };

  function init() {
    if (!$('booker')) return;
    const now = new Date();
    state.month = new Date(now.getFullYear(), now.getMonth(), 1);
    state.date = firstFreeDay(K.todayKey());
    if (state.date) state.month = monthOf(state.date);
    bind();
    render();
    K.store.on(render);
    document.addEventListener('kruna:lang', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
