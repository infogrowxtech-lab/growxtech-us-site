/* Home page: intro once per browser session, Charlie buddy opens the chat,
   pasted resume goes to the scorer. */
(function () {
  var base = Component.prototype.renderVals;
  var mount = Component.prototype.componentDidMount;
  var seen = false;
  try { seen = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('gx_intro_seen') === '1'; } catch (e) {}

  Component.prototype.componentDidMount = function () {
    if (seen) this.setState({ introDone: true, introTick: 80 });
    try { sessionStorage.setItem('gx_intro_seen', '1'); } catch (e) {}
    mount.call(this);
    if (seen) { clearInterval(this.sc); clearTimeout(this.t); }
  };

  Component.prototype.renderVals = function () {
    var out = base.call(this);
    out.openChat = function () {
      if (window.GX && GX.openChat && GX.openChat()) return;
      var el = document.getElementById('book');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    };
    out.checkPasted = function () {
      var t = document.getElementById('gx-resume');
      try { if (t && t.value.trim()) sessionStorage.setItem('gx_pasted_resume', t.value); } catch (e) {}
      location.href = '/resume-linkedin-score';
    };
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.toggle('gx-buddy-on', !!out.showBuddy);
    }
    return out;
  };
})();
