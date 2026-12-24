// Builds the static site into docs/. No dependencies: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { site, groups as copy, tabs, schanz } from './src/content.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const out = path.join(root, 'docs');
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const write = (f, s) => {
  const p = path.join(out, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 8);

const groups = JSON.parse(read('catalogue.json')).groups.map(g => ({ ...g, ...copy[g.n] }));
const byN = Object.fromEntries(groups.map(g => [g.n, g]));
const items = groups.flatMap(g => g.items);
const itemById = Object.fromEntries(items.map(i => [i.id, i]));
const setCount = byN[14].items.length;
const productCount = items.length - setCount;

const css = read('styles.css');
const js = read('main.js');
const vCss = hash(css), vJs = hash(js);
const catalogue = 'assets/Attari-Traders-Product-Catalogue.pdf';
const catalogueMb = (fs.statSync(path.join(src, catalogue)).size / 1048576).toFixed(1);
const wa = `https://wa.me/${site.whatsapp}`;
const abs = p => new URL(p, site.url).href;
const anchor = id => 'item-' + id.replace('.', '-');

const icon = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.500l1.200-4.300A8.500 8.500 0 1 1 8 19.400zM9 8.500c0 3.500 3 6.500 6.500 6.500l.5-2-2-1-1 1c-1-.5-1.700-1.200-2-2l1-1-1-2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM3 9.750h4V21H3zM9.500 9.750h3.800v1.550h.050c.530-1 1.830-2.050 3.770-2.050 4.030 0 4.780 2.650 4.780 6.100V21h-4v-5c0-1.200 0-2.750-1.680-2.750s-1.940 1.300-1.940 2.650V21H9.500z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.500V6.700c0-.8.5-1 1-1h2.400V2.100L14.200 2C10.700 2 10 4.600 10 6.300v2.200H7V12h3v10h4V12h3l.5-3.500z"/></svg>',
  theme: '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800"/></svg>',
};

const socialIcon = (key, label) => site[key]
  ? `<a href="${site[key]}" target="_blank" rel="noopener" aria-label="${label}">${icon[key]}</a>`
  : `<span role="img" aria-label="${label}">${icon[key]}</span>`;
const social = `<div class="social">${socialIcon('linkedin', `${site.ownerName} on LinkedIn`)}${socialIcon('facebook', 'Facebook')}</div>`;

const img = (i, base, { alt = i.name, eager = false } = {}) =>
  `<img src="${base}assets/products/${i.id.replace('.', '-')}.webp" width="${i.img[0]}" height="${i.img[1]}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;

const organization = {
  '@type': 'Organization', '@id': abs('#organization'), name: site.name, url: site.url,
  logo: abs('assets/icon-512.png'), image: abs('assets/og-image.png'),
  description: 'Supplier of orthopedic implants, trauma implants, spine systems, craniomaxillofacial products and surgical instruments.',
  email: site.email, telephone: site.phone, foundingDate: site.founded,
  founder: { '@type': 'Person', name: site.ownerName, jobTitle: site.ownerRole, sameAs: [site.linkedin] },
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: site.countryCode },
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: site.phone, email: site.email, areaServed: 'Worldwide' },
};
const crumbsLd = list => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
});

function page({ file, title, description, nav, body, ld = [], base, noindex = false }) {
  const urlPath = file.replace(/index\.html$/, '');
  base ??= '../'.repeat(file.split('/').length - 1) || './';
  const link = (key, href, label) => `<li><a href="${base}${href}"${nav === key ? ' aria-current="page"' : ''}>${label}</a></li>`;
  const full = title.includes(site.name) ? title : `${title} | ${site.name}`;
  const graph = { '@context': 'https://schema.org', '@graph': [organization, ...ld] };
  write(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(urlPath)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(urlPath)}">
<meta property="og:image" content="${abs('assets/og-image.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b2350">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
<link rel="preload" href="${base}assets/fonts/ibm-plex-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}styles.css?v=${vCss}">
<script>(d=>{d.classList.add('js');let t;try{t=localStorage.getItem('attari-theme')}catch{}d.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})(document.documentElement)</script>
<script src="${base}main.js?v=${vJs}" defer></script>
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
</head>
<body data-whatsapp="${site.whatsapp}" data-email="${site.email}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="logo" href="${base}"><img class="on-light" src="${base}assets/logo-horizontal-color.svg" width="155" height="50" alt="${site.name}, home"><img class="on-dark" src="${base}assets/logo-horizontal-white.svg" width="155" height="50" alt="${site.name}, home" loading="lazy"></a>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-icon" aria-hidden="true"></span>Menu</button>
    <nav id="site-nav" aria-label="Main">
      <ul>
        ${link('home', '', 'Home')}
        ${link('products', 'products/', 'Products')}
        ${link('about', 'about/', 'About us')}
        ${link('contact', 'contact/', 'Contact us')}
      </ul>
      <a class="button small" href="${base}contact/#enquiry">Request a quote<span class="count" data-count hidden></span></a>
    </nav>
    <button class="theme-button" type="button" aria-label="Dark mode" aria-pressed="false">${icon.theme}</button>
  </div>
</header>
<main id="main">
${body(base)}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-about">
      <img src="${base}assets/logo-horizontal-white.svg" width="186" height="60" alt="${site.name}" loading="lazy">
      <p>Orthopedic implants and surgical instruments for hospitals, distributors and medical professionals worldwide. Founded in ${site.founded} and based in ${site.city}, ${site.country}.</p>
      ${social}
      <p><a href="${base}${catalogue}">Download the catalogue</a> (PDF, ${catalogueMb} MB)</p>
    </div>
    <nav aria-label="Product groups">
      <h2>Products</h2>
      <ul class="two-col">${groups.map(g => `<li><a href="${base}products/${g.slug}/">${esc(g.name)}</a></li>`).join('')}</ul>
    </nav>
    <div>
      <h2>Contact</h2>
      <ul>
        <li><a href="${wa}">WhatsApp ${site.phone}</a></li>
        <li><a href="mailto:${site.email}">${site.email}</a></li>
        <li><a href="${base}about/">About us</a></li>
        <li><a href="${base}contact/">Contact us</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap legal">
    <p>© ${new Date().getFullYear()} ${site.name}</p>
  </div>
</footer>
</body>
</html>
`);
}

