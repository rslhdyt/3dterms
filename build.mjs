// Static site build: runs the dict/ drawing code in Node and writes plain HTML to dist/.
// Usage: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, 'dict');
const OUT = path.join(ROOT, 'dist');
const SITE = 'https://3dterms.rslhdyt.dev';
const SOURCE_URL = ''; // set to the public repo URL to show a source link on the About page
const CALC_URL = 'https://3d-cost-calc.rslhdyt.dev/'; // linked from the navbar

// Load the browser scripts into one shared context, in the same order as dict/index.html.
const ctx = vm.createContext({ console });
for (const f of ['helpers.js', 'art1.js', 'art2.js', 'art3.js', 'terms.js', 'related.js', 'terms.id.js']) {
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: f });
}
const { ART, TERMS, GROUPS, RELATED, TERMS_ID, GROUPS_ID } = vm.runInContext('({ ART, TERMS, GROUPS, RELATED, TERMS_ID, GROUPS_ID })', ctx);
const byId = Object.fromEntries(TERMS.map(t => [t.id, t]));

// Fail the build on missing data rather than shipping a broken page.
for (const t of TERMS) {
  if (!ART[t.id]) throw new Error(`no drawing for ${t.id}`);
  if (!TERMS_ID[t.id]) throw new Error(`no Indonesian text for ${t.id}`);
  for (const r of RELATED[t.id] || []) if (!byId[r]) throw new Error(`${t.id}: unknown related term ${r}`);
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n = 155) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…';

const UI = {
  en: {
    locale: 'en_US', prefix: '', site: '3D Terms Dictionary', kicker: 'Visual glossary',
    lead: 'Modeling and 3D printing vocabulary. In every drawing, the orange part is the thing the term names.',
    desc: 'A visual glossary of 37 modeling and 3D printing terms, each with an isometric drawing that highlights the named feature.',
    search: 'Search terms', placeholder: 'Search a term, e.g. fillet, shell, manifold', filter: 'Filter by group', all: 'All',
    of: 'of', terms: 'terms', empty: 'No term matches that search. Try a shorter word.',
    aka: 'Also called', related: 'Related terms', illus: n => `Illustration of ${n}`, back: 'All terms',
    prev: 'Previous', next: 'Next', about: 'About', other: 'Bahasa Indonesia', otherLang: 'id',
    titleTerm: n => `${n}: meaning and drawing`,
    homeTitle: '3D Terms Dictionary: modeling and 3D printing terms, illustrated',
    termDesc: t => `${t.def} Also called: ${t.aka}.`,
    calcNav: 'Cost calculator',
    foot: 'Drawings are simplified isometric sketches. Names differ between programs; the "Also called" line lists common alternatives.',
    notFound: 'Page not found', notFoundText: 'That page does not exist. Try the full list of terms.'
  },
  id: {
    locale: 'id_ID', prefix: '/id', site: 'Kamus Istilah 3D', kicker: 'Glosarium visual',
    lead: 'Kosakata modeling dan 3D printing. Di setiap gambar, bagian oranye adalah hal yang dimaksud oleh istilahnya.',
    desc: 'Glosarium visual berisi 37 istilah modeling dan 3D printing, masing-masing dengan gambar isometrik yang menyorot fitur yang dimaksud.',
    search: 'Cari istilah', placeholder: 'Cari istilah, mis. fillet, shell, manifold', filter: 'Saring menurut kelompok', all: 'Semua',
    of: 'dari', terms: 'istilah', empty: 'Tidak ada istilah yang cocok. Coba kata yang lebih pendek.',
    aka: 'Disebut juga', related: 'Istilah terkait', illus: n => `Ilustrasi ${n}`, back: 'Semua istilah',
    prev: 'Sebelumnya', next: 'Berikutnya', about: 'Tentang', other: 'English', otherLang: 'en',
    titleTerm: n => `${n}: arti dan gambar`,
    homeTitle: 'Kamus Istilah 3D: istilah modeling dan 3D printing, bergambar',
    termDesc: t => `${t.def} Disebut juga: ${t.aka}.`,
    calcNav: 'Kalkulator HPP',
    foot: 'Gambar adalah sketsa isometrik yang disederhanakan, dengan keterangan dalam bahasa Inggris. Nama istilah berbeda antar program; baris "Disebut juga" berisi nama lain yang umum.',
    notFound: 'Halaman tidak ditemukan', notFoundText: 'Halaman itu tidak ada. Lihat daftar lengkap istilah.'
  }
};

