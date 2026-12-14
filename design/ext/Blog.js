/* Blog hub: every post from scripts/posts_registry.json (GX_POSTS is injected
   by design/build.js), each card linking to its article. */
(function () {
  var base = Component.prototype.renderVals;
  var BG = { 'Job Market': '#D6E6FB', 'Visa & Work Authorization': '#FFEDB8', 'Resume & ATS': '#D5F0E2', 'Career Change': '#E4DDFB', 'Certifications': '#F6E3DF', 'Salary & Negotiation': '#FDE2BC', 'LinkedIn': '#DCEBF7', 'Remote Work': '#E6EFD6' };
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
      return { title: p.title, date: p.date_display, slug: (p.path || '/' + p.slug).slice(1), catUp: p.category.toUpperCase(), bg: BG[p.category] || '#F3ECDF', excerpt: p.excerpt };
    });
    out.top = list[0] || { title: '', date: '', slug: 'insights', catUp: '', bg: '#F3ECDF' };
    out.rest = list.slice(1, shown);
    out.hasMore = list.length > shown;
    out.more = function () { self.setState({ shown: shown + 12 }); };
    return out;
  };
})();