const groupCard = (g, base, level = 3) => `<li><a class="group-card" href="${base}products/${g.slug}/">
  <span class="shot">${img(itemById[g.cover], base, { alt: '' })}</span>
  <span class="group-text"><h${level}>${esc(g.name)}</h${level}><span>${esc(g.short)}</span><span class="qty">${g.items.length} ${g.n === 14 ? 'sets' : 'products'}</span></span>
</a></li>`;

const contactBand = base => `<section class="band">
  <div class="wrap band-inner reveal">
    <div><h2>Send us your product list</h2><p>Tell us the item numbers, sizes and quantities you need, and we will reply with a quotation.</p></div>
    <div class="actions"><a class="button" href="${base}contact/#enquiry">Request a quote</a><a class="button ghost" href="${wa}">${icon.whatsapp}Chat on WhatsApp</a></div>
  </div>
</section>`;

const steps = `<ol class="steps">
  <li><h3>Find the item number</h3><p>Every product has one, such as 4.12. Add items to your enquiry as you browse.</p></li>
  <li><h3>Choose the details</h3><p>Tell us the size, side, material and quantity you need.</p></li>
  <li><h3>Send your list</h3><p>Use WhatsApp or email, and we will reply with a quotation.</p></li>
</ol>`;

const owner = (base, sizes) => `<figure class="owner">
  <img src="${base}assets/owner-800.webp" srcset="${base}assets/owner-480.webp 480w, ${base}assets/owner-800.webp 800w" sizes="${sizes}" width="800" height="968" alt="${esc(`${site.ownerName}, ${site.ownerRole} of ${site.name}`)}" loading="lazy" decoding="async">
  <figcaption><span><strong>${esc(site.ownerName)}</strong>${esc(site.ownerRole)}</span><a class="linkedin" href="${site.linkedin}" target="_blank" rel="noopener">${icon.linkedin}LinkedIn</a></figcaption>
</figure>`;

// The logo's ball-and-socket joint, with the stem free to turn about the ball centre (86, 78).
const ticks = Array.from({ length: 28 }, (_, i) => {
  const a = (-25 + i * 5) * Math.PI / 180, r1 = 142, r2 = i % 6 === 0 ? 156 : 149;
  const p = r => `${(86 + r * Math.cos(a)).toFixed(1)} ${(78 + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(r1)}L${p(r2)}`;
}).join('');
const joint = `<svg class="joint" viewBox="0 -10 250 250" aria-hidden="true">
  <path class="ticks" d="${ticks}"/>
  <path class="socket" d="M27.7 123.6A74 74 0 1 1 151.3 43.3A13 13 0 0 1 128.4 55.500A48 48 0 1 0 48.2 107.6A13 13 0 0 1 27.7 123.6Z"/>
  <g class="stem">
    <path class="pointer" d="M182.300 191L190.700 200.900"/>
    <circle class="ball" cx="86" cy="78" r="38"/>
    <path class="ball" d="M96 108L117 92L139 110L114 130Z"/>
    <path class="socket" d="M117.500 135L144 113.500Q163 106 164 126C164 152 157 174 147 191Q141 200 135.500 190C131 170 128 152 117.500 135Z"/>
  </g>
</svg>`;