// Localized view of a term.
const term = (t, lang) => lang === 'en' ? { ...t, groupLabel: t.group } : { ...t, ...TERMS_ID[t.id], groupLabel: GROUPS_ID[t.group] };
const groupLabel = (g, lang) => lang === 'en' ? g : GROUPS_ID[g];
const otherPath = (p, lang) => lang === 'en' ? '/id' + (p === '/' ? '/' : p) : (p.replace(/^\/id/, '') || '/');

const drawing = (t, lang) =>
  ART[t.id]().replace('role="img"', `role="img" aria-label="${esc(UI[lang].illus(t.name))}"`);

function layout(lang, { title, desc, urlPath, body, type = 'website', scripts = '', noindex = false, ogTitle = title, ogImage = `/og/${lang}/home.png`, ogAlt = UI[lang].site }) {
  const u = UI[lang], url = SITE + urlPath, alt = noindex ? UI[u.otherLang].prefix + '/' : otherPath(urlPath, lang);
  const enPath = lang === 'en' ? urlPath : alt, idPath = lang === 'id' ? urlPath : alt;
  const alternates = noindex ? '' :
    `<link rel="canonical" href="${url}">\n` +
    `<link rel="alternate" hreflang="en" href="${SITE + enPath}">\n<link rel="alternate" hreflang="id" href="${SITE + idPath}">\n` +
    `<link rel="alternate" hreflang="x-default" href="${SITE + enPath}">\n`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}${alternates}<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${esc(u.site)}">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${u.locale}">
<meta property="og:locale:alternate" content="${UI[u.otherLang].locale}">
<meta property="og:image" content="${SITE + ogImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE + ogImage}">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=IBM+Plex+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<a class="skip" href="#main">${lang === 'en' ? 'Skip to content' : 'Lewati ke konten'}</a>
<nav class="site-nav" aria-label="${lang === 'en' ? 'Site' : 'Situs'}">
  <div class="wrap">
    <a class="brand" href="${u.prefix}/">${esc(u.site)}</a>
    <span class="nav-links"><a class="nav-tool" href="${CALC_URL}">${u.calcNav} ↗</a><a href="${u.prefix}/about">${u.about}</a>
    <a href="${alt}" hreflang="${u.otherLang}" lang="${u.otherLang}">${u.other}</a></span>
  </div>
</nav>
${body}
<footer class="wrap foot">
  <p>${esc(u.foot)}</p>
</footer>
${scripts}</body>
</html>
`;
}

function indexPage(lang) {
  const u = UI[lang];
  const cards = TERMS.map(t0 => {
    const t = term(t0, lang);
    const text = [t.name, t.aka, t.def, t0.name, t0.aka].join(' ').toLowerCase();
    return `<article class="card" id="${t.id}" data-group="${esc(t.group)}" data-text="${esc(text)}">
${drawing(t, lang)}<div class="body"><span class="group">${esc(t.groupLabel)}</span><h2><a class="card-link" href="${u.prefix}/terms/${t.id}">${esc(t.name)}</a></h2>
<p class="aka">${u.aka}: ${esc(t.aka)}</p><p class="def">${esc(t.def)}</p><p class="note">${esc(t.note)}</p></div>
</article>`;
  }).join('\n');
  const chips = [['All', u.all], ...GROUPS.map(g => [g, groupLabel(g, lang)])]
    .map(([v, l]) => `<button class="chip" type="button" data-group="${esc(v)}" aria-pressed="${v === 'All'}">${esc(l)}</button>`).join('');
  const body = `<header class="top">
  <div class="wrap">
    <p class="kicker">${u.kicker}</p>
    <h1>${esc(u.site)}</h1>
    <p class="lead">${esc(u.lead)}</p>
    <div class="tools" hidden>
      <label class="sr" for="q">${u.search}</label>
      <input id="q" type="search" placeholder="${esc(u.placeholder)}" autocomplete="off">
      <div id="chips" class="chips" role="group" aria-label="${u.filter}">${chips}</div>
    </div>
    <p id="count" class="count" aria-live="polite" data-of="${u.of}" data-terms="${u.terms}">${TERMS.length} ${u.terms}</p>
  </div>
