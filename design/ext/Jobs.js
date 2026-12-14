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
  // Roles our candidates are not placed into: senior leadership, internships,
  // and defense / security-clearance jobs (those need US citizenship).
  var SKIP = /\b(director|vp|svp|evp|vice president|head of|chief|ciso|cto|cio|cpo|intern|interns|internship|clearance|cleared|ts\/sci|top secret|secret clearance|polygraph|dod|defense|defence|mission systems|opir|avionics|weapons?|missile|sales|sales engineer|business development|bdr|sdr|mechanical|electrical|payroll|talent acquisition|underwriting|underwriter|contracting|recruiting)\b/i;
  // Defense contractors whose listings are clearance roles.
  var SKIP_CO = /(quest defense|rackner|allen integrated|lockheed|raytheon|northrop|general dynamics|leidos|saic|booz allen|caci|anduril|l3harris|bae systems|peraton|mantech)/i;
  function isIT(j) { return IT.test(j.t) && !NOT_IT.test(j.t) && !SKIP.test(j.t) && !SKIP_CO.test(j.c || ''); }
  var ENTRY = /\b(junior|jr\.?|entry|entry[- ]level|associate|graduate|new grad|trainee|apprentice|early career|level i|engineer i|developer i)\b/i;
  // Visa friendly: the title, tags or description say sponsorship is offered,
  // and the description does not say it is not.
  var VISA = /\b(visa sponsorship|sponsorship available|will sponsor|can sponsor|we sponsor|sponsor (?:your |a |an )?(?:visa|h-?1b|work)|h-?1b (?:sponsorship|transfer)|open to (?:visa|sponsorship)|opt\/cpt|stem opt|opt candidates|cpt candidates)\b/i;
  var NO_VISA = /\b(no|not|unable to|cannot|can't|won't|will not|without|does not|do not|don't)\b[^.]{0,40}\b(sponsor|sponsorship|visa)/i;
  function plain(v) { return String(v || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' '); }
  // Feeds send titles HTML-encoded, sometimes twice ("&amp;#038;").
  var ta = null;
  function decode(v) {
    v = String(v || '');
    if (!ta) { try { ta = document.createElement('textarea'); } catch (e) {} }
    for (var i = 0; i < 3 && /&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(v); i++) {
      if (!ta) break;
      ta.innerHTML = v; v = ta.value;
    }
    return v.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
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
        return (d.jobs || []).map(function (j) { return { t: j.title, c: j.company_name, l: j.candidate_required_location || 'Remote', u: j.url, d: j.publication_date, g: j.tags || [], x: plain(j.description) }; });
      }),
      getJSON('https://remoteok.com/api').then(function (d) {
        return (Array.isArray(d) ? d : []).filter(function (j) { return j && j.position; }).map(function (j) { return { t: j.position, c: j.company, l: j.location || 'Remote', u: j.url, d: j.date, g: j.tags || [], x: plain(j.description) }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=usa').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'USA', u: j.url, d: j.pubDate, g: j.jobIndustry || [], x: plain(j.jobDescription || j.jobExcerpt) }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=canada').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'Canada', u: j.url, d: j.pubDate, g: j.jobIndustry || [], x: plain(j.jobDescription || j.jobExcerpt) }; });
      }),
      getJSON('https://jobicy.com/api/v2/remote-jobs?count=100&geo=australia').then(function (d) {
        return (d.jobs || []).map(function (j) { return { t: j.jobTitle, c: j.companyName, l: 'Australia', u: j.url, d: j.pubDate, g: j.jobIndustry || [], x: plain(j.jobDescription || j.jobExcerpt) }; });
      })
    ];
    Promise.allSettled(sources).then(function (res) {
      var all = [];
      res.forEach(function (r) { if (r.status === 'fulfilled') all = all.concat(r.value); });
      all.forEach(function (j) { j.t = decode(j.t); j.c = decode(j.c); j.l = decode(j.l); j.g = (j.g || []).map(decode); });
      all = all.filter(function (j) { return j.t && j.u && isIT(j); });
      all.forEach(function (j) { var hay = j.t + ' ' + j.g.join(' '); j.entry = ENTRY.test(j.t); var all2 = hay + ' ' + (j.x || ''); j.visa = VISA.test(all2) && !NO_VISA.test(all2); j.x = ''; });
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
    var pool = jobs.filter(function (j) { return match(j) && (!st.entry || j.entry) && (!st.visa || j.visa); });
    out.markets = out.markets.map(function (m) {
      var key = m.label;
      // Until the feeds answer, show no count: "All 0" read as "no jobs".
      m.count = !st.loaded ? '…' : key === 'All' ? pool.length : pool.filter(function (j) { return j.m === key; }).length;
      return m;
    });
    ['entry', 'visa'].forEach(function (k) {
      var on = !!st[k];
      out[k + 'On'] = on ? 'true' : 'false';
      out[k + 'Bg'] = on ? '#FFEDB8' : '#FFFFFF';
      out[k + 'Border'] = on ? '#F39F1B' : '#E3D9C6';
      out[k + 'Toggle'] = function () { var o = {}; o[k] = !st[k]; self.setState(o); };
      // Hide a filter that would show nothing today (feeds rarely mark visa support).
      out[k + 'Show'] = on || (st.loaded && jobs.some(function (j) { return j[k]; }));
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
    if (!st.loaded) { out.jobsNote = 'Loading live openings…'; out.rows = []; }
    else if (!jobs.length) out.jobsNote = 'Job feeds are busy right now. Refresh in a minute, or ask Charlie and our team will send you matching openings.';
    else if (!list.length) out.jobsNote = 'No matches for this filter right now. Try another keyword, or ask Charlie for hand-picked openings.';
    else out.jobsNote = list.length + (list.length === 1 ? ' live IT opening' : ' live IT openings') + (st.market && st.market !== 'All' ? ' in ' + st.market : '') + (st.entry ? ', entry level' : '') + (st.visa ? ', mentioning visa or sponsorship' : '') + (q ? ' matching "' + st.q + '"' : '') + ', from public job boards. "View job" opens the original posting.';
    return out;
  };
})();