/* Home */
page({
  file: 'index.html', nav: 'home',
  title: 'Attari Traders | Orthopedic Implants and Surgical Instruments',
  description: 'Attari Traders supplies locking plates, bone screws, nails, spine implants, CMF plates and surgical instruments to hospitals and distributors worldwide.',
  ld: [{ '@type': 'WebSite', name: site.name, url: site.url, publisher: { '@id': abs('#organization') } }],
  body: base => `<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <h1>Orthopedic implants and surgical instruments, supplied worldwide</h1>
      <p>We help hospitals, distributors and medical professionals find reliable products for modern orthopedic and surgical procedures.</p>
      <div class="actions"><a class="button" href="${base}products/">Browse products</a><a class="button ghost" href="${base}contact/#enquiry">Request a quote</a></div>
    </div>
    ${joint}
  </div>
</section>
<section class="wrap section" id="range">
  <div class="section-head reveal"><h2>Our product range</h2><p>${productCount} products and ${setCount} complete instrument sets, in ${groups.length} groups.</p></div>
  <div class="tabs" data-tabs>
    <div class="tablist" aria-label="Product range">${tabs.map((t, i) => `<button type="button" id="tab-${i}" aria-controls="panel-${i}">${esc(t.name)}</button>`).join('')}</div>
    ${tabs.map((t, i) => `<div class="panel" id="panel-${i}"><h3 class="panel-title">${esc(t.name)}</h3><ul class="group-grid">${t.groups.map(n => groupCard(byN[n], base, 4)).join('')}</ul></div>`).join('\n    ')}
  </div>
</section>
<section class="tint">
  <div class="wrap section">
    <div class="section-head reveal"><h2>How to order</h2></div>
    <div class="reveal">${steps}</div>
  </div>
</section>
<section class="wrap section split">
  <div class="reveal">${owner(base, '(min-width: 800px) 420px, 90vw')}</div>
  <div class="prose reveal">
    <h2>A message from our founder</h2>
    <blockquote><p>${esc(site.ownerMessage[0])}</p></blockquote>
    <p><a class="more" href="${base}about/#message">Read the full message</a></p>
  </div>
</section>
${contactBand(base)}`,
});

/* About */
page({
  file: 'about/index.html', nav: 'about',
  title: 'About Us: Orthopedic Implant Supplier',
  description: `Founded in ${site.founded} by ${site.ownerName}, Attari Traders supplies orthopedic implants and surgical instruments to hospitals and distributors.`,
  ld: [crumbsLd([['Home', ''], ['About us', 'about/']]), { '@type': 'AboutPage', name: 'About Attari Traders', url: abs('about/'), about: { '@id': abs('#organization') } }],
  body: base => `<section class="page-head"><div class="wrap"><h1>About Attari Traders</h1><p>We supply orthopedic implants, trauma implants, spine systems, craniomaxillofacial products and surgical instruments to customers worldwide. The company was founded in ${site.founded}, is based in ${site.city}, ${site.country}, and is registered in ${site.region}.</p></div></section>
<section class="wrap section split" id="message">
  <div class="reveal">${owner(base, '(min-width: 800px) 420px, 90vw')}</div>
  <div class="prose reveal">
    <h2>A message from our founder</h2>
    <blockquote>${site.ownerMessage.map(p => `<p>${esc(p)}</p>`).join('')}</blockquote>
  </div>
</section>
<section class="tint"><div class="wrap section halves">
  <div class="prose reveal">
    <h2>Who we work with</h2>
    <p>We work with manufacturers and industry partners to help hospitals, distributors and medical professionals find reliable products for modern orthopedic and surgical procedures.</p>
    <h2>Good to know before ordering</h2>
    <ul class="notes">
      <li>Sizes, materials and availability can change, so please confirm them with us before ordering.</li>
      <li>Pictures and illustrations show the type of product. The item supplied may look different.</li>
    </ul>
  </div>
  <div class="prose reveal">
    <h2>How we work</h2>
    <dl class="values">
      <div><dt>Quality</dt><dd>We look for reliable products from the manufacturers and partners we work with.</dd></div>
      <div><dt>Transparency</dt><dd>We confirm sizes, materials and availability with you before you order.</dd></div>
      <div><dt>Competitive pricing</dt><dd>Send us your list and we will quote for exactly what you need.</dd></div>
      <div><dt>Professional service</dt><dd>You deal with us directly by WhatsApp or email, from first question to order.</dd></div>
    </dl>
  </div>
</div></section>
${contactBand(base)}`,
});

