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
  function ago(d) {
    var t = new Date(d || 0).getTime();
    if (!t) return 'NEW';
    var days = Math.floor((Date.now() - t) / 86400000);
    if (days <= 0) return 'TODAY';
    if (days === 1) return '1 DAY AGO';
    if (days < 30) return days + ' DAYS AGO';
    return 'RECENT';
  }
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
      all = all.filter(function (j) { return j.t && j.u; });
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
    var list = pool.filter(function (j) { return st.market === 'All' || j.m === st.market; }).slice(0, 90);
    out.rows = list.map(function (j) {
      var look = LOOK[j.m];
      return {
        title: j.t, company: j.c || 'Hiring company', loc: j.l || 'Remote', posted: ago(j.d), url: j.u, bg: look[0], mark: look[1],
        apply: function (e) {
          if (window.Charlie && Charlie.apply) { e.preventDefault(); Charlie.apply(j.t + ' at ' + (j.c || ''), j.u); }
        }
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
    else out.jobsNote = list.length + ' live openings from public job boards' + (q ? ' matching "' + st.q + '"' : '') + '. Apply opens the employer’s posting, or Charlie can pass it to a recruiter.';
    return out;
  };
})();
