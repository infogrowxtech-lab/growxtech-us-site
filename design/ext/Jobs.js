/* Jobs: live openings from free public job feeds (same sources as before). */
(function () {
  var base = Component.prototype.renderVals;
  var LOOK = { USA: ['#D6E6FB', 'US'], Canada: ['#F6E3DF', 'CA'], Australia: ['#D5F0E2', 'AU'], Remote: ['#E4DDFB', 'R'], Other: ['#FFEDB8', '+'] };

  // Job feeds mostly give a free-text city/region string, not a country code,
  // so classifying by a couple of regexes alone mis-sorts most non-US
  // listings: a Canadian "Toronto, ON" was matching the generic US
  // ", XX"-at-the-end pattern before Canada ever got a chance to check it,
  // and a plain "Sydney" or "Melbourne" with no literal word "Australia"
  // fell through to "Other" (which has no visible filter tab, so those jobs
  // were effectively hidden). Order matters: check Canada and Australia
  // first, by province/state code AND by their actual major cities, before
  // the much broader catch-all US check runs.
  var CA_PROV = ['on', 'qc', 'bc', 'ab', 'mb', 'sk', 'ns', 'nb', 'pe', 'nl', 'yt', 'nt', 'nu'];
  var CA_CITY = ['toronto', 'vancouver', 'montreal', 'montréal', 'calgary', 'edmonton', 'ottawa', 'winnipeg', 'quebec city', 'hamilton', 'kitchener', 'waterloo', 'mississauga', 'brampton', 'surrey', 'burnaby', 'victoria', 'kelowna', 'london, on', 'windsor', 'kingston', 'halifax', 'saskatoon', 'regina'];
  var AU_STATE = ['nsw', 'vic', 'qld', 'wa', 'sa', 'tas', 'act', 'nt'];
  var AU_CITY = ['sydney', 'melbourne', 'brisbane', 'perth', 'adelaide', 'canberra', 'hobart', 'gold coast', 'sunshine coast', 'wollongong', 'newcastle, nsw', 'geelong'];
  var US_STATE = ['al', 'ak', 'az', 'ar', 'ca', 'co', 'ct', 'de', 'fl', 'ga', 'hi', 'id', 'il', 'in', 'ia', 'ks', 'ky', 'la', 'me', 'md', 'ma', 'mi', 'mn', 'ms', 'mo', 'mt', 'ne', 'nv', 'nh', 'nj', 'nm', 'ny', 'nc', 'nd', 'oh', 'ok', 'or', 'pa', 'ri', 'sc', 'sd', 'tn', 'tx', 'ut', 'vt', 'va', 'wa', 'wv', 'wi', 'wy', 'dc'];

  function hasAny(l, words) { return words.some(function (w) { return l.indexOf(w) !== -1; }); }
  function endsWithCode(l, codes) {
    var m = l.match(/,\s*([a-z]{2})\s*$/);
    return !!(m && codes.indexOf(m[1]) !== -1);
  }

  function market(loc) {
    var l = (loc || '').toLowerCase().trim();
    if (!l) return 'Remote';
    if (/canada/.test(l) || endsWithCode(l, CA_PROV) || hasAny(l, CA_CITY)) return 'Canada';
    if (/australia|\baus\b/.test(l) || endsWithCode(l, AU_STATE) || hasAny(l, AU_CITY)) return 'Australia';
    if (/\busa\b|\bus\b|\bu\.s\.a?\.?\b|united states|\bamerica\b/.test(l) || endsWithCode(l, US_STATE)) return 'USA';
    if (/remote|anywhere|worldwide|global/.test(l)) return 'Remote';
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
    // Jobicy's geo filter does the USA/Canada/Australia targeting for us
    // directly (jobGeo), which is far more reliable than guessing a market
    // from free-text location strings alone. Arbeitnow was dropped: it is a
    // Germany/Europe job board, so virtually every listing it returned was
    // getting classified 'Other' and thrown away anyway — pure wasted load.
    var sources = [
      getJSON('https://remotive.com/api/remote-jobs?limit=100').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.title, c: j.company_name, l: j.candidate_required_location || 'Remote', u: j.url, d: j.publication_date, g: j.tags || [] }; });
      }),
      getJSON('https://remoteok.com/api').then(function (d) {
        return (Array.isArray(d) ? d : []).filter(function (j) { return j && j.position; }).map(function (j) { return { t: j.position, c: j.company, l: j.location || 'Remote', u: j.url, d: j.date, g: j.tags || [] }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=usa').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'USA', u: j.url, d: j.pubDate, g: j.jobIndustry || [] }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=canada').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'Canada', u: j.url, d: j.pubDate, g: j.jobIndustry || [] }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=australia').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'Australia', u: j.url, d: j.pubDate, g: j.jobIndustry || [] }; });
      })
    ];
    Promise.allSettled(sources).then(function (res) {
      var all = [];
      res.forEach(function (r) { if (r.status === 'fulfilled') all = all.concat(r.value); });
      all = all.filter(function (j) { return j.t && j.u; });
      var seen = {};
      all = all.filter(function (j) { if (seen[j.u]) return false; seen[j.u] = 1; return true; });
      all.forEach(function (j) { j.m = market(j.l); });
      // This page only has tabs for USA/Canada/Australia/Remote, so a job
      // that lands in no real market (say, a Berlin or Mumbai listing) is
      // relevant to almost none of our candidates; drop it instead of
      // silently bloating the "All" count with jobs nobody can actually
      // filter to or apply for from here.
      all = all.filter(function (j) { return j.m !== 'Other'; });
      all.sort(function (a, b) { return new Date(b.d || 0) - new Date(a.d || 0); });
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
