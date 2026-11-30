/* Staff schedule: day / week / month views of every appointment, with add, edit and delete. */
(function () {
  'use strict';
  const K = window.Kruna;
  const $ = (id) => document.getElementById(id);
  const esc = K.esc;

  const ROW = 16; // px per 15 minutes
  const H0 = Math.min(...Object.values(K.CLINIC.hours).map((h) => h[0])) * 60;
  const H1 = Math.max(...Object.values(K.CLINIC.hours).map((h) => h[1])) * 60;
  const px = (min) => ((min - H0) / 15) * ROW;
  const isNarrow = () => window.matchMedia('(max-width: 760px)').matches;

  const state = {
    view: isNarrow() ? 'day' : 'week',
    anchor: K.startOfDay(new Date()),
    docs: new Set(K.DOCTORS.map((d) => d.id)),
    editing: null,
    delAsk: false,
    resetAsk: false,
    flash: null,
  };

  const visibleDocs = () => K.DOCTORS.filter((d) => state.docs.has(d.id));
  const svcName = (id) => K.L(K.service(id).name);

  function rangeDays() {
    if (state.view === 'day') return [state.anchor];
    if (state.view === 'week') {
      const mon = K.startOfWeek(state.anchor);
      return Array.from({ length: 7 }, (_, i) => K.addDays(mon, i)).filter((d) => K.CLINIC.hours[d.getDay()]);
    }
    const first = new Date(state.anchor.getFullYear(), state.anchor.getMonth(), 1);
    const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => K.addDays(first, i));
  }
  function inRange() {
    const keys = new Set(rangeDays().map(K.dateKey));
    return K.store
      .all()
      .filter((a) => keys.has(a.date) && state.docs.has(a.doctor))
      .sort((a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1));
  }

  /* Toolbar ------------------------------------------------------------ */
  function renderToolbar() {
    const a = state.anchor;
    let label;
    if (state.view === 'day') label = K.cap(K.fmtDate(a, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    else if (state.view === 'week') {
      const days = rangeDays();
      const s = days[0];
      const e = days[days.length - 1];
      label = `${K.fmtDate(s, { day: 'numeric', month: 'short' })} – ${K.fmtDate(e, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    } else label = K.cap(K.fmtDate(a, { month: 'long', year: 'numeric' }));
    $('scRange').textContent = label;
    document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));

    $('scFilters').innerHTML = K.DOCTORS.map(
      (d) => `<button type="button" class="filter-chip" data-filter="${d.id}" style="--c:${d.color}" aria-pressed="${state.docs.has(d.id)}">
        <span class="filter-dot" aria-hidden="true"></span>${esc(d.name)}</button>`
    ).join('');
  }

  /* Time grid (day + week) --------------------------------------------- */
  function laneHtml(doc, key) {
    const wh = K.workHours(doc.id, key);
    let off = '';
    if (!wh) off = `<div class="off" style="top:0;height:${px(H1)}px"><span>${esc(K.t('notWorking'))}</span></div>`;
    else {
      if (wh[0] > H0) off += `<div class="off" style="top:0;height:${px(wh[0])}px"></div>`;
      if (wh[1] < H1) off += `<div class="off" style="top:${px(wh[1])}px;height:${px(H1) - px(wh[1])}px"></div>`;
    }
    const evs = K.store
      .forDate(key)
      .filter((a) => a.doctor === doc.id)
      .map((a) => {
        const h = (a.dur / 15) * ROW - 3;
        const s = K.service(a.service);
        const title = `${K.fmtTime(a.start)}–${K.fmtTime(a.start + a.dur)} ${a.patient}, ${K.L(s.name)} (${doc.name})`;
        return `<button type="button" class="ev${a.dur <= 15 ? ' ev-xs' : a.dur <= 30 ? ' ev-sm' : ''}${state.flash === a.id ? ' is-new' : ''}"
            data-id="${a.id}" style="top:${px(a.start) + 1}px;height:${h}px" title="${esc(title)}" aria-label="${esc(title)}">
          <span class="ev-time">${K.fmtTime(a.start)}</span>
          <span class="ev-who">${esc(a.patient)}</span>
          <span class="ev-what">${esc(K.L(s.name))}</span>
        </button>`;
      })
      .join('');
    return `<div class="lane-col" data-key="${key}" data-doc="${doc.id}" style="--c:${doc.color}">${off}${evs}</div>`;
  }

  function timeGrid(cols) {
    const today = K.todayKey();
    const hours = [];
    for (let h = H0; h <= H1; h += 60) hours.push(h);
    const nowM = K.nowMinutes();
    const head = cols
      .map(
        (c) => `<div class="tg-colhead${c.key === today ? ' is-today' : ''}">
          ${c.head}
          <span class="tg-lanes" aria-hidden="true">${c.lanes.map((d) => `<i style="--c:${d.color}"></i>`).join('')}</span>
        </div>`
      )
      .join('');
    const body = cols
      .map((c) => {
        const now = c.key === today && nowM > H0 && nowM < H1 ? `<div class="now" style="top:${px(nowM)}px"></div>` : '';
        return `<div class="tg-col${c.key === today ? ' is-today' : ''}">
          ${c.lanes.map((d) => laneHtml(d, c.key)).join('')}${now}
        </div>`;
      })
      .join('');
    return `<div class="tg" style="--cols:${cols.length};--hour:${ROW * 4}px;--min-col:${state.view === 'week' ? 150 : 200}px">
      <div class="tg-head"><div class="tg-corner"></div>${head}</div>
      <div class="tg-body" style="height:${px(H1)}px">
        <div class="tg-times">${hours.map((h) => `<span style="top:${px(h)}px">${K.fmtTime(h)}</span>`).join('')}</div>
        ${body}
      </div>
    </div>`;
  }

  function weekView() {
    const docs = visibleDocs();
    return timeGrid(
      rangeDays().map((d) => ({
        key: K.dateKey(d),
        lanes: docs,
        head: `<span class="tg-wd">${esc(K.fmtDate(d, { weekday: 'short' }).replace('.', ''))}</span><span class="tg-num">${d.getDate()}</span>`,
      }))
    );
  }

  function dayView() {
    const key = K.dateKey(state.anchor);
    if (!K.clinicHours(key)) return `<div class="board-empty">${esc(K.t('closed'))}</div>`;
    return timeGrid(
      visibleDocs().map((d) => ({
        key,
        lanes: [d],
        head: `<span class="tg-doc" style="--c:${d.color}"><span class="avatar" style="--c:${d.color}">${d.initials}</span>${esc(d.name)}</span>`,
      }))
    );
  }

  function monthView() {
    const first = new Date(state.anchor.getFullYear(), state.anchor.getMonth(), 1);
    const start = K.startOfWeek(first);
    const today = K.todayKey();
    const all = K.store.all().filter((a) => state.docs.has(a.doctor));
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const weeks = Math.ceil((K.daysBetween(start, first) + daysInMonth) / 7);
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = K.addDays(start, i);
      const key = K.dateKey(d);
      const list = all.filter((a) => a.date === key).sort((a, b) => a.start - b.start);
      const out = d.getMonth() !== first.getMonth();
      const closed = !K.clinicHours(key);
      cells += `<button type="button" class="mg-cell${out ? ' is-out' : ''}${key === today ? ' is-today' : ''}${closed ? ' is-closed' : ''}" data-goto="${key}"
          aria-label="${esc(K.cap(K.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })))}, ${esc(K.t('apptCount', { n: list.length }))}">
        <span class="mg-top"><span class="mg-num">${d.getDate()}</span>${list.length ? `<span class="mg-count">${list.length}</span>` : ''}</span>
        <span class="mg-list">${list
          .slice(0, 3)
          .map((a) => `<span class="mg-ev" style="--c:${K.doctor(a.doctor).color}"><b>${K.fmtTime(a.start)}</b> ${esc(a.patient)}</span>`)
          .join('')}${list.length > 3 ? `<span class="mg-more">${esc(K.t('more', { n: list.length - 3 }))}</span>` : ''}</span>
      </button>`;
    }
    return `<div class="mg">
      <div class="mg-head">${K.weekdayNames('short').map((n) => `<span>${esc(n.replace('.', ''))}</span>`).join('')}</div>
      <div class="mg-grid">${cells}</div>
    </div>`;
  }

  function renderBoard() {
    const board = $('scBoard');
    const scroller = board.querySelector('.tg');
    const keepScroll = scroller ? scroller.scrollLeft : 0;
    board.dataset.view = state.view;
    board.innerHTML = state.view === 'month' ? monthView() : state.view === 'week' ? weekView() : dayView();
    const tg = board.querySelector('.tg');
    if (tg) tg.scrollLeft = keepScroll;
    state.flash = null;
  }

  /* Sidebar ------------------------------------------------------------ */
  function renderSide() {
    const now = new Date();
    const key = K.todayKey();
    $('scTodayDate').textContent = K.cap(K.fmtDate(now, { weekday: 'long', day: 'numeric', month: 'long' }));
    const today = K.store.forDate(key).filter((a) => state.docs.has(a.doctor));
    $('scTodayList').innerHTML = today.length
      ? today
          .map(
            (a) => `<li><button type="button" class="side-ev" data-id="${a.id}" style="--c:${K.doctor(a.doctor).color}">
              <span class="side-time">${K.fmtTime(a.start)}</span>
              <span class="side-info"><b>${esc(a.patient)}</b><span>${esc(svcName(a.service))}</span></span>
            </button></li>`
          )
          .join('')
      : `<li class="side-empty">${esc(K.t('noToday'))}</li>`;

    const list = inRange();
    const booked = list.reduce((s, a) => s + a.dur, 0);
    let work = 0;
    rangeDays().forEach((d) => {
      visibleDocs().forEach((doc) => {
        const wh = K.workHours(doc.id, K.dateKey(d));
        if (wh) work += wh[1] - wh[0];
      });
    });
    const pct = work ? Math.round((booked / work) * 100) : 0;
    $('scStats').innerHTML = `
      <li><b>${list.length}</b><span>${esc(K.t('statAppts'))}</span></li>
      <li><b>${K.fmtNum(Math.round(booked / 6) / 10)}</b><span>${esc(K.t('statHours'))}</span></li>
      <li class="stat-wide"><span class="util"><i style="width:${pct}%"></i></span><span>${esc(K.t('utilisation', { p: pct }))}</span></li>`;

    $('scActions').innerHTML = state.resetAsk
      ? `<p class="side-ask">${esc(K.t('resetAsk'))}</p>
         <div class="side-btns">
           <button type="button" class="btn btn-danger btn-sm" data-act="reset-yes">${esc(K.t('resetYes'))}</button>
           <button type="button" class="btn btn-ghost btn-sm" data-act="reset-no">${esc(K.t('cancelNo'))}</button>
         </div>`
      : `<button type="button" class="btn btn-ghost btn-sm btn-block" data-act="export">${esc(K.t('exportIcs'))}</button>
         <button type="button" class="btn btn-quiet btn-sm btn-block" data-act="reset">${esc(K.t('resetDemo'))}</button>`;
  }

  function render() {
    renderToolbar();
    renderBoard();
    renderSide();
  }

  /* Dialog ------------------------------------------------------------- */
  const dlg = $('scDialog');
  const form = $('scForm');

  function fillSelects() {
    form.service.innerHTML = K.SERVICES.map((s) => `<option value="${s.id}">${esc(K.L(s.name))}</option>`).join('');
    form.doctor.innerHTML = K.DOCTORS.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    form.dur.innerHTML = [15, 30, 45, 60, 75, 90, 120].map((m) => `<option value="${m}">${esc(K.t('min', { n: m }))}</option>`).join('');
  }

  function setDelButton() {
    const del = $('scDel');
    del.hidden = !state.editing;
    del.textContent = K.t(state.delAsk ? 'delConfirm' : 'del');
    del.className = `btn btn-sm ${state.delAsk ? 'btn-danger' : 'btn-quiet'}`;
  }

  function showError(key) {
    const el = $('scErr');
    el.hidden = !key;
    el.textContent = key ? K.t(key) : '';
  }

  function openDialog(appt, preset) {
    state.editing = appt ? appt.id : null;
    state.delAsk = false;
    fillSelects();
    const p = appt || preset || {};
    const service = p.service || (p.doctor ? K.doctor(p.doctor).services[0] : 'checkup');
    form.patient.value = p.patient || '';
    form.phone.value = p.phone || '';
    form.service.value = service;
    form.doctor.value = p.doctor || K.doctorsFor(service)[0].id;
    form.date.value = p.date || K.todayKey();
    form.start.value = K.fmtTime(p.start != null ? p.start : 10 * 60);
    form.dur.value = String(p.dur || K.service(service).dur);
    form.note.value = p.note || '';
    $('scDlgTitle').textContent = K.t(appt ? 'editAppt' : 'newAppt');
    showError(null);
    setDelButton();
    dlg.showModal();
    setTimeout(() => form.patient.focus(), 30);
  }

  form.service.addEventListener('change', () => {
    form.dur.value = String(K.service(form.service.value).dur);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.patient.value.trim()) {
      showError('errPatient');
      form.patient.focus();
      return;
    }
    if (!form.date.value || !form.start.value) return;
    const appt = {
      patient: form.patient.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      doctor: form.doctor.value,
      date: form.date.value,
      start: K.parseTime(form.start.value),
      dur: Number(form.dur.value),
      note: form.note.value.trim(),
    };
    const res = state.editing ? K.store.update(state.editing, appt) : K.store.add(appt);
    if (res.error) {
      showError(res.error);
      return;
    }
    state.flash = res.appt.id;
    // make sure the saved appointment is on screen
    if (!rangeDays().some((d) => K.dateKey(d) === appt.date)) state.anchor = K.parseKey(appt.date);
    state.docs.add(appt.doctor);
    dlg.close();
    render();
    K.toast(K.t('saved'));
  });

  $('scDel').addEventListener('click', () => {
    if (!state.delAsk) {
      state.delAsk = true;
      setDelButton();
      return;
    }
    K.store.remove(state.editing);
    dlg.close();
    K.toast(K.t('deleted'));
  });
  dlg.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => {
    state.editing = null;
    state.delAsk = false;
  });

  /* Wiring ------------------------------------------------------------- */
  function shift(dir) {
    const a = state.anchor;
    if (state.view === 'day') {
      let d = K.addDays(a, dir);
      if (!K.CLINIC.hours[d.getDay()]) d = K.addDays(d, dir); // skip the closed day
      state.anchor = d;
    } else if (state.view === 'week') state.anchor = K.addDays(a, 7 * dir);
    else state.anchor = new Date(a.getFullYear(), a.getMonth() + dir, 1);
    render();
  }
  $('scPrev').addEventListener('click', () => shift(-1));
  $('scNext').addEventListener('click', () => shift(1));
  $('scToday').addEventListener('click', () => {
    state.anchor = K.startOfDay(new Date());
    render();
  });
  document.querySelectorAll('[data-view]').forEach((b) =>
    b.addEventListener('click', () => {
      state.view = b.dataset.view;
      render();
    })
  );
  $('scNew').addEventListener('click', () => {
    const docs = visibleDocs();
    openDialog(null, { date: K.dateKey(state.anchor), doctor: docs.length ? docs[0].id : undefined });
  });
  $('scFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    const id = b.dataset.filter;
    if (state.docs.has(id)) {
      if (state.docs.size > 1) state.docs.delete(id);
    } else state.docs.add(id);
    render();
    const again = document.querySelector(`[data-filter="${id}"]`);
    if (again) again.focus();
  });

  const board = $('scBoard');
  board.addEventListener('click', (e) => {
    const ev = e.target.closest('.ev');
    if (ev) return openDialog(K.store.get(ev.dataset.id));
    const cell = e.target.closest('[data-goto]');
    if (cell) {
      state.anchor = K.parseKey(cell.dataset.goto);
      state.view = K.clinicHours(cell.dataset.goto) ? 'day' : 'week';
      return render();
    }
    const lane = e.target.closest('.lane-col');
    if (lane) {
      const y = e.clientY - lane.getBoundingClientRect().top;
      const start = H0 + Math.floor(y / ROW) * 15;
      openDialog(null, { date: lane.dataset.key, doctor: lane.dataset.doc, start });
    }
  });

  // Hover hint: shows where a click would add an appointment
  let ghost = null;
  board.addEventListener('mousemove', (e) => {
    const lane = e.target.closest('.lane-col');
    if (!lane || e.target.closest('.ev')) {
      if (ghost) ghost.remove();
      ghost = null;
      return;
    }
    const y = e.clientY - lane.getBoundingClientRect().top;
    const start = H0 + Math.floor(y / ROW) * 15;
    const free = K.isFree(lane.dataset.doc, lane.dataset.key, start, 15);
    if (!free) {
      if (ghost) ghost.remove();
      ghost = null;
      return;
    }
    if (!ghost) {
      ghost = document.createElement('div');
      ghost.className = 'ghost';
      ghost.setAttribute('aria-hidden', 'true');
    }
    if (ghost.parentNode !== lane) lane.appendChild(ghost);
    ghost.style.top = `${px(start) + 1}px`;
    ghost.textContent = `+ ${K.fmtTime(start)}`;
  });
  board.addEventListener('mouseleave', () => {
    if (ghost) ghost.remove();
    ghost = null;
  });

  document.querySelector('.sc-side').addEventListener('click', (e) => {
    const ev = e.target.closest('.side-ev');
    if (ev) return openDialog(K.store.get(ev.dataset.id));
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'export') {
      const days = rangeDays();
      const ics = K.toICS(inRange(), (x) => ({
        summary: `${x.patient}: ${svcName(x.service)}`,
        description: [K.doctor(x.doctor).name, x.phone, x.note].filter(Boolean).join('\n'),
      }));
      K.download(`kruna-schedule-${K.dateKey(days[0])}_${K.dateKey(days[days.length - 1])}.ics`, ics, 'text/calendar');
    } else if (a === 'reset') {
      state.resetAsk = true;
      renderSide();
      document.querySelector('[data-act="reset-no"]').focus();
    } else if (a === 'reset-no') {
      state.resetAsk = false;
      renderSide();
    } else if (a === 'reset-yes') {
      state.resetAsk = false;
      K.store.reset();
      K.toast(K.t('resetDone'));
    }
  });

  K.store.on(render);
  document.addEventListener('kruna:lang', render);
  K.applyI18n();
  render();
})();
