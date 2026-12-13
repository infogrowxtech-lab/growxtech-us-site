/* Courses hub: every course from scripts/courses_registry.json (GX_COURSES is
   injected by design/build.js). */
(function () {
  var base = Component.prototype.renderVals;
  var BG = { 'Career Skills': '#FFEDB8', 'Job Search Strategy': '#D6E6FB', 'IT Technical Skills': '#D5F0E2', 'Certifications Overview': '#E4DDFB', 'Industry Career Guides': '#F6E3DF' };
  var ORDER = ['Career Skills', 'Job Search Strategy', 'IT Technical Skills', 'Certifications Overview', 'Industry Career Guides'];
  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    var cat = this.state.cat || 'All';
    var mk = function (label, count, key) {
      var on = cat === key;
      return { label: label, count: count, sel: on ? 'true' : 'false', bg: on ? '#FFEDB8' : '#FFFFFF', border: on ? '#F39F1B' : '#E3D9C6', pick: function () { self.setState({ cat: key }); } };
    };
    out.cats = [mk('All', GX_COURSES.length, 'All')].concat(ORDER.map(function (c) {
      return mk(c, GX_COURSES.filter(function (x) { return x.category === c; }).length, c);
    }));
    var list = GX_COURSES.filter(function (x) { return cat === 'All' || x.category === cat; });
    list.sort(function (a, b) { return ORDER.indexOf(a.category) - ORDER.indexOf(b.category); });
    out.items = list.map(function (x) {
      var mins = /\d+/.exec(x.time_label || '');
      // Same thumbnail YouTube itself serves for the video, so the card
      // actually shows what the course is about instead of a flat color.
      var img = x.youtube_id ? 'https://i.ytimg.com/vi/' + x.youtube_id + '/hqdefault.jpg' : '';
      return { title: x.title, slug: x.slug, cat: x.category.toUpperCase(), bg: BG[x.category] || '#FFEDB8', img: img, time: mins ? 'About ' + mins[0] + ' min' : 'Short course' };
    });
    return out;
  };
})();
