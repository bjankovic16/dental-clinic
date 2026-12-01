/* Kruna Dental Studio — clinic data, appointment store and availability logic.
   Plain script (no build step) so the site also works when opened from disk.
   Everything hangs off window.Kruna. */
(function () {
  'use strict';
  const K = (window.Kruna = window.Kruna || {});

  /* ------------------------------------------------------------------ *
   * Clinic configuration — edit these to fit the real practice.
   * ------------------------------------------------------------------ */
  K.CLINIC = {
    name: 'Kruna Dental Studio',
    address: 'Krunska 52, 11000 Beograd',
    // Demo contact: every call, message and booking goes to Sajtify, the studio that built this site.
    // For a real clinic, put the clinic's own numbers here and set demo to false.
    phone: '+381 64 1269 305',
    phoneHref: '+381641269305',
    email: 'team@sajtify.rs',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Krunska+52+Beograd',
    whatsapp: 'https://wa.me/381641269305',
    viber: 'viber://chat?number=%2B381641269305',
    eurRate: 117.5, // RSD per EUR (NBS middle rate, late 2026) — used for the "≈ €" hints
    whatsappNumber: '381641269305',
    // demo: true shows the "made by Sajtify" bar and keeps search engines from indexing a clinic that doesn't exist
    demo: true,
    maker: { name: 'Sajtify', url: 'https://sajtify.rs', instagram: 'https://www.instagram.com/sajtify.rs', phone: '+381 64 1269 305', phoneHref: '+381641269305', whatsapp: 'https://wa.me/381641269305', email: 'team@sajtify.rs' },
    // How a booking reaches the clinic:
    //   endpoint: '' → the patient sends it to the clinic's WhatsApp with one tap (works with no server)
    //   endpoint: 'https://…' → bookings are POSTed there as JSON (Formspree, Google Apps Script, your API)
    booking: { endpoint: '' },
    // Paste IDs to switch on tracking for ads (left empty = no third-party scripts)
    analytics: { ga4: '', metaPixel: '' },
    step: 15, // minutes between possible start times
    leadTime: 60, // patients can't book sooner than this many minutes from now
    horizonDays: 60, // how far ahead patients can book
    // weekday (0 = Sunday … 6 = Saturday) → [open hour, close hour]
    hours: { 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 14] },
  };

  K.CATEGORIES = [
    { id: 'general', name: { en: 'Everyday care', sr: 'Redovna nega' } },
    { id: 'restorative', name: { en: 'Repairs', sr: 'Popravke zuba' } },
    { id: 'cosmetic', name: { en: 'Cosmetic', sr: 'Estetika' } },
    { id: 'surgery', name: { en: 'Surgery and implants', sr: 'Hirurgija i implanti' } },
    { id: 'kids', name: { en: 'Braces and children', sr: 'Ortodoncija i deca' } },
  ];

  // price in RSD; from = "starting at"
  K.SERVICES = [
    {
      id: 'checkup', cat: 'general', dur: 30, price: 3000,
      name: { en: 'Check-up and consultation', sr: 'Pregled i konsultacija' },
      desc: { en: 'Full exam, digital X-ray review and a written plan.', sr: 'Detaljan pregled, digitalni snimak i pisani plan terapije.' },
    },
    {
      id: 'hygiene', cat: 'general', dur: 45, price: 5500,
      name: { en: 'Cleaning and polishing', sr: 'Uklanjanje kamenca i poliranje' },
      desc: { en: 'Ultrasonic scaling, air-polish and fluoride.', sr: 'Ultrazvučno skidanje kamenca, peskiranje i fluorizacija.' },
    },
    {
      id: 'emergency', cat: 'general', dur: 30, price: 3500,
      name: { en: 'Emergency visit', sr: 'Hitna intervencija' },
      desc: { en: 'Toothache, swelling or a broken tooth. Same-day where we can.', sr: 'Zubobolja, otok ili slomljen zub. Isti dan kad god možemo.' },
    },
    {
      id: 'filling', cat: 'restorative', dur: 45, price: 6000, from: true,
      name: { en: 'Composite filling', sr: 'Kompozitna plomba' },
      desc: { en: 'Tooth-coloured filling, matched to your shade.', sr: 'Bela plomba u boji vašeg zuba.' },
    },
    {
      id: 'crown', cat: 'restorative', dur: 60, price: 32000, from: true,
      name: { en: 'Zirconia crown', sr: 'Cirkonijum krunica' },
      desc: { en: 'Metal-free, milled from your 3D scan.', sr: 'Bez metala, izrađena iz vašeg 3D skena.' },
    },
    {
      id: 'rootcanal', cat: 'restorative', dur: 90, price: 14000, from: true,
      name: { en: 'Root canal treatment', sr: 'Lečenje kanala korena' },
      desc: { en: 'Under microscope, usually in one or two visits.', sr: 'Pod mikroskopom, najčešće u jednoj ili dve posete.' },
    },
    {
      id: 'whitening', cat: 'cosmetic', dur: 60, price: 28000,
      name: { en: 'Teeth whitening', sr: 'Izbeljivanje zuba' },
      desc: { en: 'In-chair whitening plus a take-home top-up kit.', sr: 'Izbeljivanje u ordinaciji i set za kućnu upotrebu.' },
    },
    {
      id: 'veneers', cat: 'cosmetic', dur: 60, price: 38000, from: true,
      name: { en: 'Porcelain veneer', sr: 'Keramička faseta' },
      desc: { en: 'Per tooth, with a digital preview of your new smile first.', sr: 'Po zubu, uz digitalni prikaz novog osmeha unapred.' },
    },
    {
      id: 'implant', cat: 'surgery', dur: 30, price: 0,
      name: { en: 'Implant consultation', sr: 'Konsultacija za implante' },
      desc: { en: '3D scan review and a fixed quote for the whole treatment.', sr: '3D snimak i fiksna ponuda za celu terapiju.' },
    },
    {
      id: 'implantplace', cat: 'surgery', dur: 90, price: 78000, from: true,
      name: { en: 'Dental implant', sr: 'Zubni implant' },
      desc: { en: 'Straumann or Megagen, placed through a 3D-printed guide.', sr: 'Straumann ili Megagen, ugrađen kroz 3D štampani vodič.' },
    },
    {
      id: 'ortho', cat: 'kids', dur: 30, price: 4000,
      name: { en: 'Braces and aligners consult', sr: 'Ortodontska konsultacija' },
      desc: { en: 'Fixed braces or clear aligners, for teens and adults.', sr: 'Fiksne proteze ili providni aligneri, za tinejdžere i odrasle.' },
    },
    {
      id: 'kids', cat: 'kids', dur: 30, price: 2500,
      name: { en: "Children's check-up", sr: 'Dečiji pregled' },
      desc: { en: 'A gentle first visit, sealants and fluoride for ages 3–14.', sr: 'Nežna prva poseta, zalivanje fisura i fluor za uzrast 3–14.' },
    },
  ];

  // weekday → [start hour, end hour]; missing day = not working
  K.DOCTORS = [
    {
      id: 'jm', name: 'dr Jovana Marković', short: 'Jovana', initials: 'JM', color: '#4E5BD8', shade: '#EFE7D6',
      role: { en: 'General and aesthetic dentistry', sr: 'Opšta i estetska stomatologija' },
      bio: {
        en: 'Fourteen years in practice. Known for slow, explained appointments and invisible fillings.',
        sr: 'Četrnaest godina prakse. Poznata po mirnim, objašnjenim pregledima i nevidljivim plombama.',
      },
      bookWith: { en: 'Book with Jovana', sr: 'Zakaži kod dr Jovane' },
      services: ['checkup', 'hygiene', 'emergency', 'filling', 'crown', 'rootcanal', 'whitening', 'veneers'],
      schedule: { 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: [9, 14] },
    },
    {
      id: 'np', name: 'dr Nikola Petrović', short: 'Nikola', initials: 'NP', color: '#B3405D', shade: '#E7DABB',
      role: { en: 'Oral surgery and implants', sr: 'Oralna hirurgija i implantologija' },
      bio: {
        en: 'Specialist oral surgeon. Plans every implant on a 3D scan before the first incision.',
        sr: 'Specijalista oralne hirurgije. Svaki implant planira na 3D snimku pre zahvata.',
      },
      bookWith: { en: 'Book with Nikola', sr: 'Zakaži kod dr Nikole' },
      services: ['checkup', 'emergency', 'filling', 'crown', 'rootcanal', 'implant', 'implantplace'],
      schedule: { 1: [12, 20], 2: [12, 20], 3: [12, 20], 4: [12, 20], 5: [12, 20] },
    },
    {
      id: 'ak', name: 'dr Ana Kostić', short: 'Ana', initials: 'AK', color: '#23786C', shade: '#DCD7CB',
      role: { en: 'Orthodontics and children', sr: 'Ortodoncija i dečija stomatologija' },
      bio: {
        en: 'Orthodontist and mum of two. Turns a first visit into something kids ask to repeat.',
        sr: 'Ortodont i mama dvoje dece. Od prve posete pravi nešto što deca žele da ponove.',
      },
      bookWith: { en: 'Book with Ana', sr: 'Zakaži kod dr Ane' },
      services: ['checkup', 'hygiene', 'filling', 'ortho', 'kids'],
      schedule: { 1: [9, 17], 2: [9, 17], 3: [12, 20], 4: [9, 17], 5: [12, 20], 6: [9, 14] },
    },
  ];

  K.service = (id) => K.SERVICES.find((s) => s.id === id);
  K.doctor = (id) => K.DOCTORS.find((d) => d.id === id);
  K.doctorsFor = (serviceId) => K.DOCTORS.filter((d) => d.services.includes(serviceId));

  /* ------------------------------------------------------------------ *
   * Date helpers. Dates are stored as local "YYYY-MM-DD" keys and
   * times as minutes after midnight.
   * ------------------------------------------------------------------ */
  const pad = (n) => String(n).padStart(2, '0');
  K.dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  K.parseKey = (k) => {
    const [y, m, d] = k.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  K.addDays = (d, n) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  };
  K.startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  K.startOfWeek = (d) => K.addDays(d, -((d.getDay() + 6) % 7)); // Monday
  K.fmtTime = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
  K.parseTime = (s) => {
    const [h, m] = String(s).split(':').map(Number);
    return h * 60 + (m || 0);
  };
  K.todayKey = () => K.dateKey(new Date());
  K.nowMinutes = () => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  };
  K.daysBetween = (a, b) => Math.round((K.startOfDay(b) - K.startOfDay(a)) / 86400000);

  K.clinicHours = (key) => {
    const h = K.CLINIC.hours[K.parseKey(key).getDay()];
    return h ? [h[0] * 60, h[1] * 60] : null;
  };
  K.workHours = (doctorId, key) => {
    const doc = K.doctor(doctorId);
    const h = doc && doc.schedule[K.parseKey(key).getDay()];
    return h ? [h[0] * 60, h[1] * 60] : null;
  };

  /* ------------------------------------------------------------------ *
   * Persistence — localStorage with an in-memory fallback (private
   * browsing, sandboxed previews). Swap this block for API calls when
   * the clinic gets a real backend.
   * ------------------------------------------------------------------ */
  const KEY = 'kruna.appointments.v1';
  const MINE_KEY = 'kruna.mine.v1';
  const memory = {};
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      if (key in memory) return memory[key];
    }
    return key in memory ? memory[key] : fallback;
  }
  function write(key, value) {
    memory[key] = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable — memory copy is used */
    }
  }

  // Small deterministic PRNG so demo data looks the same on every reload.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

  const DEMO_PATIENTS = [
    'Milica P.', 'Stefan J.', 'Jelena M.', 'Marko S.', 'Ivana R.', 'Luka D.', 'Tamara N.', 'Nemanja K.',
    'Sara V.', 'Vuk L.', 'Teodora B.', 'Đorđe T.', 'Katarina Ž.', 'Aleksa M.', 'Mina Č.', 'Petar Š.',
    'Dunja G.', 'Filip O.', 'Nevena A.', 'Miloš I.',
  ];

  function seedDemo() {
    const out = [];
    const today = K.startOfDay(new Date());
    const from = K.addDays(K.startOfWeek(today), -7);
    for (let i = 0; i < 56; i++) {
      const day = K.addDays(from, i);
      const key = K.dateKey(day);
      const dist = K.daysBetween(today, day);
      const p = dist < 0 ? 0.72 : dist < 7 ? 0.6 : dist < 14 ? 0.42 : dist < 28 ? 0.25 : 0.12;
      K.DOCTORS.forEach((doc, di) => {
        const wh = K.workHours(doc.id, key);
        if (!wh) return;
        const r = rng(hash(key) + di * 7919);
        let t = wh[0];
        while (t < wh[1]) {
          if (r() < p) {
            const svc = K.service(doc.services[Math.floor(r() * doc.services.length)]);
            if (t + svc.dur <= wh[1]) {
              out.push({
                id: `demo-${key}-${doc.id}-${t}`,
                date: key,
                start: t,
                dur: svc.dur,
                service: svc.id,
                doctor: doc.id,
                patient: DEMO_PATIENTS[Math.floor(r() * DEMO_PATIENTS.length)],
                phone: `+381 6${Math.floor(r() * 10)} ${100 + Math.floor(r() * 900)} ${1000 + Math.floor(r() * 9000)}`,
                note: '',
                demo: true,
              });
              t += svc.dur;
              continue;
            }
          }
          t += r() < 0.5 ? 15 : 30;
        }
      });
    }
    return out;
  }

  let cache = null;
  const listeners = new Set();
  function load() {
    if (!cache) {
      cache = read(KEY, null);
      if (!Array.isArray(cache)) {
        cache = seedDemo();
        write(KEY, cache);
      }
    }
    return cache;
  }
  function commit() {
    write(KEY, cache);
    listeners.forEach((fn) => fn());
  }
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === MINE_KEY) {
      cache = null;
      listeners.forEach((fn) => fn());
    }
  });

  const overlaps = (a, start, dur) => a.start < start + dur && start < a.start + a.dur;

  K.store = {
    on: (fn) => listeners.add(fn),
    all: () => load().slice(),
    forDate: (key) => load().filter((a) => a.date === key).sort((a, b) => a.start - b.start),
    get: (id) => load().find((a) => a.id === id),

    /** Returns an error key, or null when the appointment fits. */
    validate(appt, ignoreId) {
      const wh = K.workHours(appt.doctor, appt.date);
      if (!wh || appt.start < wh[0] || appt.start + appt.dur > wh[1]) return 'errHours';
      const clash = load().some(
        (a) => a.id !== ignoreId && a.doctor === appt.doctor && a.date === appt.date && overlaps(a, appt.start, appt.dur)
      );
      return clash ? 'errClash' : null;
    },
    add(appt) {
      load();
      const err = this.validate(appt);
      if (err) return { error: err };
      const rec = { ...appt, id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: new Date().toISOString() };
      cache.push(rec);
      commit();
      return { appt: rec };
    },
    update(id, patch) {
      load();
      const i = cache.findIndex((a) => a.id === id);
      if (i < 0) return { error: 'errMissing' };
      const next = { ...cache[i], ...patch };
      const err = this.validate(next, id);
      if (err) return { error: err };
      cache[i] = next;
      commit();
      return { appt: next };
    },
    remove(id) {
      load();
      cache = cache.filter((a) => a.id !== id);
      write(MINE_KEY, K.store.mineIds().filter((x) => x !== id));
      commit();
    },
    reset() {
      cache = seedDemo();
      write(MINE_KEY, []);
      commit();
    },

    // Bookings made by the patient in this browser
    mineIds: () => read(MINE_KEY, []),
    addMine(id) {
      write(MINE_KEY, [...K.store.mineIds(), id]);
    },
    mine() {
      const ids = new Set(K.store.mineIds());
      const today = K.todayKey();
      return load()
        .filter((a) => ids.has(a.id) && a.date >= today)
        .sort((a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1));
    },
  };

  /* ------------------------------------------------------------------ *
   * Availability
   * ------------------------------------------------------------------ */
  K.isFree = (doctorId, key, start, dur, ignoreId) => {
    const wh = K.workHours(doctorId, key);
    if (!wh || start < wh[0] || start + dur > wh[1]) return false;
    return !load().some((a) => a.id !== ignoreId && a.doctor === doctorId && a.date === key && overlaps(a, start, dur));
  };

  K.bookable = (key) => {
    const d = K.daysBetween(new Date(), K.parseKey(key));
    return d >= 0 && d <= K.CLINIC.horizonDays && !!K.clinicHours(key);
  };

  /** Free start times on a day: [{ start, doctors: [ids] }] */
  K.freeStarts = (key, serviceId, doctorPref) => {
    if (!K.bookable(key)) return [];
    const svc = K.service(serviceId);
    const docs = doctorPref && doctorPref !== 'any' ? [K.doctor(doctorPref)] : K.doctorsFor(serviceId);
    const ch = K.clinicHours(key);
    const min = key === K.todayKey() ? K.nowMinutes() + K.CLINIC.leadTime : 0;
    const out = [];
    for (let t = ch[0]; t + svc.dur <= ch[1]; t += K.CLINIC.step) {
      if (t < min) continue;
      const free = docs.filter((d) => d.services.includes(serviceId) && K.isFree(d.id, key, t, svc.dur));
      if (free.length) out.push({ start: t, doctors: free.map((d) => d.id) });
    }
    return out;
  };

  /** Share of working time already booked (0–1) for the relevant dentists. */
  K.dayLoad = (key, doctorPref, serviceId) => {
    const docs = doctorPref && doctorPref !== 'any' ? [K.doctor(doctorPref)] : K.doctorsFor(serviceId);
    let work = 0;
    let booked = 0;
    docs.forEach((d) => {
      const wh = K.workHours(d.id, key);
      if (!wh) return;
      work += wh[1] - wh[0];
      load().forEach((a) => {
        if (a.doctor === d.id && a.date === key) booked += a.dur;
      });
    });
    return work ? Math.min(1, booked / work) : 0;
  };

  /** Booked minutes for one dentist on one day — used to spread "any dentist" bookings. */
  K.bookedMinutes = (doctorId, key) =>
    load().reduce((s, a) => (a.doctor === doctorId && a.date === key ? s + a.dur : s), 0);

  /** A handful of upcoming free times, spaced out so they're useful choices. */
  K.nextFree = (count, serviceId) => {
    const out = [];
    const today = new Date();
    for (let i = 0; i <= 21 && out.length < count; i++) {
      const key = K.dateKey(K.addDays(today, i));
      let lastStart = -Infinity;
      let perDay = 0;
      for (const s of K.freeStarts(key, serviceId, 'any')) {
        if (s.start - lastStart < 120) continue;
        out.push({ date: key, start: s.start, doctor: s.doctors[0] });
        lastStart = s.start;
        if (++perDay === 2 || out.length === count) break;
      }
    }
    return out;
  };

  /* ------------------------------------------------------------------ *
   * Calendar export (.ics) + downloads
   * ------------------------------------------------------------------ */
  const icsDate = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  K.toICS = (appts, describe) => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kruna Dental Studio//Booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    const stamp = icsDate(new Date());
    appts.forEach((a) => {
      const start = K.parseKey(a.date);
      start.setMinutes(a.start);
      const end = new Date(start.getTime() + a.dur * 60000);
      const { summary, description } = describe(a);
      lines.push(
        'BEGIN:VEVENT',
        `UID:${a.id}@krunadental.rs`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${icsDate(start)}`,
        `DTEND:${icsDate(end)}`,
        `SUMMARY:${icsText(summary)}`,
        `DESCRIPTION:${icsText(description)}`,
        `LOCATION:${icsText(K.CLINIC.address)}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  };
  K.download = (filename, text, type) => {
    const url = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
})();
