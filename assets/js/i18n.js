/* Two-language support (Serbian Latin / English).
   Static text uses data-i18n="key"; attributes use data-i18n-attr="placeholder:key,aria-label:key". */
(function () {
  'use strict';
  const K = (window.Kruna = window.Kruna || {});

  const DICT = {
    en: {
      skip: 'Skip to content',
      navTreatments: 'Treatments',
      navBooking: 'Booking',
      navTeam: 'Dentists',
      navVisit: 'Visit us',
      navMenu: 'Menu',
      bookCta: 'Book a visit',
      brandSub: 'dental studio',

      heroTitle: 'Calm, careful dentistry in the heart of Vračar',
      heroLead: 'Check-ups, fillings, implants, braces and whitening under one roof. Pick a time from our live calendar and you’re booked, no phone tag.',
      heroPrices: 'See prices',
      heroHours: 'Mon–Fri 9–20, Sat 9–14',
      nextTitle: 'Next free times',
      nextFor: 'for a check-up',
      nextAll: 'Open the full calendar',
      nextNone: 'The next three weeks are full. Call us and we’ll find a gap.',
      nextBook: 'Book',

      treatTitle: 'Treatments and prices',
      treatLead: 'Prices are in dinars. You get a written estimate before any longer treatment starts, and the price on it is the price you pay.',
      colLength: 'Length',
      colPrice: 'Price',
      min: '{n} min',
      free: 'Free',
      from: 'from {p}',
      book: 'Book',

      bookTitle: 'Book a visit',
      bookLead: 'Choose a treatment and a dentist, then a day. Taken times stay visible, so you can see how the week really looks.',
      fTreatment: 'Treatment',
      fDentist: 'Dentist',
      anyDentist: 'Any dentist',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      legFree: 'Plenty free',
      legBusy: 'Filling up',
      legFull: 'Fully booked',
      stFree: 'free times available',
      stBusy: 'few times left',
      stFull: 'fully booked',
      stClosed: 'closed',
      dayGlance: 'Day at a glance',
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      pickDay: 'Pick a day to see free times.',
      noSlots: 'No free times this day for this treatment.',
      nextFreeDay: 'Show the next free day',
      withDoc: 'with {doc}',
      summary: '{svc} with {doc}',
      fName: 'Your name',
      fPhone: 'Phone',
      fEmail: 'Email (optional)',
      fNote: 'Anything we should know? (optional)',
      fNotePh: 'e.g. sensitive tooth on the lower left',
      confirm: 'Confirm booking',
      errName: 'Enter your name so we know who to expect.',
      errPhone: 'Enter a phone number we can text a reminder to.',
      errTaken: 'Someone just took that time. Pick another one.',
      doneTitle: 'You’re booked',
      doneText: 'We’ll text you a reminder the day before. Need to change it? Cancel below and pick a new time.',
      addCal: 'Add to calendar',
      bookAnother: 'Book another visit',
      mineTitle: 'Your bookings',
      mineNote: 'Saved in this browser.',
      cancel: 'Cancel',
      cancelAsk: 'Cancel this visit?',
      cancelYes: 'Yes, cancel',
      cancelNo: 'Keep it',
      cancelled: 'Visit cancelled',
      booked: 'Visit booked',

      visitTitle: 'Your first visit',
      step1: 'Book online',
      step1t: 'Pick a time that suits you. A text confirmation arrives straight away.',
      step2: 'Exam and X-ray',
      step2t: 'A relaxed 30-minute check-up with a low-dose digital X-ray, so nothing is guessed.',
      step3: 'A clear plan',
      step3t: 'You leave with a written treatment plan and fixed prices. No surprises on the bill.',

      teamTitle: 'The dentists',
      teamLead: 'Three dentists, one shared calendar. Book a specific person or let us pick whoever is free first.',

      findTitle: 'Visit us',
      findLead: 'Five minutes’ walk from Kalenić market, with street parking nearby. The studio is on the ground floor with step-free access.',
      hoursTitle: 'Opening hours',
      closed: 'Closed',
      today: 'Today',
      callUs: 'Call us',
      directions: 'Get directions',
      emailUs: 'Email us',

      footRights: 'All rights reserved.',
      footStaff: 'Staff schedule',
      footTop: 'Back to top',

      /* staff schedule */
      schedTitle: 'Schedule',
      backSite: 'Back to website',
      todayBtn: 'Today',
      prev: 'Previous',
      next: 'Next',
      vDay: 'Day',
      vWeek: 'Week',
      vMonth: 'Month',
      newAppt: 'New appointment',
      editAppt: 'Edit appointment',
      showDentists: 'Show dentists',
      todayList: 'Today',
      noToday: 'No appointments today.',
      inView: 'In this view',
      apptCount: '{n} appointments',
      hoursBooked: '{h} h booked',
      statAppts: 'appointments',
      statHours: 'hours booked',
      utilisation: '{p}% of working time',
      exportIcs: 'Export view (.ics)',
      resetDemo: 'Reset demo data',
      resetAsk: 'Replace all appointments with fresh demo data?',
      resetYes: 'Yes, reset',
      resetDone: 'Demo data restored',
      demoNote: 'Demo: appointments are saved in this browser only. Connect a backend before using it with real patients.',
      fPatient: 'Patient',
      fDate: 'Date',
      fStart: 'Start',
      fDur: 'Length',
      fNoteStaff: 'Note',
      save: 'Save appointment',
      del: 'Delete',
      delConfirm: 'Confirm delete',
      close: 'Close',
      saved: 'Appointment saved',
      deleted: 'Appointment deleted',
      errPatient: 'Enter the patient’s name.',
      errHours: 'That time is outside the dentist’s working hours.',
      errClash: 'The dentist already has an appointment at that time.',
      errMissing: 'That appointment no longer exists.',
      more: '+{n} more',
      addAt: 'Add at {t}',
      notWorking: 'Not working',
    },
    sr: {
      skip: 'Preskoči na sadržaj',
      navTreatments: 'Usluge',
      navBooking: 'Zakazivanje',
      navTeam: 'Stomatolozi',
      navVisit: 'Kontakt',
      navMenu: 'Meni',
      bookCta: 'Zakaži termin',
      brandSub: 'stomatološki studio',

      heroTitle: 'Mirna i pažljiva stomatologija u srcu Vračara',
      heroLead: 'Pregledi, plombe, implanti, proteze i izbeljivanje na jednom mestu. Izaberite termin u našem kalendaru i to je to, bez čekanja na telefonu.',
      heroPrices: 'Pogledaj cene',
      heroHours: 'Pon–Pet 9–20, Sub 9–14',
      nextTitle: 'Prvi slobodni termini',
      nextFor: 'za pregled',
      nextAll: 'Otvori ceo kalendar',
      nextNone: 'Naredne tri nedelje su popunjene. Pozovite nas i naći ćemo termin.',
      nextBook: 'Zakaži',

      treatTitle: 'Usluge i cene',
      treatLead: 'Cene su u dinarima. Pre svake duže terapije dobijate pismenu procenu, i cena na njoj je cena koju plaćate.',
      colLength: 'Trajanje',
      colPrice: 'Cena',
      min: '{n} min',
      free: 'Besplatno',
      from: 'od {p}',
      book: 'Zakaži',

      bookTitle: 'Zakažite posetu',
      bookLead: 'Izaberite uslugu i stomatologa, pa dan. Zauzeti termini ostaju vidljivi, pa vidite kako nedelja zaista izgleda.',
      fTreatment: 'Usluga',
      fDentist: 'Stomatolog',
      anyDentist: 'Bilo ko slobodan',
      prevMonth: 'Prethodni mesec',
      nextMonth: 'Sledeći mesec',
      legFree: 'Dosta slobodnih',
      legBusy: 'Popunjava se',
      legFull: 'Popunjeno',
      stFree: 'ima slobodnih termina',
      stBusy: 'malo slobodnih termina',
      stFull: 'popunjeno',
      stClosed: 'ne radimo',
      dayGlance: 'Pregled dana',
      morning: 'Pre podne',
      afternoon: 'Popodne',
      evening: 'Uveče',
      pickDay: 'Izaberite dan da vidite slobodne termine.',
      noSlots: 'Za ovu uslugu nema slobodnih termina tog dana.',
      nextFreeDay: 'Prikaži sledeći slobodan dan',
      withDoc: 'kod: {doc}',
      summary: '{svc}, {doc}',
      fName: 'Ime i prezime',
      fPhone: 'Telefon',
      fEmail: 'Email (nije obavezno)',
      fNote: 'Nešto što treba da znamo? (nije obavezno)',
      fNotePh: 'npr. osetljiv zub dole levo',
      confirm: 'Potvrdi termin',
      errName: 'Unesite ime da znamo koga očekujemo.',
      errPhone: 'Unesite broj telefona za SMS podsetnik.',
      errTaken: 'Neko je upravo uzeo taj termin. Izaberite drugi.',
      doneTitle: 'Termin je zakazan',
      doneText: 'Dan ranije šaljemo SMS podsetnik. Treba promena? Otkažite ispod i izaberite novi termin.',
      addCal: 'Dodaj u kalendar',
      bookAnother: 'Zakaži još jedan termin',
      mineTitle: 'Vaši termini',
      mineNote: 'Sačuvano u ovom pregledaču.',
      cancel: 'Otkaži',
      cancelAsk: 'Otkazati ovaj termin?',
      cancelYes: 'Da, otkaži',
      cancelNo: 'Ne',
      cancelled: 'Termin je otkazan',
      booked: 'Termin je zakazan',

      visitTitle: 'Vaša prva poseta',
      step1: 'Zakažite online',
      step1t: 'Izaberite termin koji vam odgovara. SMS potvrda stiže odmah.',
      step2: 'Pregled i snimak',
      step2t: 'Opušten pregled od 30 minuta uz digitalni snimak sa niskim zračenjem, da ništa ne bude napamet.',
      step3: 'Jasan plan',
      step3t: 'Odlazite sa pisanim planom terapije i fiksnim cenama. Bez iznenađenja na računu.',

      teamTitle: 'Stomatolozi',
      teamLead: 'Troje stomatologa, jedan zajednički kalendar. Zakažite kod određenog lekara ili kod onoga ko je prvi slobodan.',

      findTitle: 'Kako do nas',
      findLead: 'Pet minuta hoda od Kalenić pijace, parking na ulici u blizini. Studio je u prizemlju, bez stepenica.',
      hoursTitle: 'Radno vreme',
      closed: 'Ne radimo',
      today: 'Danas',
      callUs: 'Pozovite nas',
      directions: 'Uputstva za dolazak',
      emailUs: 'Pišite nam',

      footRights: 'Sva prava zadržana.',
      footStaff: 'Raspored za osoblje',
      footTop: 'Na vrh',

      schedTitle: 'Raspored',
      backSite: 'Nazad na sajt',
      todayBtn: 'Danas',
      prev: 'Prethodno',
      next: 'Sledeće',
      vDay: 'Dan',
      vWeek: 'Nedelja',
      vMonth: 'Mesec',
      newAppt: 'Novi termin',
      editAppt: 'Izmena termina',
      showDentists: 'Prikaži stomatologe',
      todayList: 'Danas',
      noToday: 'Danas nema termina.',
      inView: 'U ovom prikazu',
      apptCount: 'Termina: {n}',
      hoursBooked: 'Zauzeto: {h} h',
      statAppts: 'termina',
      statHours: 'sati zauzeto',
      utilisation: '{p}% radnog vremena',
      exportIcs: 'Izvezi prikaz (.ics)',
      resetDemo: 'Vrati demo podatke',
      resetAsk: 'Zameniti sve termine novim demo podacima?',
      resetYes: 'Da, vrati',
      resetDone: 'Demo podaci su vraćeni',
      demoNote: 'Demo: termini se čuvaju samo u ovom pregledaču. Povežite backend pre rada sa pravim pacijentima.',
      fPatient: 'Pacijent',
      fDate: 'Datum',
      fStart: 'Početak',
      fDur: 'Trajanje',
      fNoteStaff: 'Napomena',
      save: 'Sačuvaj termin',
      del: 'Obriši',
      delConfirm: 'Potvrdi brisanje',
      close: 'Zatvori',
      saved: 'Termin je sačuvan',
      deleted: 'Termin je obrisan',
      errPatient: 'Unesite ime pacijenta.',
      errHours: 'To vreme je van radnog vremena stomatologa.',
      errClash: 'Stomatolog već ima termin u to vreme.',
      errMissing: 'Taj termin više ne postoji.',
      more: '+{n} još',
      addAt: 'Dodaj u {t}',
      notWorking: 'Ne radi',
    },
  };

  function initialLang() {
    try {
      const saved = localStorage.getItem('kruna.lang');
      if (saved === 'sr' || saved === 'en') return saved;
    } catch (e) {
      /* ignore */
    }
    const nav = (navigator.language || 'en').toLowerCase();
    return /^(sr|hr|bs|sh|cnr)/.test(nav) ? 'sr' : 'en';
  }

  K.lang = initialLang();
  K.locale = () => (K.lang === 'sr' ? 'sr-Latn-RS' : 'en-GB');
  K.t = (key, vars) => {
    let s = (DICT[K.lang] && DICT[K.lang][key]) || DICT.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => (s = s.split(`{${k}}`).join(vars[k])));
    return s;
  };
  K.L = (obj) => (obj ? obj[K.lang] || obj.en : '');
  K.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  K.fmtDate = (date, opts) => new Intl.DateTimeFormat(K.locale(), opts).format(date);
  K.fmtNum = (n) => new Intl.NumberFormat(K.locale()).format(n);
  K.fmtPrice = (svc) => {
    if (!svc.price) return K.t('free');
    const p = `${K.fmtNum(svc.price)} RSD`;
    return svc.from ? K.t('from', { p }) : p;
  };
  /** Monday-first short weekday names */
  K.weekdayNames = (style) => {
    const monday = new Date(2024, 0, 1); // a Monday
    return Array.from({ length: 7 }, (_, i) => K.fmtDate(K.addDays(monday, i), { weekday: style || 'short' }));
  };

  K.applyI18n = (root) => {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = K.t(el.dataset.i18n);
    });
    scope.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(',').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        el.setAttribute(attr, K.t(key));
      });
    });
    document.documentElement.lang = K.lang === 'sr' ? 'sr-Latn' : 'en';
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === K.lang));
    });
  };

  K.setLang = (lang) => {
    K.lang = lang;
    try {
      localStorage.setItem('kruna.lang', lang);
    } catch (e) {
      /* ignore */
    }
    K.applyI18n();
    document.dispatchEvent(new CustomEvent('kruna:lang'));
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang]');
    if (btn) K.setLang(btn.dataset.lang);
  });

  /* Tiny shared toast */
  K.toast = (msg) => {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(K._toastT);
    K._toastT = setTimeout(() => el.classList.remove('is-on'), 2600);
  };

  /* Escape text for innerHTML templates */
  K.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
