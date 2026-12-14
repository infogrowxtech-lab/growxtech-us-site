/* Referral: the refer-a-friend form posts to the Netlify form "referral"
   and to the Growx leads sheet, same pattern as Contact.js. */
(function () {
  var base = Component.prototype.renderVals;
  // An email, or a phone number with at least 7 digits.
  function okContact(v) {
    if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return true;
    return /^[+()\d\s.-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15;
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    out.error = this.state.error || '';
    out.busy = !!this.state.busy;
    out.sent = !!this.state.sent;
    out.notSent = !this.state.sent;
    out.sendLabel = this.state.busy ? 'Sending…' : 'Refer my friend';
    out.send = function () {
      if (self.state.busy) return;
      var data = {
        referrer_name: val('r-name'), referrer_contact: val('r-contact'),
        friend_name: val('r-fname'), friend_contact: val('r-fcontact'),
        friend_role: val('r-frole'), message: val('r-more'),
        friend_consent: document.getElementById('r-consent') && document.getElementById('r-consent').checked ? 'yes' : ''
      };
      if (!data.referrer_name) { self.setState({ error: 'Please add your name.' }); document.getElementById('r-name').focus(); return; }
      if (!okContact(data.referrer_contact)) { self.setState({ error: 'Please add a valid email or phone number for yourself, so we can pay your reward.' }); document.getElementById('r-contact').focus(); return; }
      if (!data.friend_name) { self.setState({ error: "Please add your friend's name." }); document.getElementById('r-fname').focus(); return; }
      if (!data.friend_contact) { self.setState({ error: "Please add a phone or email for your friend." }); document.getElementById('r-fcontact').focus(); return; }
      if (!okContact(data.friend_contact)) { self.setState({ error: "Please add a valid email or phone number for your friend." }); document.getElementById('r-fcontact').focus(); return; }
      if (!data.friend_consent) { self.setState({ error: 'Please confirm your friend agreed to be contacted.' }); document.getElementById('r-consent').focus(); return; }
      self.setState({ busy: true, error: '' });
      if (GX.submitLead) {
        try { GX.submitLead(Object.assign({ type: 'referral' }, data)); } catch (e) {}
      }
      GX.postForm('referral', data).then(function () {
        self.setState({ busy: false, sent: true });
      }).catch(function () {
        self.setState({ busy: false, error: 'Something went wrong. Please WhatsApp us on +1 (302) 683-1622 or email hi@growxtech-it.us instead.' });
      });
    };
    out.reset = function () { self.setState({ sent: false, error: '' }); };
    return out;
  };
})();
