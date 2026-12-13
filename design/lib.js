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
  'Blog.dc.html': '/blog',
  'BlogPost.dc.html': '/blog'
};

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

function readDesign(name) {
  const raw = fs.readFileSync(path.join(SRC, name), 'utf8');
  const helmet = (raw.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
  const xdc = (raw.match(/<x-dc>([\s\S]*?)<\/x-dc>/) || [, ''])[1].replace(/<helmet>[\s\S]*?<\/helmet>/, '');
  const script = (raw.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/) || [, ''])[1];
  return { name, helmet: fixUrls(helmet), markup: fixUrls(applyPatches(name, xdc)), script: fixUrls(script) };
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

module.exports = { COURSE_COUNT, ROOT, SRC, readDesign, loadComponent, prerender, fixUrls, BLOBS, PAGES };