</header>
<main id="main" class="wrap">
  <div id="grid" class="grid">
${cards}
  </div>
  <p id="empty" class="empty" hidden>${esc(u.empty)}</p>
</main>`;
  return layout(lang, { title: u.homeTitle, desc: u.desc, urlPath: u.prefix + '/', body, scripts: '<script src="/search.js" defer></script>\n' });
}

function termPage(t0, i, lang) {
  const u = UI[lang], t = term(t0, lang);
  const link = x => `<a href="${u.prefix}/terms/${x.id}">${esc(term(x, lang).name)}</a>`;
  const related = (RELATED[t.id] || []).map(r => `<li>${link(byId[r])}</li>`).join('');
  const prev = TERMS[(i - 1 + TERMS.length) % TERMS.length], next = TERMS[(i + 1) % TERMS.length];
  const body = `<main id="main" class="wrap term-page">
  <p class="crumbs"><a href="${u.prefix}/">${u.back}</a> <span aria-hidden="true">/</span> ${esc(t.groupLabel)}</p>
  <article class="term">
    <div class="term-art">${drawing(t, lang)}</div>
    <div class="term-body">
      <span class="group">${esc(t.groupLabel)}</span>
      <h1>${esc(t.name)}</h1>
      <p class="aka">${u.aka}: ${esc(t.aka)}</p>
      <p class="def">${esc(t.def)}</p>
      <p class="note">${esc(t.note)}</p>
      ${related ? `<h2>${u.related}</h2><ul class="related">${related}</ul>` : ''}
    </div>
  </article>
  <nav class="pager" aria-label="${u.prev} / ${u.next}">
    <a href="${u.prefix}/terms/${prev.id}" rel="prev">← ${esc(term(prev, lang).name)}</a>
    <a href="${u.prefix}/terms/${next.id}" rel="next">${esc(term(next, lang).name)} →</a>
  </nav>
</main>`;
  return layout(lang, {
    title: `${u.titleTerm(t.name)} | ${u.site}`, ogTitle: u.titleTerm(t.name), desc: clip(u.termDesc(t), 200),
    urlPath: `${u.prefix}/terms/${t.id}`, body, type: 'article', ogImage: `/og/${lang}/${t.id}.png`, ogAlt: u.illus(t.name)
  });
}

function aboutPage(lang) {
  const u = UI[lang];
  const groups = GROUPS.map(g => `<li>${esc(groupLabel(g, lang))}</li>`).join('');
  const source = SOURCE_URL ? `<p>${lang === 'en' ? 'Source' : 'Sumber'}: <a href="${SOURCE_URL}">${esc(SOURCE_URL)}</a></p>` : '';
  const text = lang === 'en' ? `
    <p>The 3D Terms Dictionary explains ${TERMS.length} words that come up when you model parts in CAD or prepare them for 3D printing. Every term has a small isometric drawing; the orange part is the thing the term names.</p>
    <p>The terms are grouped into:</p><ul>${groups}</ul>
    <h2>A note on names</h2>
    <p>Programs do not agree on vocabulary. What Creo calls a round, SolidWorks and Fusion call a fillet; what Siemens NX calls a sheet body, most programs call a surface. Each entry lists common alternatives under "Also called".</p>
    <p>Numbers such as the 45 degree overhang limit or a 1 to 3 degree draft are rules of thumb, not fixed limits. Check your printer, material and process.</p>
    <p>A Bahasa Indonesia version is available. Drawing labels stay in English.</p>` : `
    <p>Kamus Istilah 3D menjelaskan ${TERMS.length} kata yang sering muncul saat membuat model di CAD atau menyiapkannya untuk 3D printing. Setiap istilah punya gambar isometrik kecil; bagian oranye adalah hal yang dimaksud oleh istilahnya.</p>
    <p>Istilah-istilahnya dikelompokkan menjadi:</p><ul>${groups}</ul>
    <h2>Catatan soal nama</h2>
    <p>Setiap program memakai kosakata yang berbeda. Yang disebut round di Creo disebut fillet di SolidWorks dan Fusion; yang disebut sheet body di Siemens NX disebut surface di kebanyakan program. Setiap entri mencantumkan nama lain yang umum di bawah "Disebut juga".</p>
    <p>Angka seperti batas overhang 45 derajat atau draft 1 sampai 3 derajat adalah patokan umum, bukan batas pasti. Sesuaikan dengan printer, material dan prosesnya.</p>
    <p>Nama istilah sengaja dibiarkan dalam bahasa Inggris bila itu yang dipakai di software. Label pada gambar tetap dalam bahasa Inggris.</p>`;
  const body = `<main id="main" class="wrap prose">
  <h1>${u.about}</h1>${text}
    ${source}
  <p><a href="${u.prefix}/">${u.back} →</a></p>
