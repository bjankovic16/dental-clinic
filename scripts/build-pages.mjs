// Builds the public pages from src/index.template.html:
//   index.html     Serbian (default, what Google indexes for local searches)
//   en/index.html  English
// Translations come from assets/js/i18n.js, clinic data from assets/js/store.js.
// Also writes sitemap.xml and robots.txt. Run: npm run build:pages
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
  const dentist = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: C.name,
    url,
    image: `${SITE}assets/img/og-image.jpg`,
    telephone: C.phone,
    email: C.email,
    priceRange: 'RSD',
    currenciesAccepted: 'RSD, EUR',
    address: { '@type': 'PostalAddress', streetAddress: 'Krunska 52', postalCode: '11000', addressLocality: 'Beograd', addressRegion: 'Vračar', addressCountry: 'RS' },
    hasMap: C.mapsUrl,
    availableLanguage: ['sr', 'en'],
    openingHoursSpecification: hours,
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
  return [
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
    `<script type="application/ld+json">${JSON.stringify(dentist)}</script>`,
    `<script type="application/ld+json">${JSON.stringify(faq)}</script>`,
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
fs.writeFileSync(
  path.join(ROOT, 'sitemap.xml'),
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
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /schedule.html\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log('built', outs.map((o) => path.relative(ROOT, o)).join(', '), 'for', SITE);
