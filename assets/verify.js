/* /verify: looks up a course certificate ID with the cert Netlify function
   (netlify/functions/cert.js) and shows the name, course and issue date. */
(function () {
  var form = document.getElementById('gxVerifyForm');
  var input = document.getElementById('gxVerifyId');
  var out = document.getElementById('gxVerifyResult');
  if (!form || !input || !out) return;
  var ID_RE = /^GX-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/;

  function box(bg, border, html) {
    out.innerHTML = '<div style="background:' + bg + ';border:1px solid ' + border + ';border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:6px">' + html + '</div>';
  }
  function esc(t) { var d = document.createElement('div'); d.textContent = String(t); return d.innerHTML; }
  function fmt(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '';
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function check(raw) {
    var id = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    if (/^GX[23456789A-Z]{8}$/.test(id)) id = 'GX-' + id.slice(2);
    input.value = id;
    if (!ID_RE.test(id)) {
      box('#FFF4E5', '#F3D58A', '<b style="font-size:18px">That does not look like a certificate ID.</b><span style="color:#3A4468">IDs start with GX- followed by 8 letters and numbers, for example GX-7K2M9QXA.</span>');
      return;
    }
    out.innerHTML = '<p style="margin:0;color:#3A4468">Checking ' + esc(id) + '…</p>';
    try { history.replaceState(null, '', '/verify?id=' + encodeURIComponent(id)); } catch (e) {}
    fetch('/.netlify/functions/cert?id=' + encodeURIComponent(id), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.found) {
          box('#E9F7EF', '#A6DDBE',
            '<span style="font-family:\'JetBrains Mono\',monospace;font-size:12.5px;letter-spacing:.08em;color:#157A52">VALID CERTIFICATE</span>' +
            '<b style="font-size:24px;line-height:1.2">' + esc(res.name) + '</b>' +
            '<span style="font-size:17px;color:#3A4468">completed <b style="color:#0B1640">' + esc(res.course) + '</b></span>' +
            '<span style="color:#3A4468">Issued ' + esc(fmt(res.date)) + ' · ID ' + esc(res.id) + '</span>');
        } else {
          box('#FDECEC', '#F2B8B5', '<span style="font-family:\'JetBrains Mono\',monospace;font-size:12.5px;letter-spacing:.08em;color:#B42318">NOT FOUND</span><b style="font-size:18px">No certificate with the ID ' + esc(id) + '.</b><span style="color:#3A4468">Check the ID for typos. Certificates issued before December 15, 2026 cannot be checked here.</span>');
        }
      })
      .catch(function () {
        box('#FFF4E5', '#F3D58A', '<b style="font-size:18px">We could not check right now.</b><span style="color:#3A4468">Please try again in a minute.</span>');
      });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); check(input.value); });
  var q = new URLSearchParams(location.search).get('id');
  if (q) check(q);
})();