/* Products */
page({
  file: 'products/index.html', nav: 'products',
  title: 'Orthopedic Implants and Instruments: Product Range',
  description: `Browse ${productCount} orthopedic products and ${setCount} instrument sets: plates, screws, nails, hip prostheses, spine implants and external fixators.`,
  ld: [crumbsLd([['Home', ''], ['Products', 'products/']]), {
    '@type': 'CollectionPage', name: 'Products', url: abs('products/'),
    mainEntity: { '@type': 'ItemList', itemListElement: groups.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.name, url: abs(`products/${g.slug}/`) })) },
  }],
  body: base => `<section class="page-head"><div class="wrap"><h1>Products</h1><p>Browse by group, or search by product name or item number.</p>
  <form class="search" role="search" data-search="${base}search.json" data-base="${base}products/">
    <label for="q">Search products</label>
    <input id="q" type="search" autocomplete="off" placeholder="For example: clavicle, K-wire or 4.12">
  </form></div></section>
<section class="wrap section">
  <div id="results" hidden><p class="result-count" role="status"></p><ul class="results"></ul></div>
  <div id="all-groups"><h2 class="visually-hidden">Product groups</h2><ul class="group-grid">${groups.map(g => groupCard(g, base)).join('')}</ul>
  <p class="download"><a href="${base}${catalogue}">Download the full catalogue</a> (PDF, ${catalogueMb} MB)</p></div>
</section>`,
});

/* One page per product group */
const card = (i, base, n) => `<li class="product" id="${anchor(i.id)}">
  <div class="shot">${img(i, base, { eager: n < 4 })}${i.illustration ? '<span class="tag">Illustration</span>' : ''}</div>
  <div class="product-body">
    <h2><span class="num">${i.id}</span> ${esc(i.name)}</h2>
    ${i.specs?.length ? `<dl>${i.specs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b === 'See size table' ? '<a href="#schanz-sizes">See size table</a>' : esc(b)}</dd></div>`).join('')}</dl>` : ''}
    ${i.contents ? `<details><summary>${i.contents.length} instruments and parts</summary><ul>${i.contents.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>` : ''}
    <button class="add" type="button" data-id="${i.id}" data-name="${esc(i.name)}" aria-pressed="false">Add to enquiry</button>
  </div>
