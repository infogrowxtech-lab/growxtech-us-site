/* Contact: the call-back form posts to the Netlify form "consultation-request"
   and to the Growx leads sheet, the same as the old site. */
(function () {
  var base = Component.prototype.renderVals;
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    out.error = this.state.error || '';
    out.busy = !!this.state.busy;
    out.sendLabel = this.state.busy ? 'Sending…' : 'Request a call back';
    out.send = function () {
      if (self.state.busy) return;
      var data = {
        name: val('c-name'), email: val('c-email'), phone: val('c-phone'),
        target_country: self.state.country || '', service: self.state.need || '',
        preferred_time: val('c-time'), message: val('c-more')
      };
      if (!data.name) { self.setState({ error: 'Please add your name.' }); document.getElementById('c-name').focus(); return; }
      if (!GX.validEmail(data.email)) { self.setState({ error: 'Please add a valid email address.' }); document.getElementById('c-email').focus(); return; }
      self.setState({ busy: true, error: '' });
      if (GX.submitLead) {
        try { GX.submitLead(Object.assign({ type: 'consultation_request' }, data)); } catch (e) {}
      }
      GX.postForm('consultation-request', data).then(function () {
        self.setState({ busy: false, sent: true });
      }).catch(function () {
        self.setState({ busy: false, error: 'Something went wrong. Please WhatsApp us on +1 (302) 683-1622 or email hi@growxtech-it.us instead.' });
      });
    };
    out.reset = function () { self.setState({ sent: false, country: null, need: null, error: '' }); };
    return out;
  };
})();
