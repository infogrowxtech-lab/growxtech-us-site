/* Jobs: live openings from free public job feeds (same sources as before). */
(function () {
  var base = Component.prototype.renderVals;
  var LOOK = { USA: ['#D6E6FB', 'US'], Canada: ['#F6E3DF', 'CA'], Australia: ['#D5F0E2', 'AU'], Remote: ['#E4DDFB', 'R'], Other: ['#FFEDB8', '+'] };

  function market(loc) {
    var l = (loc || '').toLowerCase();
    if (/\busa\b|\bus\b|united states|america|, [a-z]{2}$/.test(l)) return 'USA';
    if (/canada/.test(l)) return 'Canada';
    if (/australia|oceania/.test(l)) return 'Australia';
    if (/remote|anywhere|worldwide|global/.test(l) || !l) return 'Remote';
    return 'Other';
  }
  // The posting date as the feed gives it ("DEC 12"); empty when the feed has none.
  function posted(d) {
    var t = new Date(d || 0);
    if (!t.getTime() || t.getFullYear() < 2000) return '';
    var s = t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (t.getFullYear() !== new Date().getFullYear()) s += ', ' + t.getFullYear();
    return s.toUpperCase();
  }
  // Only IT and tech roles: the feeds also carry nursing, therapy, social work and so on.
  var IT = /\b(engineer|engineering|developer|development|software|programmer|coder|devops|devsecops|sre|site reliability|cloud|aws|azure|gcp|kubernetes|platform|infrastructure|data|database|dba|sql|etl|analytics|bi|tableau|power ?bi|machine learning|ml|ai|llm|nlp|computer vision|scientist|security|cyber|soc|penetration|network|sysadmin|system administrator|systems|it|tech|technical|help ?desk|desktop support|qa|quality assurance|test|tester|sdet|automation|frontend|front-end|backend|back-end|full[- ]?stack|web|mobile|ios|android|java|javascript|typescript|python|golang|go|rust|ruby|php|scala|kotlin|swift|react|angular|vue|node|\.net|c#|c\+\+|salesforce|sap|oracle|servicenow|workday|erp|crm|architect|product manager|product owner|scrum|agile|ux|ui|designer|blockchain|solidity|embedded|firmware|hardware|support engineer|solutions)\b/i;
  var NOT_IT = /\b(nurse|nursing|rn|lpn|therap(ist|y)|counsel(or|ing)|social work(er)?|psychologist|physician|doctor|dentist|dental|pharmac(ist|y)|caregiver|clinician|clinical|medical assistant|teacher|tutor|driver|warehouse|cashier|retail|barista|chef|cook|nanny|housekeep|janitor|sales associate|account executive|recruiter|accountant|bookkeep|paralegal|attorney|lawyer|copywriter|writer|editor|translator|customer service|call center)\b/i;
  function isIT(j) { return IT.test(j.t) && !NOT_IT.test(j.t); }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  Component.prototype.pageMount = function () {
    var self = this;
    var sources = [
      getJSON('https://remotive.com/api/remote-jobs?limit=100').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.title, c: j.company_name, l: j.candidate_required_location || 'Remote', u: j.url, d: j.publication_date, g: j.tags || [] }; });
      }),
      getJSON('https://www.arbeitnow.com/api/job-board-api').then(function (d) {
        return (d.data || []).map(function (j) { return { t: j.title, c: j.company_name, l: j.location || (j.remote ? 'Remote' : ''), u: j.url, d: new Date((j.created_at || 0) * 1000).toISOString(), g: j.tags || [] }; });
      }),
      getJSON('https://remoteok.com/api').then(function (d) {
        return (Array.isArray(d) ? d : []).filter(function (j) { return j && j.position; }).map(function (j) { return { t: j.position, c: j.company, l: j.location || 'Remote', u: j.url, d: j.date, g: j.tags || [] }; });
      })
    ];
    Promise.allSettled(sources).then(function (res) {
      var all = [];
      res.forEach(function (r) { if (r.status === 'fulfilled') all = all.concat(r.value); });
      all = all.filter(function (j) { return j.t && j.u && isIT(j); });
      all.sort(function (a, b) { return new Date(b.d || 0) - new Date(a.d || 0); });
      all.forEach(function (j) { j.m = market(j.l); });
      self.setState({ jobs: all, loaded: true });
    });
  };

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    var st = this.state;
    var jobs = st.jobs || [];
    var q = (st.q || '').toLowerCase();
    var match = function (j) {
      if (!q) return true;
      var hay = (j.t + ' ' + (j.c || '') + ' ' + (j.g || []).join(' ')).toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    };
    var pool = jobs.filter(match);
    out.markets = out.markets.map(function (m) {
      var key = m.label;
      m.count = key === 'All' ? pool.length : pool.filter(function (j) { return j.m === key; }).length;
      return m;
    });
    var list = pool.filter(function (j) { return st.market === 'All' || j.m === st.market; });
    out.rows = list.map(function (j) {
      var look = LOOK[j.m];
      return {
        title: j.t, company: j.c || 'Hiring company', loc: j.l || 'Remote', posted: posted(j.d), url: j.u, bg: look[0], mark: look[1],
        apply: function () {}
      };
    });
    out.onSearch = function (e) {
      var v = e.target.value;
      clearTimeout(self.deb);
      self.deb = setTimeout(function () { self.setState({ q: v.trim() }); }, 200);
    };
    if (!st.loaded) out.jobsNote = 'Loading live openings…';
    else if (!jobs.length) out.jobsNote = 'Job feeds are busy right now. Refresh in a minute, or ask Charlie and our team will send you matching openings.';
    else if (!list.length) out.jobsNote = 'No matches for this filter right now. Try another keyword, or ask Charlie for hand-picked openings.';
    else out.jobsNote = list.length + (list.length === 1 ? ' live IT opening' : ' live IT openings') + (st.market && st.market !== 'All' ? ' in ' + st.market : '') + (q ? ' matching "' + st.q + '"' : '') + ', from public job boards. "View job" opens the original posting.';
    return out;
  };
})();
