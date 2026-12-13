/* OptClock: a period with no end date counts up to today, as on the old tool. */
(function () {
  var base = Component.prototype.renderVals;
  Component.prototype.renderVals = function () {
    var today = new Date();
    var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    var real = this.state.periods;
    this.state.periods = real.map(function (p) { return p.from && !p.to ? Object.assign({}, p, { to: iso }) : p; });
    var out;
    try { out = base.call(this); } finally { this.state.periods = real; }
    // keep the "To" field empty in the form when the person left it empty
    out.periods.forEach(function (p, i) { if (!real[i].to) p.to = ''; });
    return out;
  };
})();
