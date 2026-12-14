/* Build helpers: read a .dc.html design, prerender it to static HTML with the
   same runtime the browser uses (assets/dc.js), and map design links/images
   to real site URLs. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { parseHTML } = require('linkedom');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(__dirname, 'src');

// Load the runtime into this Node process.
const runtimeCode = fs.readFileSync(path.join(ROOT, 'assets/dc.js'), 'utf8');
const rtGlobal = {};
vm.runInNewContext(runtimeCode, { globalThis: rtGlobal, Promise, console, Object, String, Number });
const GXDC = rtGlobal.GXDC;

const BLOBS = {
  '1eaa61f466b09a5f229228fd08b2822b': 'logo.png',
  '656326497462a1ff8d0bca7cd9f312c2': 'logo-mark.png',
  '7eb8fd21091397b4933aca09650df3d1': 'badge-dhs.png',
  '91d49b7b08af83cd23781258e8d43c08': 'badge-everify.png',
  'b9e20e5db6444743752efa98648947d3': 'badge-ssa.png',
  '0e87deb90b08ee33de99ed2d420edc51': 'ellie-annoyed.webp',
  '143bac5f777b29a916a7960a05c5321e': 'ellie-resume.webp',
  '1c10e117990bb359c784587030327721': 'charlie-wave.webp',
  '2d2d3ea42ecae2832619efdebd4dbd79': 'ellie-jump.webp',
  '2ec16b5cce0c3f38605d099a460fe2f8': 'ellie-study.webp',
  '3404f7445ef9ecc22c0096a35b0955c4': 'charlie-laptop.webp',
  '3510f6816abf6cf3e55bd018ca73e806': 'charlie-think.webp',
  '472701832a1d1cb1c3c00f7a151cfe14': 'charlie-thumbs.webp',
  '55cddeec8dfea7864f5ab4d209d3fb04': 'ellie-hi.webp',
  '5a7abd6f11d50f3932ead61680ce8339': 'charlie-jump.webp',
  '7668e57f8cab8e3a243aea9f8d201d25': 'charlie-annoyed.webp',
  '904b0e692c35683693f088e9e187ae8c': 'ellie-point.webp',
  'a5419dc1d0a68ae45c1f47d753a8bc72': 'ellie-thumbs.webp',
  'a5b96a366e2cdafef76a1dcb2d0a05ae': 'duo-run.webp',
  'e44d6e6934a1e95238dfe80bf399a414': 'ellie-think.webp',
  'e9f663c9f1643201367455e3b4b6d674': 'ellie-idea.webp'
};

const PAGES = {
  'Main.dc.html': '/',
  'Services.dc.html': '/services',
  'Contact.dc.html': '/contact',
  'Referral.dc.html': '/referral',
  'ResumeScore.dc.html': '/resume-linkedin-score',
  'Jobs.dc.html': '/jobs',
  'OptClock.dc.html': '/opt-clock',
  'Courses.dc.html': '/courses',
  'CourseResumeWriting.dc.html': '/course-resume-writing',
  'Locations.dc.html': '/locations',
  'LocationSeattle.dc.html': '/location-seattle',
  'Blog.dc.html': '/insights',
  'BlogPost.dc.html': '/insights',
  'AboutUs.dc.html': '/about-us'
};

// The blog lives at /insights: posts keep their registry slug ("blog-x",
// also the RSS guid) but are served at /insights/x.
function postPath(slug) { return slug === 'blog' ? '/insights' : '/insights/' + String(slug).replace(/^blog-/, ''); }

// Rewrite any leftover /blog links (in page bodies, heads, JSON-LD) to /insights.
function insightsUrls(s) {
  s = s.replace(/(["'(=]|growxtech-it\.us)\/blog-([a-z0-9][a-z0-9-]*)(?:\.html)?(?=["'#?)<\s])/g, (m, pre, x) => pre + '/insights/' + x);
  s = s.replace(/(["'(=]|growxtech-it\.us)\/blog(?:\.html)?(?=["'#?)<\s])/g, (m, pre) => pre + '/insights');
  s = s.replace(/("name": ?")Blog(")/g, '$1Insights$2');
  s = s.replace(/>Blog<\/a>/g, '>Insights</a>');
  s = s.replace(/\| Growx Tech IT Blog\b/g, '| Growx Tech IT Insights');
  s = s.replace(/>More from the blog</g, '>More from Insights<');
  return s;
}

const COURSE_COUNT = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/courses_registry.json'), 'utf8')).length;

function fixUrls(s) {
  s = s.replace(/\b176( free)? courses\b/g, (m, f) => COURSE_COUNT + (f || '') + ' courses');
  s = s.replace(/\(\s*\d+\s*courses\)/g, (m) => m);
  s = s.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => (BLOBS[id] ? '/assets/gx/' + BLOBS[id] : m));
  s = s.replace(/(["'])((?:\.\/)?([A-Za-z]+\.dc\.html))(#[^"']*)?\1/g, (m, q, _p, name, hash) => {
    const url = PAGES[name];
    if (!url) return m;
    if (hash && url === '/') return q + '/' + hash + q;
    return q + url + (hash || '') + q;
  });
  return s;
}

function applyPatches(name, markup) {
  const list = (require('./patches')[name] || []).concat(require('./patches_templates')[name] || []);
  for (const [from, to] of list) {
    const n = typeof from === 'string' ? markup.split(from).length - 1 : (markup.match(new RegExp(from.source, 'g')) || []).length;
    if (n !== 1) throw new Error(`patch for ${name} matched ${n} times: ${String(from).slice(0, 80)}`);
    markup = markup.replace(from, () => to);
  }
  return markup;
}

// Site-wide fixes the handoff missed (applied to every design file).
// "For employers" in the header, the mobile menu and the footer. There is no
// employer page yet, so it opens the contact form with "I want to hire" picked.
const EMPLOYERS = '/contact?need=hire#book';
function employersNav(s) {
  if (s.includes('>For employers</a>')) return s;
  // Header: after Insights.
  s = s.replace(/(<a href="Blog\.dc\.html" style="(?:text-decoration: none[^"]*|\{\{ p\.navBlog \}\})">Insights<\/a>)/, `$1\n<a href="${EMPLOYERS}" style="text-decoration: none">For employers</a>`);
  // Mobile menu: after Insights.
  s = s.replace(/(<a href="Blog\.dc\.html" style="(flex: 1; min-width: 120px;[^"]*)">Insights<\/a>)/, (m, a, st) =>
    a + `\n<a href="${EMPLOYERS}" style="${st.replace(/color: #9A5800; ?/g, '').replace(/font-weight: 700/g, 'font-weight: 600')}">For employers</a>`);
  // Footer: before Contact.
  s = s.replace(/(>About Us<\/a>)(<a href="Contact\.dc\.html" style="([^"]*)">Contact<\/a>)/g, (m, a, b, st) => a + `<a href="${EMPLOYERS}" style="${st}">For employers</a>` + b);
  return s;
}

function siteFixes(s, name) {
  // Menu icon letters/numbers are decoration: keep them out of link names
  // ("AATS resume check" -> "ATS resume check").
  s = s.replace(/<span (style="[^"]*">\{\{ (?:t\.mark|sv\.n) \}\}<\/span>)/g, '<span aria-hidden="true" $1');
  if (name === 'Locations.dc.html') {
    // Each city card links to its own page (the handoff pointed all 13 at Seattle).
    const CITY = { 'Seattle': 'seattle', 'Silicon Valley': 'silicon-valley', 'Austin': 'austin', 'New York City': 'new-york-city', 'Chicago': 'chicago', 'Boston': 'boston', 'Dallas': 'dallas-fort-worth', 'Atlanta': 'atlanta', 'Raleigh-Durham': 'raleigh-durham', 'Toronto': 'toronto', 'Vancouver': 'vancouver', 'Sydney': 'sydney', 'Melbourne': 'melbourne' };
    s = s.replace(/<a href="LocationSeattle\.dc\.html"([\s\S]*?<b[^>]*>)([^<]*)<\/b>/g, (m, mid, city) => {
      const key = Object.keys(CITY).find((k) => city.startsWith(k));
      if (!key) throw new Error('Locations: no page for city ' + city);
      return `<a href="/location-${CITY[key]}"${mid}${city}</b>`;
    });
  }
  if (name === 'Referral.dc.html') {
    // The referral form comes right after the hero, before the how-it-works steps.
    const form = /<section id="refer-form"[\s\S]*?<\/section>\n?/.exec(s);
    if (!form) throw new Error('Referral: no #refer-form section');
    s = s.replace(form[0], '');
    const i = s.indexOf('</section>') + '</section>'.length;
    s = s.slice(0, i) + '\n' + form[0].trimEnd() + s.slice(i);
  }
  if (name === 'Blog.dc.html') {
    s = s.replace('<span style="color: #0B1640; font-weight: 600">Blog</span></nav>', '<span style="color: #0B1640; font-weight: 600">Insights</span></nav>');
    s = s.replace('>The Growx Blog. Straight answers on the US job market.</h1>', '>Growx Insights. Straight answers on the US job market.</h1>');
    s = s.replace('aria-label="Blog topics"', 'aria-label="Insights topics"');
  }
  if (name === 'Main.dc.html') {
    // The home #book section is only a WhatsApp banner: send these to the contact form.
    s = s.replace(/href="#book"/g, 'href="/contact#book"');
    s = s.replace('Charlie and Ellie answer questions about pricing, timelines, visas,', 'Charlie and Ellie answer questions about services, timelines, visas,');
    // Keep the Google rating, drop the review count.
    s = s.replace('>Google, 8 reviews</div>', '>on Google</div>');
    s = s.replace('<span style="font-weight: 700">4.9 on Google</span><span style="color: #5B6483">8 reviews</span>', '<span style="font-weight: 700">4.9 on Google</span>');
    // DHS and SSA logos only in the footer; the hero keeps E-Verify.
    s = s.replace(/<img src="\/_blob\/7eb8fd21091397b4933aca09650df3d1" alt="U\.S\. Department of Homeland Security" style="height: 30px; width: auto"><img src="\/_blob\/b9e20e5db6444743752efa98648947d3" alt="Social Security Administration" style="height: 30px; width: auto">/, '');
  }
  // Threads profile (was on every old page), styled like the X button before it.
  s = s.replace(/(<a href="https:\/\/x\.com\/growxtechit" aria-label="X" class="gx-btn" style="([^"]*)"><svg[^>]*stroke="([^"]*)"[\s\S]*?<\/a>)/, (m, a, style, stroke) =>
    a + `\n<a href="https://www.threads.com/@growxtechit" aria-label="Threads" class="gx-btn" style="${style}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"></path></svg></a>`);
  // Home footer lists the contact details as plain text: make them links.
  s = s.replace('<span style="color: #FFFFFF; line-height: 1.7">+1 (628) 202-3466<br>WhatsApp +1 (302) 683-1622<br>hi@growxtech-it.us</span>',
    '<span style="color: #FFFFFF; line-height: 1.7"><a href="tel:+16282023466" style="color: inherit; text-decoration: none">+1 (628) 202-3466</a><br><a href="https://wa.me/13026831622" style="color: inherit; text-decoration: none">WhatsApp +1 (302) 683-1622</a><br><a href="mailto:hi@growxtech-it.us" style="color: inherit; text-decoration: none">hi@growxtech-it.us</a></span>');
  // Header and mobile menu: Services, Free tools, Refer & earn, About Us,
  // Insights. Locations stays in the footer only.
  s = s.replace(/(<\/details>\s*)<a href="Locations\.dc\.html" style="text-decoration: none[^"]*">Locations<\/a>\s*/, '$1');
  s = s.replace(/<a href="Locations\.dc\.html" style="flex: 1; min-width: 120px;[^"]*">Locations<\/a>\s*/, '');
  // About Us (company intro and reviews) has its own page: header, mobile menu and footer link to it.
  s = s.replace(/<a href="#reviews" (style="[^"]*")>Reviews<\/a>/g, '<a href="AboutUs.dc.html" $1>About Us</a>');
  if (!/href="AboutUs\.dc\.html" style="text-decoration: none[^"]*"[^>]*>About Us</.test(s)) {
    s = s.replace(/(Refer &amp; earn<\/a>\s*)(<a href="Blog\.dc\.html" style="(?:text-decoration: none[^"]*|{{ p.navBlog }})">)/, '$1<a href="AboutUs.dc.html" style="text-decoration: none">About Us</a>\n$2');
  }
  if (!/href="AboutUs\.dc\.html" style="flex: 1;/.test(s)) {
    s = s.replace(/<a href="Blog\.dc\.html" (style="flex: 1; min-width: 120px;[^"]*")>Blog<\/a>/, (m, st) => `<a href="AboutUs.dc.html" ${st.replace(/color: #9A5800; ?|font-weight: 700; ?/g, '')}>About Us</a>\n` + m);
  }
  s = s.replace(/(>Referral program<\/a>)(<a href="Blog\.dc\.html" style="([^"]*)">Blog<\/a>)/g, (m, a, b, st) => a + b + `<a href="AboutUs.dc.html" style="${st.replace(/color: #9A5800; ?|font-weight: 700; ?/g, '')}">About Us</a>`);
  s = s.replace(/>Blog<\/a>/g, '>Insights</a>');
  s = employersNav(s);
  // The Wyoming address is the registered office.
  s = s.replace(/(<b style="display: block; color: #0B1640; margin-bottom: 4px">)USA(<\/b>Growx Tech IT LLC, 30 N Gould St)/g, '$1USA, registered office$2');
  return s.replace(/href="https:\/\/growxtech-it\.us\/privacy-policy"/g, 'href="/privacy-policy"');
}

const NAV_CSS = 'section[id]{scroll-margin-top:90px}@media (max-width:600px){label[for=r-consent],label[for=c-consent]{padding-right:60px}}.gx-nav a,.gx-nav summary{white-space:nowrap}@media (min-width:901px) and (max-width:1199px){header .gx-hide-sm[href^="tel:"]{display:none!important}}';
function readDesign(name) {
  const raw = fs.readFileSync(path.join(SRC, name), 'utf8');
  let helmet = (raw.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
  // Six header links: keep each on one line, and drop the phone number from
  // the header between 901 and 1199px wide so they fit (it stays in the footer and menu).
  helmet = helmet.replace('@media (prefers-reduced-motion:reduce)', NAV_CSS + '@media (prefers-reduced-motion:reduce)');
  const xdc = (raw.match(/<x-dc>([\s\S]*?)<\/x-dc>/) || [, ''])[1].replace(/<helmet>[\s\S]*?<\/helmet>/, '');
  const script = (raw.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/) || [, ''])[1];
  return { name, helmet: fixUrls(helmet), markup: fixUrls(siteFixes(applyPatches(name, xdc), name)), script: fixUrls(script) };
}

// Evaluate the design's Component class (optionally extended with page code).
function loadComponent(script, extra) {
  const ctx = {
    DCLogic: GXDC.DCLogic, console, Math, Date, JSON, Array, Object, String, Number, Promise,
    window: { matchMedia: () => ({ matches: false }), addEventListener() {}, removeEventListener() {}, innerHeight: 900, scrollY: 0 },
    document: { addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], getElementById: () => null },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}
  };
  vm.createContext(ctx);
  vm.runInContext(script + '\n;this.Component = Component;' + (extra || ''), ctx);
  return ctx.Component;
}

function prerender(markup, Component, props) {
  const { document } = parseHTML('<!doctype html><html><body><template id="t"></template></body></html>');
  const tpl = document.getElementById('t');
  tpl.innerHTML = markup;
  const src = tpl.content || tpl;
  const comp = new Component(props || {});
  if (!comp.state) comp.state = {};
  const out = GXDC.renderTo(document, src, comp);
  return out.innerHTML;
}

module.exports = { NAV_CSS, postPath, insightsUrls, COURSE_COUNT, ROOT, SRC, readDesign, loadComponent, prerender, fixUrls, BLOBS, PAGES };
