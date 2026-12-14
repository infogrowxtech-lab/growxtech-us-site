/* Contact: the call-back form posts to the Netlify form "consultation-request"
   and to the Growx leads sheet, the same as the old site. */
(function () {
  var base = Component.prototype.renderVals;
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  var MAX_FILE = 8 * 1024 * 1024;

  // Preselect the visitor's time zone when the browser tells us.
  function guessZone() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var map = [
      [/^America\/(Toronto|Montreal|Halifax)/, 'Canada Eastern (ET)'], [/^America\/Vancouver/, 'Canada Pacific (PT)'],
      [/^America\/(New_York|Detroit|Indiana)/, 'US Eastern (ET)'], [/^America\/(Chicago|Winnipeg)/, 'US Central (CT)'],
      [/^America\/(Denver|Phoenix|Boise|Edmonton)/, 'US Mountain (MT)'], [/^America\/Los_Angeles/, 'US Pacific (PT)'],
      [/^(America\/(Anchorage|Juneau)|Pacific\/Honolulu)/, 'Alaska / Hawaii'], [/^Australia\/Perth/, 'Australia Western (AWT)'],
      [/^Australia\//, 'Australia Eastern (AET)'], [/^Asia\/(Kolkata|Calcutta)/, 'India (IST)']
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(tz)) return map[i][1];
    return '';
  }
  Component.prototype.pageMount = function () {
    var z = guessZone(), sel = document.getElementById('c-tz');
    if (z && sel) sel.value = z;
    // /contact?need=hire (the "For employers" link) preselects the hiring option.
    if (/[?&]need=hire\b/.test(location.search)) this.setState({ need: 'I want to hire' });
  };

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    out.error = this.state.error || '';
    out.busy = !!this.state.busy;
    out.sendLabel = this.state.busy ? 'Sending…' : 'Request a call back';
    out.send = function () {
      if (self.state.busy) return;
      var data = {
        name: val('c-name'), email: val('c-email'), phone: val('c-phone'), whatsapp: val('c-wa'),
        target_country: self.state.country || '', service: self.state.need || '',
        preferred_time: val('c-time'), time_zone: val('c-tz'), message: val('c-more'),
        contact_consent: ''
      };
      var fileEl = document.getElementById('c-resume');
      var file = fileEl && fileEl.files && fileEl.files[0];
      var consent = document.getElementById('c-consent');
      var fail = function (msg, id) { self.setState({ error: msg }); var el = document.getElementById(id); if (el) el.focus(); };
      if (!data.name) return fail('Please add your name.', 'c-name');
      if (!GX.validEmail(data.email)) return fail('Please add a valid email address.', 'c-email');
      if (data.phone.replace(/\D/g, '').length < 7) return fail('Please add a phone number we can call.', 'c-phone');
      if (file && file.size > MAX_FILE) return fail('That file is over 8 MB. Please send a smaller PDF or Word file.', 'c-resume');
      if (!consent || !consent.checked) return fail('Please tick the box so we can contact you.', 'c-consent');
      data.contact_consent = 'Yes, phone, text and WhatsApp (' + new Date().toISOString() + ')';
      if (file) data.message = (data.message ? data.message + '\n' : '') + '[Resume attached on the Netlify form: ' + file.name + ']';
      self.setState({ busy: true, error: '' });
      if (GX.submitLead) {
        try { GX.submitLead(Object.assign({ type: 'consultation_request' }, data)); } catch (e) {}
      }
      GX.postFormFiles('consultation-request', data, { resume: file || null }).then(function () {
        self.setState({ busy: false, sent: true });
      }).catch(function () {
        self.setState({ busy: false, error: 'Something went wrong. Please WhatsApp us on +1 (302) 683-1622 or email hi@growxtech-it.us instead.' });
      });
    };
    out.reset = function () { self.setState({ sent: false, country: null, need: null, error: '' }); };
    return out;
  };
})();