</main>`;
  return layout(lang, { title: `${u.about} | ${u.site}`, desc: u.desc, urlPath: `${u.prefix}/about`, body });
}

function notFoundPage() {
  const u = UI.en;
  const body = `<main id="main" class="wrap prose"><h1>${u.notFound}</h1><p>${u.notFoundText}</p><p><a href="/">${u.back} →</a></p></main>`;
  return layout('en', { title: `${u.notFound} | ${u.site}`, desc: u.desc, urlPath: '/404', body, noindex: true });
}

// Write output.
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, content) => {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
};
const urls = [];
for (const lang of ['en', 'id']) {
  const pre = UI[lang].prefix;
  write(`${pre}/index.html`, indexPage(lang));
  write(`${pre}/about.html`, aboutPage(lang));
  TERMS.forEach((t, i) => write(`${pre}/terms/${t.id}.html`, termPage(t, i, lang)));
}
for (const p of ['/', '/about', ...TERMS.map(t => `/terms/${t.id}`)]) urls.push(p);
write('404.html', notFoundPage());
write('style.css', fs.readFileSync(path.join(SRC, 'style.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'site', 'site.css'), 'utf8'));
write('search.js', fs.readFileSync(path.join(ROOT, 'site', 'search.js'), 'utf8'));
write('favicon.svg', fs.readFileSync(path.join(ROOT, 'site', 'favicon.svg'), 'utf8'));

// Social preview cards (1200x630). og.mjs screenshots these into dist/og/<lang>/<name>.png.
const OG_SRC = path.join(ROOT, '.og');
fs.rmSync(OG_SRC, { recursive: true, force: true });
const ogDoc = (lang, inner) => `<!DOCTYPE html><html lang="${lang}" data-theme="light"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=IBM+Plex+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${path.join(OUT, 'style.css')}"><link rel="stylesheet" href="${path.join(ROOT, 'site', 'og.css')}">
</head><body class="og">${inner}<p class="og-foot"><span class="og-brand">${esc(UI[lang].site)}</span><span>${SITE.replace('https://', '')}${UI[lang].prefix}</span></p></body></html>`;
const ogWrite = (lang, name, html) => {
  const p = path.join(OG_SRC, lang, name + '.html');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
};
for (const lang of ['en', 'id']) {
  const u = UI[lang];
  const sample = ['fillet', 'union', 'overhang'].map(id => `<div class="og-tile">${ART[id]()}</div>`).join('');
  ogWrite(lang, 'home', ogDoc(lang, `<div class="og-home"><p class="kicker">${u.kicker}</p><h1>${esc(u.site)}</h1>
<p class="og-lead">${esc(u.desc)}</p><div class="og-tiles">${sample}</div></div>`));
  for (const t0 of TERMS) {
    const t = term(t0, lang);
    ogWrite(lang, t.id, ogDoc(lang, `<div class="og-term${t.name.length > 14 ? ' og-long' : ''}"><div class="og-art">${ART[t.id]()}</div><div class="og-text">
<p class="kicker">${esc(t.groupLabel)}</p><h1>${esc(t.name)}</h1><p class="og-def">${esc(t.def)}</p></div></div>`));
  }
}

const today = new Date().toISOString().slice(0, 10);
const entry = p => {
  const en = SITE + p, id = SITE + '/id' + (p === '/' ? '/' : p);
  const alts = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="id" href="${id}"/>`;
  return `<url><loc>${en}</loc><lastmod>${today}</lastmod>${alts}</url>\n<url><loc>${id}</loc><lastmod>${today}</lastmod>${alts}</url>`;
};
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(entry).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built ${urls.length * 2 + 1} pages into ${path.relative(ROOT, OUT)}/`);
