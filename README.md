# Kruna Dental Studio

A website for a dental practice in Vračar, Belgrade. It has online booking on a live calendar and a staff schedule where the team can add, move and remove appointments.

Static HTML, CSS and JavaScript only: no build step and no dependencies. It runs anywhere that can serve files, including GitHub Pages, Netlify or any web host.

## Built to win patients

- **Bookings reach the clinic.** After booking, the patient taps "Pošalji klinici na WhatsApp" and the clinic gets every detail in one message. If you set `K.CLINIC.booking.endpoint` (Formspree, Google Apps Script or your own API), bookings are POSTed there automatically instead.
- **Ready for Google.** The Serbian page is at `/` and the English page at `/en/`. Both are static HTML with their own title, description, canonical URL and hreflang links. Each page carries structured data for the clinic (`Dentist`, with prices and opening hours) and its FAQ, plus a share image, `sitemap.xml` and `robots.txt`.
- **Built for phones.** A sticky "Zakaži + WhatsApp" bar shows while scrolling and hides near the booking and contact sections.
- **Cost estimator.** Patients pick treatments and quantities, see a total in RSD and €, and send the estimate on WhatsApp.
- **Ad tracking hooks.** Paste a GA4 or Meta Pixel ID into `K.CLINIC.analytics` and the site reports `booking_completed` (Meta "Schedule" / GA4 "generate_lead"), WhatsApp, phone and directions clicks.

## Design: 10 ideas from award-winning sites

1. A floating glass capsule header with a scroll-progress line.
2. A kinetic headline whose words rise out of masks.
3. An infinite ticker under the hero.
4. A manifesto whose words light up as you scroll.
5. A bento grid for the technology section.
6. A photo that follows the cursor across the price list.
7. A pinned scroll story for "Your first visit".
8. An interactive cost estimator.
9. Magnetic buttons and a custom cursor that says "Prevuci" (drag) over the gallery.
10. Giant closing typography that rises letter by letter.

All decorative motion is off for visitors who prefer reduced motion.

## What's inside

**Website (`index.html`)**
- **3D hero (three.js).** The hero tells a short story in about 6 seconds:
  - A dental arch model is "scanned in" like an intraoral 3D scan: a point cloud becomes solid enamel as a scanner beam sweeps across.
  - The missing molar gets an implant: the socket glows, a titanium screw spins in, then the abutment and crown drop into place.
  - Step chips (3D scan, Implant, Crown) follow along, and a Replay button runs it again.
  - Afterwards the model drifts, follows the pointer and turns as you scroll.
  - Rendering pauses when the hero is off screen.
  - It respects reduced-motion settings.
  - Without WebGL it falls back to a drawn SVG arch.
- Next to the model, the next free check-up times. Tap a time and it's preselected in the booking form.
- Treatments and prices, grouped by category with a photo per category, each with a one-tap "Book" button. Prices are in RSD with a "≈ €" hint for patients from abroad.
- **Inside the studio.** A swipeable gallery that runs to the screen edge (drag, arrows or keyboard): treatment room, lounge, kids' room, sterilisation.
- **Scroll motion** (`assets/js/motion.js`):
  - Sections rise in as you scroll, and photos wipe up and settle from a slight zoom.
  - The large photos have a gentle parallax.
  - All of it is skipped for visitors who prefer reduced motion.
- **Technology.** 3D intraoral scanner, microscope root canals, shade matching and clear aligners.
- **Coming from abroad?** A 4-step plan for international and diaspora patients (photos → fixed quote in euros → airport pickup → treatment), with WhatsApp and Viber buttons. Leading Belgrade clinics advertise the same services.
- **Booking calendar**
  - Pick a treatment and a dentist (or "any dentist").
  - The month view shows how full each day is.
  - A "day at a glance" strip shows every dentist's booked and free time.
  - Free start times are grouped into morning, afternoon and evening.
  - Short contact form, then a confirmation with an "Add to calendar" (.ics) download.
  - Patients can book several visits. "Your bookings" lists them, with a cancel option.
- First-visit steps, dentist profiles (styled like dental shade-guide tabs), opening hours with today highlighted, contact details and directions.
- **Serbian (Latin) and English.** The language is picked automatically from the browser and can be switched in the header.

