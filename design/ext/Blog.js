/* Blog hub: every post from scripts/posts_registry.json (GX_POSTS is injected
   by design/build.js), each card linking to its article, with a cover photo
   (the post's "cover" in the registry, or a topic photo by keyword). */
(function () {
  var base = Component.prototype.renderVals;
  var BG = { 'Job Market': '#D6E6FB', 'Visa & Work Authorization': '#FFEDB8', 'Resume & ATS': '#D5F0E2', 'Career Change': '#E4DDFB', 'Certifications': '#F6E3DF', 'Salary & Negotiation': '#FDE2BC', 'LinkedIn': '#DCEBF7', 'Remote Work': '#E6EFD6' };
  // Cover photo: the post's own "cover" ({"src", "alt"}) from
  // posts_registry.json, else a topic photo picked by keyword so no card is
  // ever blank. All covers live in /assets/insights/covers (credits.json).
  var TOPICS = [
    ['court', /\b(court|blocked|vacated|ruling|judge|lawsuit|PERM|proposal|proposes|rule)\b/i, 'Wooden gavel on a table'],
    ['students', /\b(OPT|CPT|STEM|F-1|J-1|student|students|graduate|grad|grads|PGWP)\b/i, 'Graduates throwing their caps'],
    ['visa', /\b(visa|H-1B|LMIA|Express Entry|sponsorship|immigration|work permit|green card)\b/i, 'Traveller waiting at an airport'],
    ['layoffs', /\b(layoffs?|laid off|job cuts|restructuring)\b/i, 'Empty office lounge'],
    ['market', /\b(jobs report|unemployment|hiring|market|salary|salaries|pay)\b/i, 'Analytics charts on a laptop'],
    ['security', /\b(cyber|cybersecurity|security)\b/i, 'Circuit board pattern on a screen'],
    ['ai', /\b(AI|machine learning|LLM|code|coding|developer)\b/, 'Laptop showing code'],
    ['resume', /\b(ATS|resume|LinkedIn|cover letter|interview)\b/i, 'Laptop and notepad on a desk'],
    ['city', /\bJob in [A-Z]/, 'Aerial view of a city skyline']
  ];
  function cover(p) {
    var c = p.cover || {};
    if (c.src) return { src: c.src, alt: c.alt || '' };
    var t = (p.title || '') + ' ' + (p.slug || '').replace(/-/g, ' ');
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i][1].test(t)) return { src: '/assets/insights/covers/topic-' + TOPICS[i][0] + '.webp', alt: TOPICS[i][2] };
    return { src: '/assets/insights/covers/topic-career.webp', alt: 'Modern open-plan office' };
  }

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    var cat = this.state.cat || 'All';
    var shown = 100000; // list every post: crawlers need a link to each one
    var known = ['All', 'Job Market', 'Visa & Work Authorization', 'Resume & ATS', 'Career Change', 'LinkedIn', 'Certifications', 'Salary & Negotiation', 'Remote Work'];
    GX_POSTS.forEach(function (p) { if (known.indexOf(p.category) === -1) known.push(p.category); });
    out.cats = known.map(function (k) {
      var on = cat === k;
      return { label: k, count: k === 'All' ? GX_POSTS.length : GX_POSTS.filter(function (p) { return p.category === k; }).length, sel: on ? 'true' : 'false', bg: on ? '#FFEDB8' : '#FFFFFF', border: on ? '#F39F1B' : '#E3D9C6', pick: function () { self.setState({ cat: k }); } };
    }).filter(function (c) { return c.count > 0; });
    var list = GX_POSTS.filter(function (p) { return cat === 'All' || p.category === cat; }).map(function (p) {
      return { title: p.title, date: p.date_display, slug: (p.path || '/' + p.slug).slice(1), catUp: p.category.toUpperCase(), bg: BG[p.category] || '#F3ECDF', excerpt: p.excerpt, cover: cover(p).src, alt: cover(p).alt };
    });
    out.top = list[0] || { title: '', date: '', slug: 'insights', catUp: '', bg: '#F3ECDF', excerpt: '', cover: '/assets/insights/covers/topic-career.webp', alt: '' };
    out.rest = list.slice(1, shown);
    out.hasMore = list.length > shown;
    out.more = function () { self.setState({ shown: shown + 12 }); };
    return out;
  };
  if (typeof module !== 'undefined') module.exports = { cover: cover };
})();
