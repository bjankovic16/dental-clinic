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

      /* redesign + conversion */
      metaTitle: 'English-speaking dentist in Belgrade | Kruna Dental Studio',
      metaDesc: 'English-speaking dental studio in Vračar, Belgrade: check-ups, fillings, implants and whitening. Prices up front, live free times, book online in a minute.',
      demoTag: 'Demo',
      demoText: 'This is a demo website by Sajtify. Want one like it for your practice?',
      demoShort: 'Want a site like this?',
      demoClose: 'Hide this bar',
      demoWaText: "Hi! I saw your demo website for dentists and I'd like one like it for my practice.",
      footMadeBy: 'Website by',
      footMakerLead: 'This is a demo website: the clinic, its dentists and the photos are fictional. Every call, message and booking here goes to Sajtify. Want a site like this for your practice? Get in touch.',
      stepBk1: 'Treatment and dentist',
      stepBk2: 'Pick a day',
      stepBk3: 'Time and your details',
      priceAll: 'All',
      priceFilter: 'Treatment categories',
      tk1: '3D intraoral scanner',
      tk2: 'Root canals under a microscope',
      tk3: 'Straumann and Megagen implants',
      tk4: 'Clear aligners',
      tk5: 'Children from age 3',
      tk6: 'Open on Saturdays',
      manifesto: 'Most people put off the dentist because of one bad memory. We built a studio around the opposite: quiet rooms, time to talk, and a plan you understand before anything starts.',
      benStatT: 'for a complete 3D scan of your teeth',
      benWa: 'Questions? Ask on WhatsApp',
      benWaT: 'A dentist answers, not a call centre.',
      estTitle: 'Estimate your treatment',
      estLead: 'Pick what you need and see a price straight away. Your dentist confirms the final plan after the 3D scan.',
      estTotal: 'Estimated total',
      estNote: 'Prices start at the amounts in our price list. No hidden fees.',
      estSend: 'Send this estimate on WhatsApp',
      estBook: 'Book a consultation',
      estEmpty: 'Add a treatment to see an estimate.',
      estLess: 'Fewer',
      estMore: 'More',
      estMsg: 'Hello! I would like a quote for:',
      bigCta: 'Book your visit.',
      bigCtaNext: 'Next free time: {t}',
      dragLbl: 'Drag',
      faqTitle: 'Questions patients ask',
      faqLead: 'Short answers to what we hear most. Anything else, ask us on WhatsApp.',
      faq1q: 'Does it hurt?',
      faq1a: 'Almost everything is done under local anaesthetic, with a numbing gel first so you barely feel the injection. Tell us if you are nervous and we will go slower and explain every step.',
      faq2q: 'How much does an implant cost in total?',
      faq2a: 'An implant with its crown starts at 78,000 RSD. After a free consultation and a 3D scan you get one fixed price for the whole treatment, in writing.',
      faq3q: 'Can I pay in instalments?',
      faq3a: 'Yes. We take cash and all major cards, and longer treatments can be split into instalments with participating bank cards.',
      faq4q: 'Do you treat children?',
      faq4a: 'Yes, from the age of 3. dr Ana Kostić has a separate kids’ room and keeps first visits short and playful.',
      faq5q: 'How soon can I get an appointment?',
      faq5a: 'Usually the same or the next working day. Free times are live in the calendar above. If you are in pain, call us and we will fit you in today.',
      faq6q: 'Do you work on Saturdays?',
      faq6a: 'Yes, from 9:00 to 14:00, with dr Jovana Marković and dr Ana Kostić.',
      doneTitleWa: 'Your time is held',
      doneTextWa: 'Send the details to our WhatsApp with one tap and we will confirm during opening hours.',
      sendWa: 'Send to the clinic on WhatsApp',
      waIntro: 'Hello! I booked a visit on your website:',
      waName: 'Name',
      waPhone: 'Phone',
      waNote: 'Note',
      sendFail: 'We could not reach the clinic automatically. Please send the booking on WhatsApp.',
      /* studio, technology, abroad */
      stScan: '3D scan',
      stImplant: 'Implant',
      stCrown: 'Crown',
      replay: 'Replay',
      galPrev: 'Previous photo',
      galNext: 'Next photo',
      capSteril: 'Sterilisation. Every instrument is sealed and dated.',
      capKids: 'The kids’ room, with books for the waiting part.',
      capMicro: 'Room two, with the microscope for root canals.',
      navStudio: 'Studio',
      studioTitle: 'Inside the studio',
      studioLead: 'We took over a 1930s flat on Krunska and kept what makes Vračar apartments special: high ceilings, tall windows and oak parquet. Two treatment rooms, one quiet lounge and never a crowded waiting room.',
      capRoom: 'Treatment room one, facing the plane trees on Krunska.',
      capLounge: 'The lounge. Bookings are spaced so you rarely share it.',
      techTitle: 'Equipment that takes out the guesswork',
      techLead: 'Most of what makes treatment comfortable happens before anything is drilled: a precise scan, a clear view and the right shade.',
      tech1: '3D scan instead of impression trays',
      tech1t: 'A two-minute intraoral scan replaces the putty that makes people gag. You see your teeth on screen, and crowns are designed straight from the scan.',
      tech2: 'Root canals under a microscope',
      tech2t: 'Up to 25× magnification finds canals the naked eye misses. That is why most root canals here take one or two visits.',
      tech3: 'Colour matched to your own teeth',
      tech3t: 'Fillings, veneers and crowns are matched against a porcelain shade guide in daylight, then checked again before they are fixed.',
      tech4: 'Clear aligners, planned in 3D',
      tech4t: 'See the end result before you start. Aligners are made from your scan, with a check-in every six to eight weeks.',
      abroadTitle: 'Coming from abroad?',
      abroadLead: 'We plan treatment around your flights, so longer work like implants or veneers fits into one or two trips. Prices are shown in euros too.',
      ab1: 'Send photos or an X-ray',
      ab1t: 'On WhatsApp, Viber or email. A dentist replies within two working days.',
      ab2: 'Get a fixed quote in euros',
      ab2t: 'One price for the whole plan, with the number of visits and days you will need.',
      ab3: 'We organise the visit',
      ab3t: 'Airport pickup on the first day and help finding a flat within walking distance.',
      ab4: 'Treatment and a final check',
      ab4t: 'Everything is checked before you fly home, and we stay in touch afterwards.',
      waBtn: 'Message on WhatsApp',
      viberBtn: 'Viber',
      photoNote: 'Photos on this page are AI-generated illustrations.',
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

      metaTitle: 'Stomatolog na Vračaru, Beograd | Kruna stomatološki studio',
      metaDesc: 'Stomatološka ordinacija na Vračaru: pregledi, plombe, implanti i izbeljivanje. Cene unapred, slobodni termini uživo i online zakazivanje za jedan minut.',
      demoTag: 'Demo',
      demoText: 'Ovaj sajt je primer rada studija Sajtify. Želite ovakav za svoju ordinaciju?',
      demoShort: 'Ovakav sajt za vašu ordinaciju?',
      demoClose: 'Sakrij traku',
      demoWaText: 'Zdravo! Video sam vaš demo sajt za stomatologe i zanima me ovakav sajt za moju ordinaciju.',
      footMadeBy: 'Sajt izradio',
      footMakerLead: 'Ovo je demo sajt: ordinacija, lekari i fotografije su izmišljeni. Svaki poziv, poruka i zakazan termin sa ovog sajta stiže studiju Sajtify. Želite ovakav sajt za svoju ordinaciju? Javite nam se.',
      stepBk1: 'Usluga i stomatolog',
      stepBk2: 'Izaberite dan',
      stepBk3: 'Vreme i vaši podaci',
      priceAll: 'Sve',
      priceFilter: 'Kategorije usluga',
      tk1: '3D intraoralni skener',
      tk2: 'Lečenje kanala pod mikroskopom',
      tk3: 'Straumann i Megagen implanti',
      tk4: 'Providni aligneri',
      tk5: 'Deca od 3 godine',
      tk6: 'Radimo subotom',
      manifesto: 'Većina ljudi odlaže zubara zbog jednog lošeg iskustva. Mi smo studio napravili oko suprotnog: tihe sobe, vreme za razgovor i plan koji razumete pre nego što bilo šta počne.',
      benStatT: 'za kompletan 3D sken vaših zuba',
      benWa: 'Pitanja? Pišite na WhatsApp',
      benWaT: 'Odgovara stomatolog, ne call centar.',
      estTitle: 'Procenite troškove',
      estLead: 'Izaberite šta vam treba i odmah vidite cenu. Konačan plan stomatolog potvrđuje posle 3D skena.',
      estTotal: 'Okvirno ukupno',
      estNote: 'Cene kreću od iznosa iz cenovnika. Bez skrivenih troškova.',
      estSend: 'Pošalji procenu na WhatsApp',
      estBook: 'Zakaži konsultaciju',
      estEmpty: 'Dodajte uslugu da vidite procenu.',
      estLess: 'Manje',
      estMore: 'Više',
      estMsg: 'Zdravo! Želim ponudu za:',
      bigCta: 'Zakažite posetu.',
      bigCtaNext: 'Prvi slobodan termin: {t}',
      dragLbl: 'Prevuci',
      faqTitle: 'Pitanja koja nam postavljate',
      faqLead: 'Kratki odgovori na ono što najčešće čujemo. Za sve ostalo pišite nam na WhatsApp.',
      faq1q: 'Da li boli?',
      faq1a: 'Skoro sve radimo uz lokalnu anesteziju, a pre nje stavljamo gel, pa ubod jedva osetite. Recite nam ako ste nervozni i radićemo sporije i objasniti svaki korak.',
      faq2q: 'Koliko ukupno košta implant?',
      faq2a: 'Implant sa krunicom kreće od 78.000 RSD. Posle besplatne konsultacije i 3D skena dobijate jednu fiksnu cenu za celu terapiju, napismeno.',
      faq3q: 'Može li na rate?',
      faq3a: 'Može. Primamo gotovinu i sve veće kartice, a duže terapije možete podeliti na rate karticama banaka sa kojima sarađujemo.',
      faq4q: 'Da li radite sa decom?',
      faq4a: 'Da, od treće godine. dr Ana Kostić ima posebnu dečiju sobu i prve posete drži kratkim i zabavnim.',
      faq5q: 'Koliko brzo mogu da dobijem termin?',
      faq5a: 'Obično isti ili sledeći radni dan. Slobodni termini su u kalendaru iznad. Ako vas boli, pozovite nas i primićemo vas danas.',
      faq6q: 'Radite li subotom?',
      faq6a: 'Da, od 9:00 do 14:00, sa dr Jovanom Marković i dr Anom Kostić.',
      doneTitleWa: 'Termin je rezervisan',
      doneTextWa: 'Pošaljite detalje na naš WhatsApp jednim dodirom i potvrdićemo u toku radnog vremena.',
      sendWa: 'Pošalji klinici na WhatsApp',
      waIntro: 'Zdravo! Zakazao/la sam termin preko sajta:',
      waName: 'Ime',
      waPhone: 'Telefon',
      waNote: 'Napomena',
      sendFail: 'Nismo uspeli automatski da pošaljemo termin klinici. Pošaljite ga na WhatsApp.',
      stScan: '3D sken',
      stImplant: 'Implant',
      stCrown: 'Krunica',
      replay: 'Ponovo',
      galPrev: 'Prethodna fotografija',
      galNext: 'Sledeća fotografija',
      capSteril: 'Sterilizacija. Svaki instrument je zapakovan i datiran.',
      capKids: 'Dečija soba, sa knjigama za čekanje.',
      capMicro: 'Druga ordinacija, sa mikroskopom za lečenje kanala.',
      navStudio: 'Studio',
      studioTitle: 'U studiju',
      studioLead: 'Preuzeli smo stan iz tridesetih u Krunskoj i zadržali ono što vračarske stanove čini posebnim: visoke plafone, visoke prozore i hrastov parket. Dve ordinacije, miran salon i nikad prepuna čekaonica.',
      capRoom: 'Prva ordinacija, prema platanima u Krunskoj.',
      capLounge: 'Salon. Termine raspoređujemo tako da ga retko delite.',
      techTitle: 'Oprema koja ne ostavlja mesta nagađanju',
      techLead: 'Najveći deo udobne terapije dešava se pre bušenja: precizan sken, jasan pogled i prava boja.',
      tech1: '3D skener umesto otisne kašike',
      tech1t: 'Intraoralni sken od dva minuta umesto neprijatne otisne mase. Zube vidite na ekranu, a krunice se projektuju direktno iz skena.',
      tech2: 'Lečenje kanala pod mikroskopom',
      tech2t: 'Uvećanje do 25 puta otkriva kanale koje golo oko ne vidi. Zato se većina lečenja kod nas završi u jednoj ili dve posete.',
      tech3: 'Boja usklađena sa vašim zubima',
      tech3t: 'Plombe, fasete i krunice usklađujemo po skali boja na dnevnom svetlu i proveravamo još jednom pre cementiranja.',
      tech4: 'Providni aligneri, planirani u 3D',
      tech4t: 'Vidite konačan rezultat pre početka. Aligneri se prave iz vašeg skena, sa kontrolom na šest do osam nedelja.',
      abroadTitle: 'Živite u inostranstvu?',
      abroadLead: 'Terapiju planiramo prema vašem letu, pa i implanti ili fasete stanu u jedan ili dva dolaska. Cene su prikazane i u evrima.',
      ab1: 'Pošaljite slike ili snimak',
      ab1t: 'Preko WhatsApp-a, Vibera ili mejla. Stomatolog odgovara u roku od dva radna dana.',
      ab2: 'Dobijte fiksnu ponudu u evrima',
      ab2t: 'Jedna cena za ceo plan, sa brojem poseta i dana koji su vam potrebni.',
      ab3: 'Organizujemo dolazak',
      ab3t: 'Prevoz sa aerodroma prvog dana i pomoć oko smeštaja na pešačkoj udaljenosti.',
      ab4: 'Terapija i završna kontrola',
      ab4t: 'Sve proveravamo pre vašeg povratka i ostajemo u kontaktu i posle.',
      waBtn: 'Pišite na WhatsApp',
      viberBtn: 'Viber',
      photoNote: 'Fotografije na ovoj stranici su ilustracije generisane veštačkom inteligencijom.',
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
    const forced = document.documentElement.dataset.lang;
    if (forced === 'sr' || forced === 'en') return forced; // public pages: language comes from the URL
    try {
      const saved = localStorage.getItem('kruna.lang');
      if (saved === 'sr' || saved === 'en') return saved;
    } catch (e) {
      /* ignore */
    }
    const nav = (navigator.language || 'en').toLowerCase();
    return /^(sr|hr|bs|sh|cnr)/.test(nav) ? 'sr' : 'en';
  }

  K.DICT = DICT;
  K.lang = initialLang();
  K.base = document.documentElement.dataset.base || '';

  /** Analytics hook: works with Google Tag Manager / GA4 (gtag) and Meta Pixel when present. */
  K.track = (event, params) => {
    const p = params || {};
    try {
      if (window.dataLayer) window.dataLayer.push({ event, ...p });
      if (window.gtag) window.gtag('event', event === 'booking_completed' ? 'generate_lead' : event, p);
      if (window.fbq) {
        if (event === 'booking_completed') window.fbq('track', 'Schedule', p);
        else if (event === 'contact') window.fbq('track', 'Contact', p);
        else window.fbq('trackCustom', event, p);
      }
    } catch (e) {
      /* never break the page for analytics */
    }
  };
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
  /** Euro hint for a price, e.g. "≈ €26" */
  K.fmtEur = (svc) =>
    svc.price
      ? '≈ ' + new Intl.NumberFormat(K.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(svc.price / K.CLINIC.eurRate)
      : '';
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
    document.querySelectorAll('button[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === K.lang));
    });
    document.querySelectorAll('[data-lang-link]').forEach((a) => {
      if (a.dataset.langLink === K.lang) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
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
    const btn = e.target.closest('button[data-lang]'); // <html data-lang> marks the page language, not a switch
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
