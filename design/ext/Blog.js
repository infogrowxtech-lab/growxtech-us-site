/* Blog hub: every post from scripts/posts_registry.json (GX_POSTS is injected
   by design/build.js), each card linking to its article. Every card gets a
   topic poster built here from the post's title, slug and category, so new
   posts need no image. Override per post in posts_registry.json with
   "poster": {"kicker", "sub", "icon", "mascot"} (icon: a key of ICONS,
   mascot: a file in assets/gx without ".webp", e.g. "ellie-idea"). */
(function () {
  var base = Component.prototype.renderVals;
  var BG = { 'Job Market': '#D6E6FB', 'Visa & Work Authorization': '#FFEDB8', 'Resume & ATS': '#D5F0E2', 'Career Change': '#E4DDFB', 'Certifications': '#F6E3DF', 'Salary & Negotiation': '#FDE2BC', 'LinkedIn': '#DCEBF7', 'Remote Work': '#E6EFD6' };
  // 24px line icons, one path each.
  var ICONS = {
    pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    chart: 'M4 20h16M7 16V11M12 16V7M17 16v-5',
    down: 'M3 7l6 6 4-4 8 8M21 11v6h-6',
    passport: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 17h6',
    scale: 'M12 4v16M7 20h10M5 8h14M5 8l-3 6a3 3 0 0 0 6 0L5 8zM19 8l-3 6a3 3 0 0 0 6 0l-3-6',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    doc: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6',
    spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6zM19 3v4M17 5h4',
    shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    alert: 'M12 3l10 18H2L12 3zM12 10v5M12 18h.01',
    question: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
    building: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3',
    briefcase: 'M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V5h6v3M3 13h18',
    plane: 'M2 16l20-8-6 12-3-5-5 3 1-5-7 3z'
  };
  var CAT_ICON = { 'Job Market': 'chart', 'Visa & Work Authorization': 'passport', 'Resume & ATS': 'doc', 'Career Change': 'briefcase', 'Certifications': 'doc', 'Salary & Negotiation': 'chart', 'LinkedIn': 'user', 'Remote Work': 'building' };
  var MASCOTS = ['charlie-wave', 'ellie-idea', 'charlie-laptop', 'ellie-point', 'charlie-thumbs', 'ellie-hi', 'charlie-think', 'ellie-resume', 'charlie-jump', 'ellie-think', 'ellie-thumbs', 'ellie-jump'];
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var CA_CITY = /\b(Toronto|Vancouver|Montreal|Calgary|Ottawa)\b/;
  var AU_CITY = /\b(Sydney|Melbourne|Brisbane|Perth)\b/;

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function monthYear(p) { var m = /^(\d{4})-(\d{2})/.exec(p.date_iso || ''); return m ? MON[+m[2] - 1] + ' ' + m[1] : ''; }
  function sub(t, re, label) { return re.test(t) ? label : ''; }

  // The key term from the title only: nothing here adds a figure or a claim.
  function poster(p) {
    var t = p.title || '', s = p.slug || '', my = monthYear(p);
    var k = '', sb = '', icon = '';
    var city = /\b(?:IT|Tech) Job in ([A-Z][A-Za-z.-]*(?:[ -][A-Z][A-Za-z.-]*)*)/.exec(t);
    var rep = /\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4}) Jobs Report/.exec(t);
    if (/\bATS\b/.test(t)) { k = 'ATS'; icon = 'doc'; sb = /Seattle/.test(t) ? 'SEATTLE IT JOBS' : 'RESUME SCREENING'; }
    else if (city) {
      k = city[1].replace(/\s+(After|As|For|With|Without|In)\b.*$/, ''); icon = 'pin';
      var country = /Canada/.test(t) || CA_CITY.test(k) ? 'CANADA' : /Australia/.test(t) || AU_CITY.test(k) ? 'AUSTRALIA' : 'USA';
      sb = country + ' · ' + (/Recent Grad/i.test(t) ? 'RECENT GRADS' : 'IT JOBS');
    }
    else if (rep) { k = 'Jobs Report'; icon = 'chart'; sb = rep[1].slice(0, 3).toUpperCase() + ' ' + rep[2]; }
    else if (/\bAI Layoffs\b|AI Has Now Led Every Layoff/i.test(t)) { k = 'AI Layoffs'; icon = 'down'; sb = my; }
    else if (/\bTech Layoffs\b/i.test(t)) { k = 'Tech Layoffs'; icon = 'down'; sb = my; }
    else if (/\bPERM\b/.test(t)) { k = 'PERM'; icon = 'passport'; sb = my; }
    else if (/Premium Processing/i.test(t)) { k = 'Premium Processing'; icon = 'clock'; sb = my; }
    else if (/\bH-1B\b/.test(t) && !/OPT and H-1B|OPT or H-1B|Cap-Gap/.test(t)) {
      k = 'H-1B'; icon = 'passport';
      sb = sub(t, /Court|Blocked/i, 'COURT UPDATE') || sub(t, /Fee/i, 'FEE PROPOSAL') || sub(t, /Extension|Deference/i, 'EXTENSIONS') || my;
    }
    else if (/\bOPT Fee\b/i.test(t)) { k = 'OPT Fee'; icon = 'passport'; sb = my; }
    else if (/\bSTEM OPT\b/.test(t)) { k = 'STEM OPT'; icon = 'passport'; sb = 'CAP-GAP'; }
    else if (/\bCPT vs\.? OPT\b/i.test(t)) { k = 'CPT vs OPT'; icon = 'scale'; sb = 'DAY-1 CPT'; }
    else if (/OPT (Unemployment )?Days/i.test(t)) { k = 'OPT Days'; icon = 'clock'; sb = /90-Day/.test(t) ? '90 & 150-DAY RULE' : 'YOUR OPTIONS'; }
    else if (/\bCPT\b|Student Internships/i.test(t)) { k = 'CPT'; icon = 'scale'; sb = 'COURT UPDATE'; }
    else if (/F-1 and J-1|F-1 & J-1|Duration of Status/i.test(t)) { k = 'F-1 & J-1'; icon = 'scale'; sb = 'COURT UPDATE'; }
    else if (/\bLMIA\b|Low-Wage Work Permit/i.test(t)) { k = 'LMIA'; icon = 'passport'; sb = 'CANADA · ' + my; }
    else if (/Express Entry/i.test(t)) { k = 'Express Entry'; icon = 'plane'; sb = 'CANADA · ' + my; }
    else if (/\bPGWP\b|Post-Graduation Work Permit/i.test(t)) { k = 'PGWP'; icon = 'passport'; sb = 'CANADA'; }
    else if (/\b485 Visa\b/i.test(t)) { k = '485 Visa'; icon = 'passport'; sb = 'AUSTRALIA'; }
    else if (/Cybersecurity/i.test(t)) { k = 'Cybersecurity'; icon = 'shield'; sb = my; }
    else if (/\bAI Skills\b/i.test(t)) { k = 'AI Skills'; icon = 'spark'; sb = /LinkedIn/.test(t) ? 'LINKEDIN' : /Paying|Salary/i.test(t) ? 'SALARY' : 'RESUME'; }
    else if (/Headline/i.test(t)) { k = 'Headline'; icon = 'user'; sb = 'LINKEDIN'; }
    else if (/Red Flags/i.test(t)) { k = 'Red Flags'; icon = 'alert'; sb = 'PLACEMENT AGENCIES'; }
    else if (/Sponsorship\?/i.test(t)) { k = 'Sponsorship?'; icon = 'question'; sb = 'APPLICATIONS'; }
    else if (/Return-to-Office/i.test(t)) { k = 'Back to Office'; icon = 'building'; sb = my; }
    else if (/How Long Does It Actually Take/i.test(t)) { k = 'Time to Hire'; icon = 'clock'; sb = 'US TECH JOBS'; }
    else { k = p.category || 'Insights'; sb = my; }
    var o = p.poster || {};
    k = o.kicker || k; sb = o.sub || sb;
    icon = ICONS[o.icon] ? o.icon : (icon || CAT_ICON[p.category] || 'briefcase');
    var mascot = o.mascot && /^[a-z-]+$/.test(o.mascot) ? o.mascot : MASCOTS[hash(s) % MASCOTS.length];
    return {
      kicker: k, sub: String(sb).toUpperCase(), icon: ICONS[icon], mascot: '/assets/gx/' + mascot + '.webp',
      // Long kickers step down so they stay in two lines beside the mascot.
      // Size by the longest single word too, so one long word never has to break.
      ksize: (function () {
        var word = Math.max.apply(null, k.split(/\s+/).map(function (w) { return w.length; }));
        var size = k.length > 13 ? 7 : k.length > 9 ? 8.6 : 10.5;
        return Math.min(size, Math.floor(820 / Math.max(word, 1)) / 10) + 'cqw';
      })()
    };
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
      return { title: p.title, date: p.date_display, slug: (p.path || '/' + p.slug).slice(1), catUp: p.category.toUpperCase(), bg: BG[p.category] || '#F3ECDF', excerpt: p.excerpt, ps: poster(p) };
    });
    out.top = list[0] || { title: '', date: '', slug: 'insights', catUp: '', bg: '#F3ECDF', ps: { kicker: '', sub: '', icon: '', mascot: '', ksize: '10cqw' } };
    out.rest = list.slice(1, shown);
    out.hasMore = list.length > shown;
    out.more = function () { self.setState({ shown: shown + 12 }); };
    return out;
  };
  if (typeof module !== 'undefined') module.exports = { poster: poster };
})();
