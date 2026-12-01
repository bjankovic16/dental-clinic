// Builds the public pages from src/index.template.html:
//   index.html     Serbian (default, what Google indexes for local searches)
//   en/index.html  English
// Translations come from assets/js/i18n.js, clinic data from assets/js/store.js.
// Also writes robots.txt, llms.txt and (for a live clinic) sitemap.xml. Run: npm run build:pages
// K.CLINIC.demo = true marks the pages noindex: a clinic that doesn't exist shouldn't show up in patients' searches.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const SITE = (process.env.SITE_URL || pkg.homepage || 'https://example.com/').replace(/\/?$/, '/');

// --- load clinic data + dictionary in a tiny fake browser ---------------
const ctx = {
  window: { addEventListener() {} },
  document: { documentElement: { dataset: {} }, addEventListener() {}, querySelectorAll: () => [] },
  navigator: { language: 'sr' },
  localStorage: { getItem: () => null, setItem() {} },
  Intl,
  console,
};
ctx.window.window = ctx.window;
vm.createContext(ctx);
for (const f of ['assets/js/store.js', 'assets/js/i18n.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/window\.Kruna/g, 'window.Kruna'), ctx);
}
const K = ctx.window.Kruna;
const DICT = K.DICT;
const C = K.CLINIC;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (lang, key) => {
  const v = DICT[lang][key] ?? DICT.en[key];
  if (v === undefined) throw new Error(`missing translation: ${key}`);
  return v;
};

const template = fs.readFileSync(path.join(ROOT, 'src/index.template.html'), 'utf8');

function seo(lang, url) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hours = [];
  [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
    const h = C.hours[d];
    if (!h) return;
    const p = (n) => `${String(n).padStart(2, '0')}:00`;
    const last = hours[hours.length - 1];
    if (last && last.opens === p(h[0]) && last.closes === p(h[1])) last.dayOfWeek.push(days[(d + 6) % 7]);
    else hours.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: [days[(d + 6) % 7]], opens: p(h[0]), closes: p(h[1]) });
  });
  const prices = K.SERVICES.filter((s) => s.price).map((s) => s.price);
  const fmt = (n) => n.toLocaleString(lang === 'sr' ? 'sr-RS' : 'en-GB');
  const dentist = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': `${SITE}#clinic`,
    name: C.name,
    url,
    logo: `${SITE}assets/img/apple-touch-icon.png`,
    image: `${SITE}assets/img/og-image.jpg`,
    description: t(lang, 'metaDesc'),
    telephone: C.phone,
    email: C.email,
    priceRange: `${fmt(Math.min(...prices))}–${fmt(Math.max(...prices))} RSD`,
    currenciesAccepted: 'RSD, EUR',
    address: { '@type': 'PostalAddress', streetAddress: 'Krunska 52', postalCode: '11000', addressLocality: 'Beograd', addressRegion: 'Vračar', addressCountry: 'RS' },
    hasMap: C.mapsUrl,
    availableLanguage: ['sr', 'en'],
    openingHoursSpecification: hours,
    employee: K.DOCTORS.map((d) => ({ '@type': 'Person', name: d.name.replace(/^dr /, ''), honorificPrefix: 'dr', jobTitle: d.role[lang] })),
    makesOffer: K.SERVICES.filter((s) => s.price).map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'MedicalProcedure', name: s.name[lang] },
      price: s.price,
      priceCurrency: 'RSD',
    })),
  };
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5, 6].map((i) => ({
      '@type': 'Question',
      name: t(lang, `faq${i}q`),
      acceptedAnswer: { '@type': 'Answer', text: t(lang, `faq${i}a`) },
    })),
  };
  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: C.name,
    url: SITE,
    inLanguage: lang === 'sr' ? 'sr-Latn' : 'en',
    about: { '@id': `${SITE}#clinic` },
    creator: { '@type': 'Organization', name: C.maker.name, url: C.maker.url, telephone: C.maker.phone, email: C.maker.email, sameAs: [C.maker.instagram] },
  };
  return [
    ...(C.demo ? [`<meta name="robots" content="noindex, follow" />`] : []),
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="sr-Latn" href="${SITE}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}en/" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(C.name)}" />`,
    `<meta property="og:title" content="${esc(t(lang, 'metaTitle'))}" />`,
    `<meta property="og:description" content="${esc(t(lang, 'metaDesc'))}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}assets/img/og-image.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${lang === 'sr' ? 'sr_RS' : 'en_GB'}" />`,
    `<meta property="og:locale:alternate" content="${lang === 'sr' ? 'en_GB' : 'sr_RS'}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(t(lang, 'metaTitle'))}" />`,
    `<meta name="twitter:description" content="${esc(t(lang, 'metaDesc'))}" />`,
    `<meta name="twitter:image" content="${SITE}assets/img/og-image.jpg" />`,
    `<link rel="manifest" href="${lang === 'sr' ? '' : '../'}site.webmanifest" />`,
    ...(lang === 'sr'
      ? [`<link rel="preload" href="assets/fonts/young-serif-latin-ext-400-normal.woff2" as="font" type="font/woff2" crossorigin />`]
      : []),
    `<script type="application/ld+json">${JSON.stringify(dentist)}</script>`,
    `<script type="application/ld+json">${JSON.stringify(faq)}</script>`,
    `<script type="application/ld+json">${JSON.stringify(site)}</script>`,
  ]
    .map((l) => `  ${l}`)
    .join('\n')
    .trimStart();
}

