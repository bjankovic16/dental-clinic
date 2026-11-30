# Kruna Dental Studio

A website for a dental practice in Vračar, Belgrade. It has online booking on a live calendar and a staff schedule where the team can add, move and remove appointments.

Static HTML, CSS and JavaScript only: no build step and no dependencies. It runs anywhere that can serve files, including GitHub Pages, Netlify or any web host.

## What's inside

**Website (`index.html`)**
- A hero that shows the next free check-up times, framed by a drawn dental arch. Tap a time and it's preselected in the booking form.
- Treatments and prices, grouped by category, each with a one-tap "Book" button.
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

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk works too.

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

All interface text, in both languages, is in [`assets/js/i18n.js`](assets/js/i18n.js). Colours and type are CSS variables at the top of [`assets/css/styles.css`](assets/css/styles.css).

The clinic name, address, phone, dentists and demo patients are placeholders. Replace them before going live. Real patient reviews (for example from Google) can be added as a new section.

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
assets/fonts/         Young Serif + Onest (SIL Open Font License), self-hosted
```