</li>`;

groups.forEach((g, k) => {
  const prev = groups[k - 1], next = groups[k + 1];
  const p = `products/${g.slug}/`;
  const note = g.note.replace(/chapter 6/, '');
  page({
    file: p + 'index.html', nav: 'products', title: g.title,
    description: g.intro.length > 158 ? g.intro.slice(0, g.intro.lastIndexOf(' ', 155)).replace(/[,:;.]?$/, '') + '…' : g.intro,
    ld: [crumbsLd([['Home', ''], ['Products', 'products/'], [g.name, p]]), {
      '@type': 'CollectionPage', name: g.title, url: abs(p), description: g.intro,
      mainEntity: { '@type': 'ItemList', numberOfItems: g.items.length, itemListElement: g.items.map((i, x) => ({ '@type': 'ListItem', position: x + 1, name: i.name, url: abs(`${p}#${anchor(i.id)}`) })) },
    }],
    body: base => `<section class="page-head"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${base}">Home</a></li><li><a href="${base}products/">Products</a></li><li aria-current="page">${esc(g.name)}</li></ol></nav>
  <h1>${esc(g.name)}</h1><p>${esc(g.intro)}</p></div></section>
<div class="wrap section with-side">
  <aside><nav aria-label="All product groups"><ul>${groups.map(o => `<li><a href="${base}products/${o.slug}/"${o === g ? ' aria-current="page"' : ''}>${esc(o.name)}</a></li>`).join('')}</ul></nav></aside>
  <div>
    <ul class="product-grid${g.n === 14 ? ' sets' : ''}">${g.items.map((i, n) => card(i, base, n)).join('\n')}</ul>
    ${g.n === 12 ? `<section class="sizes" id="schanz-sizes"><h2>Schanz screw sizes</h2><p>For items 12.5 (self-tapping) and 12.6 (self-drilling). Each size is thread length / total length, in mm.</p><table><thead><tr><th scope="col">Diameter (mm)</th><th scope="col">Thread / total length (mm)</th></tr></thead><tbody>${schanz.map(([d, s]) => `<tr><th scope="row">${d}</th><td>${s}</td></tr>`).join('')}</tbody></table></section>` : ''}
    ${g.n === 5 ? `<p class="also">Locking DHS, DCS and trochanter stabilizing plates are listed under <a href="${base}products/${byN[6].slug}/">${esc(byN[6].name)}</a>.</p>` : note ? `<p class="also">${esc(note)}</p>` : ''}
    <p class="also">Sizes, materials and availability can change, so please confirm them with us before ordering. The item supplied may look different from the picture.</p>
    <nav class="pager" aria-label="Previous and next group">${prev ? `<a rel="prev" href="${base}products/${prev.slug}/"><span>Previous</span>${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${base}products/${next.slug}/"><span>Next</span>${esc(next.name)}</a>` : ''}</nav>
  </div>
</div>`,
  });
});

/* Contact */
page({
  file: 'contact/index.html', nav: 'contact',
  title: 'Contact Us and Request a Quote',
  description: `Request a quotation for orthopedic implants and surgical instruments. Contact Attari Traders in ${site.city}, ${site.country} on WhatsApp ${site.phone} or by email.`,
  ld: [crumbsLd([['Home', ''], ['Contact us', 'contact/']]), { '@type': 'ContactPage', name: 'Contact Attari Traders', url: abs('contact/'), about: { '@id': abs('#organization') } }],
  body: base => `<section class="page-head"><div class="wrap"><h1>Contact us</h1><p>Send your product list or ask a question. We will reply with a quotation.</p></div></section>
<section class="wrap section contact-grid">
  <form id="enquiry" class="enquiry" novalidate>
    <h2>Your enquiry</h2>
    <div class="basket" hidden><h3>Products you added</h3><ul></ul></div>
    <p class="basket-empty">No products added yet. You can <a href="${base}products/">add them from the product pages</a>, or describe what you need below.</p>
    <div class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required aria-describedby="name-error"><p class="error" id="name-error" hidden>Enter your name.</p></div>
    <div class="field-row">
      <div class="field"><label for="org">Hospital or company <span>(optional)</span></label><input id="org" name="org" autocomplete="organization"></div>
      <div class="field"><label for="country">Country <span>(optional)</span></label><input id="country" name="country" autocomplete="country-name"></div>
    </div>
    <div class="field"><label for="message">Message</label><textarea id="message" name="message" rows="6" aria-describedby="message-hint message-error"></textarea><p class="hint" id="message-hint">Include sizes, side, material and quantities if you know them.</p><p class="error" id="message-error" hidden>Write a message, or add at least one product.</p></div>
    <div class="actions"><button class="button" type="submit" value="whatsapp">${icon.whatsapp}Send on WhatsApp</button><button class="button outline" type="submit" value="email">${icon.mail}Send by email</button></div>
    <p class="hint">This opens WhatsApp or your email app with your enquiry filled in, so you can check it before sending.</p>
    <p class="sent" role="status"></p>
  </form>
  <aside class="contact-card">
    <h2>Contact details</h2>
    <dl>
      <div><dt>WhatsApp</dt><dd><a href="${wa}">${site.phone}</a></dd></div>
      <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
      <div><dt>Delivery</dt><dd>Worldwide supply</dd></div>
      <div><dt>Location</dt><dd>${site.city}, ${site.country}</dd></div>
      <div><dt>Registered in</dt><dd>${site.region}, ${site.country}</dd></div>
    </dl>
    ${social}
  </aside>
</section>`,
});

/* 404: served at any depth, so its links need the site's full base path */
page({
  file: '404.html', title: 'Page not found', description: 'This page could not be found.', noindex: true, base: new URL(site.url).pathname,
  body: base => `<section class="page-head"><div class="wrap"><h1>Page not found</h1><p>The page may have moved. Try the product range or go back to the home page.</p><div class="actions"><a class="button" href="${base}products/">Browse products</a><a class="button ghost" href="${base}">Go to home page</a></div></div></section>`,
});

const urls = ['', 'products/', ...groups.map(g => `products/${g.slug}/`), 'about/', 'contact/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${abs(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);
write('search.json', JSON.stringify(groups.flatMap(g => g.items.map(i => [i.id, i.name, g.slug, g.name]))));
write('.nojekyll', '');
write('styles.css', css);
write('main.js', js);
fs.cpSync(path.join(src, 'assets'), path.join(out, 'assets'), { recursive: true });
console.log(`Built ${urls.length + 1} pages, ${items.length} items`);
