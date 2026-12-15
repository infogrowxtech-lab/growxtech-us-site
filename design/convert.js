#!/usr/bin/env node
/* Convert an old-format generated page (course, blog post, city page) into
   the light design. The python generators in scripts/ still write the old
   format; this pulls the page's own content out of it and renders it through
   the matching template design:

     course-*.html    -> design/src/CourseResumeWriting.dc.html
     blog-*.html      -> design/src/BlogPost.dc.html
     location-*.html  -> design/src/LocationSeattle.dc.html

   Usage:
     node design/convert.js FILE...            convert files in place
     node design/convert.js --from-git FILE... read each file from git HEAD
     echo HTML | node design/convert.js --stdin NAME   (writes to stdout)

   Files already in the new format are left alone. */
'use strict';

const fs = require('fs');
const path = require('path');
const L = require('./lib');
const B = require('./build');

const ROOT = L.ROOT;
let META = null; // registry-style entry for a page not in the registry yet (--stdin NAME JSON)
const REG = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/courses_registry.json'), 'utf8'));
const BG = { 'Career Skills': '#FFEDB8', 'Job Search Strategy': '#D6E6FB', 'IT Technical Skills': '#D5F0E2', 'Certifications Overview': '#E4DDFB', 'Industry Career Guides': '#F6E3DF' };
const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', rarr: '→', larr: '←', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bull: '•', times: '×', copy: '©', reg: '®', trade: '™' };
function unescape(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m;
  });
}
function text(html) { return unescape(String(html || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim(); }
function grab(re, s, i) { const m = re.exec(s); return m ? m[i || 1] : ''; }
function need(v, what, file) { if (!v) throw new Error(`${file}: could not find ${what}`); return v; }

function isNew(html) { return html.includes('<div id="dc-root">'); }
function headOf(html) { return grab(/<head>([\s\S]*?)<\/head>/, html); }

// ---------- course ----------
function courseData(html, file) {
  const slug = path.basename(file, '.html');
  const hero = need(grab(/<header class="page-hero">([\s\S]*?)<\/header>/, html), 'page-hero', file);
  const init = grab(/GX\.Courses\.init\(\{([\s\S]*?)\}\);/, html);
  const id = need(grab(/id:\s*"([^"]+)"/, init), 'course id', file);
  const yt = need(grab(/youtubeId:\s*"([^"]+)"/, init), 'youtubeId', file);
  const reg = REG();
  const me = reg.find((c) => c.slug === slug) || META || {};
  const title = me.title || text(grab(/title:\s*"((?:[^"\\]|\\.)*)"/, init));
  const category = me.category || '';
  const label = text(grab(/<span class="label">([\s\S]*?)<\/span>/, hero)).replace(/~\s*/g, 'About ').replace(/Certificate included/i, 'Certificate');
  const outcomes = [];
  const ul = grab(/<ul class="outcomes"[^>]*>([\s\S]*?)<\/ul>/, html);
  ul.replace(/<li>([\s\S]*?)<\/li>/g, (m, li) => { outcomes.push({ n: String(outcomes.length + 1), text: text(li) }); return m; });
  const band = grab(/<div class="ctaband[^"]*">([\s\S]*?)<div class="actions">/, html);
  const same = reg.filter((c) => c.category === category);
  const at = same.findIndex((c) => c.slug === slug);
  const related = [];
  for (let k = 1; k <= same.length && related.length < 3; k++) {
    const c = same[(Math.max(at, 0) + k) % same.length];
    if (c.slug !== slug) related.push({ slug: c.slug, title: c.title, bg: BG[c.category] || '#FFEDB8' });
  }
  return {
    c: {
      title, pill: label || ('Free course · ' + (me.time_label || '').replace('~', 'About ') + ' · Certificate'),
      h1: need(text(grab(/<h1>([\s\S]*?)<\/h1>/, hero)), 'h1', file),
      lede: text(grab(/<\/h1>\s*<p>([\s\S]*?)<\/p>/, hero)),
      youtube_id: yt,
      outcomesHead: outcomes.length <= 10 ? NUM[outcomes.length] + ' things you can use today' : 'What you will learn',
      outcomes,
      related,
      cta_h2: text(grab(/<h2>([\s\S]*?)<\/h2>/, band)) || 'Want more than a certificate? Talk to a recruiter.',
      cta_p: text(grab(/<p>([\s\S]*?)<\/p>/, band))
    },
    inline: `GX.Courses.init(${JSON.stringify({ id, title, youtubeId: yt })});`
  };
}

// ---------- blog post ----------
const PBG = { 'Job Market': '#D6E6FB', 'Visa & Work Authorization': '#FFEDB8', 'Resume & ATS': '#D5F0E2', 'Career Change': '#E4DDFB', 'Certifications': '#F6E3DF', 'Salary & Negotiation': '#FDE2BC', 'LinkedIn': '#DCEBF7', 'Remote Work': '#E6EFD6' };
function ctaActions(html) {
  const band = grab(/(<div class="ctaband[\s\S]*)$/, html);
  const box = grab(/<div class="actions">([\s\S]*?)<\/div>/, band);
  const out = [];
  box.replace(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => {
    const href = grab(/href="([^"]*)"/, attrs);
    const gro = /data-grobo/.test(attrs) ? unescape(grab(/data-grobo="([^"]*)"/, attrs)) || ' ' : null;
    const first = out.length === 0;
    out.push({ label: text(inner), href: href || '/contact', grobo: gro, bg: first ? '#0B1640' : '#FFFFFF', fg: first ? '#FFFFFF' : '#0B1640' });
    return m;
  });
  return out.slice(0, 2);
}
function blogData(html, file) {
  let slug = path.basename(file, '.html');
  if (!/^blog-/.test(slug)) slug = 'blog-' + slug; // insights/x.html
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/posts_registry.json'), 'utf8'));
  const me = reg.find((x) => x.slug === slug) || META || {};
  const hero = need(grab(/<header class="page-hero">([\s\S]*?)<\/header>/, html), 'page-hero', file);
  const spans = [];
  grab(/<div class="postmeta">([\s\S]*?)<\/div>/, hero).replace(/<span>([\s\S]*?)<\/span>/g, (m, t) => { spans.push(text(t)); return m; });
  const category = me.category || text(grab(/<span class="label">([\s\S]*?)<\/span>/, hero));
  const body = need(grab(/<div class="article-body">([\s\S]*?)<\/div>\s*<div class="article-sources">/, html) || grab(/<div class="article-body">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/, html), 'article-body', file);
  const sources = grab(/<div class="article-sources">[\s\S]*?<ol>([\s\S]*?)<\/ol>/, html).trim();
  const band = grab(/<div class="ctaband[^"]*">([\s\S]*?)<div class="actions">/, html);
  const others = reg.filter((x) => x.slug !== slug).sort((a, b) => (b.date_iso || '').localeCompare(a.date_iso || ''));
  const rel = others.filter((x) => x.category === category).concat(others.filter((x) => x.category !== category)).slice(0, 3);
  return {
    p: {
      title: me.title || need(text(grab(/<h1>([\s\S]*?)<\/h1>/, hero)), 'h1', file),
      category, catUp: category.toUpperCase(), bg: PBG[category] || '#F3ECDF',
      crumbHref: '/insights', crumbLabel: 'Insights', navBlog: 'text-decoration: none; color: #9A5800; font-weight: 700', crumbLast: category, hasRelated: true,
      date: me.date_display || spans[0] || '',
      read: me.read_time ? me.read_time + ' read' : (spans.find((x) => /read/.test(x)) || ''),
      lede: text(grab(/<\/div>\s*<p>([\s\S]*?)<\/p>\s*<\/div>\s*$/, hero.trim() + '\n') || grab(/<\/div>\s*<p>([\s\S]*?)<\/p>/, hero)),
      body: body.trim(),
      sources,
      cta_h2: text(grab(/<h2>([\s\S]*?)<\/h2>/, band)) || 'Want help with your job search? Talk to a recruiter.',
      cta_p: text(grab(/<p>([\s\S]*?)<\/p>/, band)),
      actions: ctaActions(html),
      moreHead: 'More on ' + category,
      related: rel.map((x) => ({ slug: L.postPath(x.slug).slice(1), title: x.title, date: x.date_display, catUp: x.category.toUpperCase(), bg: PBG[x.category] || '#F3ECDF' }))
    }
  };
}

// ---------- city page ----------
// No prices on the site: pricing questions go to the contact form.
const NO_PRICE = 'Pricing is the same everywhere we work and depends on the support you need. A career advisor will share the exact details on a free consultation: use the contact form, WhatsApp or phone.';
const isPriceQ = (q) => /how much|cost|price|pricing|fee/i.test(q);
function stripPrices(head) {
  return head.replace(/("name":\s*"([^"]*)",\s*"acceptedAnswer":\s*\{\s*"@type":\s*"Answer",\s*"text":\s*")((?:[^"\\]|\\.)*)(")/g,
    (m, pre, q, a, post) => (isPriceQ(q) ? pre + NO_PRICE + post : m));
}
function locationData(html, file) {
  const hero = need(grab(/<header class="page-hero">([\s\S]*?)<\/header>/, html), 'page-hero', file);
  const crumb = grab(/<p class="crumb">([\s\S]*?)<\/p>/, hero);
  const place = text(crumb.split(/<\/a>/).pop()).replace(/^[·\s]+/, '');
  const chips = (block) => { const a = []; block.replace(/<span class="mchip">([\s\S]*?)<\/span>/g, (m, t) => { a.push(text(t)); return m; }); return a; };
  const market = grab(/<div class="market-copy[^"]*">([\s\S]*?)<\/div>\s*<div class="stat-callout/, html);
  const callout = grab(/<div class="stat-callout[^"]*">([\s\S]*?)<\/div>/, html);
  const sections = html.split(/<section\b/);
  const study = sections.find((x) => /Students &amp; recent grads|Students & recent grads/.test(x)) || '';
  const faq = [];
  grab(/<div class="faq">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/, html).replace(/<summary>([\s\S]*?)<\/summary>\s*<div class="a">([\s\S]*?)<\/div>/g, (m, q, a) => { faq.push({ q: text(q), a: isPriceQ(text(q)) ? NO_PRICE : text(a) }); return m; });
  const band = grab(/<div class="ctaband[^"]*">([\s\S]*?)<div class="actions">/, html);
  const short = place.split(',')[0].split('/')[0].trim();
  return {
    l: {
      place, placeUp: place.toUpperCase(), cityShort: short,
      pill: text(grab(/<span class="label">([\s\S]*?)<\/span>/, hero)),
      h1: need(text(grab(/<h1>([\s\S]*?)<\/h1>/, hero)), 'h1', file),
      lede: text(grab(/<\/h1>\s*<p>([\s\S]*?)<\/p>/, hero)),
      snapHead: 'Who hires IT talent here',
      employers: chips(market),
      worth: text(grab(/<p>([\s\S]*?)<\/p>/, callout)) || text(grab(/<p>([\s\S]*?)<\/p>/, market)),
      studyHead: text(grab(/<h2>([\s\S]*?)<\/h2>/, study)) || `Studying, or just graduated, near ${short}?`,
      schools: chips(study),
      faqHead: short + ' questions, answered',
      faq,
      cta_h2: text(grab(/<h2>([\s\S]*?)<\/h2>/, band)),
      cta_p: text(grab(/<p>([\s\S]*?)<\/p>/, band))
    }
  };
}

// ---------- plain document page (pricing, privacy policy): BlogPost layout ----------
function docData(html, file) {
  const hero = need(grab(/<header class="page-hero">([\s\S]*?)<\/header>/, html), 'page-hero', file);
  const label = text(grab(/<span class="label">([\s\S]*?)<\/span>/, hero));
  const title = need(text(grab(/<h1>([\s\S]*?)<\/h1>/, hero)), 'h1', file);
  const crumb = text(grab(/<p class="crumb">([\s\S]*?)<\/p>/, hero).split(/<\/a>/).pop()).replace(/^[·\s]+/, '');
  let body = grab(/<div class="prose">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/, html);
  if (!body) body = grab(/<div class="section-head[^"]*">([\s\S]*?)<\/div>/, html).replace(/<span class="label">[\s\S]*?<\/span>/, '');
  body = body.replace(/<span class="grad">([\s\S]*?)<\/span>/g, '$1').replace(/ style="[^"]*"/g, '');
  const band = grab(/<div class="ctaband[^>]*>([\s\S]*?)<div class="actions">/, html);
  const acts = ctaActions(html);
  return {
    p: {
      title, category: label, catUp: label.toUpperCase(), bg: '#FFEDB8',
      crumbHref: null, navBlog: 'text-decoration: none', crumbLast: crumb || title, date: null, read: null, hasRelated: false, related: [],
      lede: text(grab(/<\/h1>\s*<p>([\s\S]*?)<\/p>/, hero)),
      body: body.trim(), sources: '',
      cta_h2: text(grab(/<h2[^>]*>([\s\S]*?)<\/h2>/, band)) || 'Questions? Talk to a real person.',
      cta_p: text(grab(/<p>([\s\S]*?)<\/p>/, band)) || 'Call us, message us on WhatsApp, or book a free consultation.',
      actions: acts.length ? acts : [
        { label: 'Book a free call', href: '/contact#book', grobo: null, bg: '#0B1640', fg: '#FFFFFF' },
        { label: 'Call +1 (628) 202-3466', href: 'tel:+16282023466', grobo: null, bg: '#FFFFFF', fg: '#0B1640' }
      ]
    }
  };
}

const KINDS = {
  course: { design: 'CourseResumeWriting.dc.html', data: courseData, scripts: ['/assets/qrcode.js', '/assets/courses.js'] },
  blog: { design: 'BlogPost.dc.html', data: blogData },
  location: { design: 'LocationSeattle.dc.html', data: locationData },
  doc: { design: 'BlogPost.dc.html', data: docData }
};

function kindOf(file) {
  const b = path.basename(file);
  if (/^course-.+\.html$/.test(b)) return 'course';
  if (/^blog-.+\.html$/.test(b) || /^insights\/.+\.html$/.test(file.replace(/\\/g, '/'))) return 'blog';
  if (/^location-.+\.html$/.test(b)) return 'location';
  if (b === 'pricing.html' || b === 'privacy-policy.html') return 'doc';
  return null;
}

const cache = {};
function template(design) {
  if (cache[design]) return cache[design];
  const d = L.readDesign(design);
  const C = L.loadComponent(d.script, B.readExt(design));
  return (cache[design] = { d, C });
}

function contentFixes(html, file) {
  const b = path.basename(file);
  const key = /^insights\//.test(file.replace(/\\/g, '/')) ? 'blog-' + b : b;
  const list = require('./content_fixes')[key] || [];
  for (const [from, to] of list) {
    const n = html.split(from).length - 1;
    if (n < 1) throw new Error(`${file}: content fix matched ${n} times: ${from.slice(0, 60)}`);
    html = html.split(from).join(to);
  }
  return html;
}

function convert(html, file) {
  if (isNew(html)) return null;
  // The owner asked for no price table on the site (15 Dec 2026): /pricing
  // redirects to /contact (see _redirects), so the old page is not rebuilt.
  if (path.basename(file) === 'pricing.html') return null;
  html = contentFixes(html, file);
  const kind = kindOf(file);
  const K = KINDS[kind];
  if (!K) throw new Error(`${file}: no converter for this page`);
  const { d, C } = template(K.design);
  const data = K.data(html, file);
  // Data goes in as an extra renderVals layer on a subclass.
  class Page extends C { renderVals() { return Object.assign(super.renderVals(), data); } }
  const body = L.prerender(d.markup, Page);
  let head = B.transformHead(need(headOf(html), '<head>', file), d.helmet);
  if (kind === 'location') head = stripPrices(head);
  if (kind === 'blog') head = blogShareMeta(head, file);
  return B.page({ head, body, scripts: K.scripts, inline: data.inline, forms: ['newsletter'] });
}

// Insights posts: share image (og/twitter) from the post's cover, and the
// same image on the BlogPosting JSON-LD (Google's Article rich result wants one).
function blogShareMeta(head, file) {
  let slug = path.basename(file, '.html');
  if (!/^blog-/.test(slug)) slug = 'blog-' + slug;
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/posts_registry.json'), 'utf8'));
  const me = reg.find((x) => x.slug === slug);
  if (!me || !me.cover) return head;
  const jpg = '/assets/insights/og/' + path.basename(me.cover.src).replace(/\.webp$/, '.jpg');
  if (!fs.existsSync(path.join(ROOT, jpg))) throw new Error(file + ': missing ' + jpg + ' (run scripts/make_og.py)');
  const abs = 'https://growxtech-it.us' + jpg;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  head = head.replace(/\s*<meta (property="og:image[^"]*"|name="twitter:(card|image|title|description)")[^>]*>/g, '');
  const tags = [
    `<meta property="og:image" content="${abs}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(me.cover.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${abs}">`
  ].join('\n');
  head = head.replace(/(<meta property="og:site_name"[^>]*>|<meta property="og:url"[^>]*>)/, '$1\n' + tags);
  if (!head.includes('og:image')) head = head.replace(/<\/title>/, '</title>\n' + tags);
  head = head.replace(/("@type":\s*"BlogPosting",)/, '$1\n  "image": "' + abs + '",');
  return head;
}

// Blog posts are served from /insights/<slug without "blog-">.
function outPath(rel) {
  const b = path.basename(rel);
  return /^blog-.+\.html$/.test(b) ? path.join('insights', b.replace(/^blog-/, '')) : rel;
}

module.exports = { convert, kindOf, text, outPath };

if (require.main === module) {
  const args = process.argv.slice(2);
  // --from-git reads HEAD; --from-git=REV reads another commit (e.g. the last old-format one).
  let rev = null;
  if (/^--from-git(=|$)/.test(args[0] || '')) rev = (args.shift().split('=')[1]) || 'HEAD';
  const fromGit = !!rev;
  if (args[0] === '--stdin') {
    if (args[2]) META = JSON.parse(args[2]);
    const out = convert(fs.readFileSync(0, 'utf8'), args[1]);
    process.stdout.write(out || '');
    process.exit(0);
  }
  let n = 0;
  for (const f of args) {
    const rel = path.relative(ROOT, path.resolve(f));
    const src = fromGit ? require('child_process').execFileSync('git', ['show', rev + ':' + rel], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const out = convert(src, rel);
    if (out) { const dest = outPath(rel); fs.mkdirSync(path.dirname(path.join(ROOT, dest)), { recursive: true }); fs.writeFileSync(path.join(ROOT, dest), out); n++; }
  }
  console.log(`converted ${n} of ${args.length} file(s)`);
}