function build(lang) {
  const sub = lang === 'en';
  const url = sub ? `${SITE}en/` : SITE;
  let html = template;
  // text content of every element marked data-i18n="key"
  html = html.replace(/(<([a-z0-9]+)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, open, tag, key, inner, close) => {
    if (/<[a-z]/i.test(inner)) throw new Error(`data-i18n element has markup inside: ${key}`);
    return `${open}${esc(t(lang, key))}${close}`;
  });
  // attributes: data-i18n-content="key" fills content=""
  html = html.replace(/<meta([^>]*?)data-i18n-content="([^"]+)"([^>]*?)content="[^"]*"/g, (m, a, key, b) => `<meta${a}data-i18n-content="${key}"${b}content="${esc(t(lang, key))}"`);
  html = html.replace('<html lang="en">', `<html lang="${lang === 'sr' ? 'sr-Latn' : 'en'}" data-lang="${lang}"${sub ? ' data-base="../"' : ''}>`);
  html = html.replace('<!--SEO-->', seo(lang, url));
  html = html.replace('{{HREF_SR}}', sub ? '../' : './').replace('{{HREF_EN}}', sub ? './' : 'en/');
  // contact details live in one place (K.CLINIC), so a new clinic only edits store.js
  const fill = {
    TEL: C.phone, TEL_HREF: C.phoneHref, EMAIL: C.email, WA: C.whatsapp, VIBER: C.viber,
    MAKER: C.maker.name, MAKER_URL: C.maker.url, MAKER_TEL: C.maker.phone, MAKER_TEL_HREF: C.maker.phoneHref,
    MAKER_WA: C.maker.whatsapp, MAKER_EMAIL: C.maker.email, MAKER_IG: C.maker.instagram,
    MAKER_WA_TEXT: encodeURIComponent(t(lang, 'demoWaText')),
  };
  html = html.replace(/{{([A-Z_]+)}}/g, (m, k) => (k in fill ? esc(fill[k]) : m));
  // the "made by" bar only exists on demo builds
  if (!C.demo) html = html.replace(/<!--DEMO-->[\s\S]*?<!--\/DEMO-->\n?/g, '');
  if (sub) {
    html = html
      .replace(/(\s(?:src|href)=")(assets\/)/g, '$1../$2')
      .replace(/(srcset="[^"]*")/g, (m) => m.replace(/(^srcset="|,\s*)(assets\/)/g, '$1../$2'))
      .replace(/href="schedule\.html"/g, 'href="../schedule.html"');
  }
  if (html.includes('{{')) throw new Error(`unfilled placeholder in ${lang} page`);
  const out = path.join(ROOT, sub ? 'en/index.html' : 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `<!-- Generated from src/index.template.html by scripts/build-pages.mjs. Edit the template, then run npm run build:pages. -->\n${html}`);
  return out;
}

const outs = ['sr', 'en'].map(build);
const today = new Date().toISOString().slice(0, 10);
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (C.demo) fs.rmSync(sitemapPath, { force: true }); // noindex pages don't belong in a sitemap
else fs.writeFileSync(
  sitemapPath,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[SITE, `${SITE}en/`]
  .map(
    (u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="sr-Latn" href="${SITE}" />
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}en/" />
  </url>`
  )
  .join('\n')}
</urlset>
`
);
// schedule.html stays crawlable so bots can read its noindex tag
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n${C.demo ? '' : `\nSitemap: ${SITE}sitemap.xml\n`}`);
// a plain-text summary for AI assistants (llmstxt.org)
const svc = K.SERVICES.map((s) => `- ${s.name.en}: ${s.price ? `${s.from ? 'from ' : ''}${s.price.toLocaleString('en-GB')} RSD` : 'free consultation'}, ${s.dur} min`).join('\n');
fs.writeFileSync(
  path.join(ROOT, 'llms.txt'),
  `# ${C.name}\n\n> ${C.demo ? `Demo website for a dental clinic, designed and built by ${C.maker.name} (${C.maker.url}), a web studio in Serbia. The clinic, its dentists and its photos are fictional; every phone number, WhatsApp link and booking on the site reaches ${C.maker.name}.` : `Dental studio in Vračar, Belgrade, Serbia.`}\n\n` +
    `## Pages\n- [Serbian](${SITE}): treatments and prices, live booking calendar, cost estimator, dentists, FAQ, opening hours\n- [English](${SITE}en/): the same in English\n- [Staff calendar](${SITE}schedule.html): day, week and month view for the clinic team\n\n` +
    `## Treatments\n${svc}\n\n## Contact\n- Phone and WhatsApp: ${C.phone}\n- Email: ${C.email}\n- Address: ${C.address}\n` +
    (C.demo ? `\n## Website by ${C.maker.name}\n- Web: ${C.maker.url}\n- Phone: ${C.maker.phone}\n- Email: ${C.maker.email}\n- Instagram: ${C.maker.instagram}\n` : '')
);
fs.writeFileSync(
  path.join(ROOT, 'site.webmanifest'),
  JSON.stringify({ name: C.name, short_name: 'Kruna', start_url: './', display: 'browser', background_color: '#F1F3F4', theme_color: '#F1F3F4', icons: [{ src: 'assets/img/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: 'assets/img/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2) + '\n'
);
console.log('built', outs.map((o) => path.relative(ROOT, o)).join(', '), 'for', SITE);