**Staff schedule (`schedule.html`, linked in the footer)**
- **Day, week and month views.** In week view each day is split into one lane per dentist, and each dentist's off-hours are hatched.
- **Adding appointments.** Click any empty spot to add one at that time, or use "New appointment".
- **Editing and deleting.** Click an appointment to change it or delete it (with a confirmation step).
- **Conflict checks.** An appointment is rejected if it overlaps another of that dentist's bookings or falls outside their working hours.
- **Dentist filters.** Show or hide each dentist's appointments.
- **Sidebar.** Lists today's appointments, shows how full the current view is, exports the view as an .ics file, and has a "reset demo data" button.

Bookings made on the website appear in the staff schedule right away, including across open tabs.

## Editing the homepage

The public pages are generated. Edit `src/index.template.html` (markup) and `assets/js/i18n.js` (all text, in both languages), then run:

```bash
npm run build:pages   # writes index.html, en/index.html, sitemap.xml, robots.txt
```

Set your real address in `package.json` (`homepage`) before building, so canonical and share links point to the right place.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk works too, except the 3D model: browsers block JavaScript modules on `file://`, so you'll see the flat SVG arch instead. Serve the folder to see the 3D.

## The 3D hero

The model is generated in code: teeth are shaped from real tooth proportions, and the gum base is extruded along the arch. There are no 3D files to load. The source is [`src/hero3d.js`](src/hero3d.js) and the page loads the bundled `assets/js/hero3d.min.js` (three.js included, ~150 KB gzipped). After editing the source:

```bash
npm install
npm run build:3d
```

## Deploy on GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / root. The site will be at `https://<user>.github.io/dental-clinic/`.

## Make it yours

All clinic data lives at the top of [`assets/js/store.js`](assets/js/store.js):

| What | Where |
| --- | --- |
| Name, address, phone, email, map link | `K.CLINIC` |
| Opening hours, slot step, booking lead time and horizon | `K.CLINIC.hours`, `step`, `leadTime`, `horizonDays` |
| Treatments, durations, prices (RSD) | `K.SERVICES` |
| Dentists, colours, bios, weekly working hours, treatments they do | `K.DOCTORS` |
| WhatsApp / Viber links, euro exchange rate for "≈ €" hints | `K.CLINIC.whatsapp`, `viber`, `eurRate` |

All interface text, in both languages, is in [`assets/js/i18n.js`](assets/js/i18n.js). Colours and type are CSS variables at the top of [`assets/css/styles.css`](assets/css/styles.css).

The clinic name, address, phone numbers, dentists, implant brands and demo patients are placeholders. Replace them before going live.

**Photos.** The images in `assets/img/photos/` are AI-generated illustrations, and the footer says so. Replace them with real photos of the clinic before launch, so patients see the actual space, and then remove the footer note (`photoNote` in `i18n.js`). Keep the same file names, with an 800 px and a 1600 px WebP of each. Real patient reviews (for example from Google) can be added as a new section.

## Before using it with real patients

Right now appointments are stored in the visitor's browser (`localStorage`), so this is a working demo. Every visitor sees their own copy of the schedule. For production you need:

1. **A backend and database.** Replace the `K.store` methods in `store.js` with API calls. The rest of the code only talks to that object.
2. **A login for `schedule.html`.** It's marked `noindex` but is otherwise public.
3. **SMS or email confirmations and reminders.** The copy already promises them.
4. **A privacy notice.** Health data falls under Serbia's personal data protection law (ZZPL) and the GDPR.

Hosted booking tools such as Doctolib, NexHealth, SimplyBook.me or Setmore could also be embedded instead of a custom backend.

## Files

```
index.html            public website
schedule.html         staff schedule
assets/css/styles.css all styles
assets/js/store.js    clinic config, appointment store, availability, .ics export
assets/js/i18n.js     translations, formatting helpers
assets/js/booking.js  patient booking widget
assets/js/main.js     homepage sections and hero arch
assets/js/schedule.js staff calendar
assets/js/hero3d.min.js  bundled 3D hero (built from src/hero3d.js)
assets/js/motion.js   scroll reveals, parallax, studio gallery
assets/img/photos/    clinic photos, 800 px + 1600 px WebP
src/hero3d.js         3D hero source (three.js)
package.json          build script for the 3D hero only
assets/fonts/         Young Serif + Onest (SIL Open Font License), self-hosted
```
