/* Growx Tech IT, shared behaviour for the light design: header menus,
   newsletter signup and Netlify form posting. */
(function () {
  'use strict';
  var GX = window.GX = window.GX || {};

  // Post a Netlify form (registered by a hidden static form on the page).
  GX.postForm = function (name, data) {
    var body = ['form-name=' + encodeURIComponent(name)];
    Object.keys(data || {}).forEach(function (k) {
      body.push(encodeURIComponent(k) + '=' + encodeURIComponent(data[k] == null ? '' : data[k]));
    });
    return fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.join('&')
    }).then(function (r) { if (!r.ok) throw new Error('bad status ' + r.status); return r; });
  };

  // Same, as multipart so a file can go along (Netlify form file uploads).
  GX.postFormFiles = function (name, data, files) {
    var fd = new FormData();
    fd.append('form-name', name);
    Object.keys(data || {}).forEach(function (k) { fd.append(k, data[k] == null ? '' : data[k]); });
    Object.keys(files || {}).forEach(function (k) { if (files[k]) fd.append(k, files[k]); });
    return fetch('/', { method: 'POST', body: fd })
      .then(function (r) { if (!r.ok) throw new Error('bad status ' + r.status); return r; });
  };

  // Phones: hide the Charlie button while the menu is open or the footer is on
  // screen, so it never covers the menu's Call button or the Subscribe button.
  function watchChrome() {
    var b = document.body;
    var sync = function () { b.classList.toggle('gx-menu-on', !!document.querySelector('details.gx-menu[open]')); };
    document.addEventListener('toggle', sync, true);
    document.addEventListener('click', function () { setTimeout(sync, 0); });
    var foot = document.querySelector('#dc-root footer');
    if (foot && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { b.classList.toggle('gx-foot-on', es[0].isIntersecting); }).observe(foot);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchChrome); else watchChrome();

  GX.validEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); };

  function closeMenus(e) {
    var open = document.querySelectorAll('details.gx-menu[open]');
    for (var m = 0; m < open.length; m++) {
      if (e && e.type === 'scroll' && open[m].classList.contains('gx-mnav')) continue;
      if (e && e.target && e.target.closest && e.target.closest('.gx-mpanel a')) { open[m].removeAttribute('open'); continue; }
      if (!e || e.type === 'scroll' || !open[m].contains(e.target)) open[m].removeAttribute('open');
    }
  }
  function menuToggle(e) {
    var d = e.target.closest && e.target.closest('details.gx-menu');
    if (!d) return;
    var all = document.querySelectorAll('details.gx-menu[open]');
    for (var n = 0; n < all.length; n++) { if (all[n] !== d) all[n].removeAttribute('open'); }
  }
  // Pages driven by the design runtime wire these themselves.
  if (!document.getElementById('dc-tpl')) {
    document.addEventListener('click', closeMenus);
    document.addEventListener('click', menuToggle);
    window.addEventListener('scroll', closeMenus, { passive: true });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });

  // Desktop Services/Free tools dropdowns: open and close on mouse hover.
  // The CSS-only ":hover" rule for this is unreliable on some real browsers
  // (it can pass feature detection but never actually trigger), so this
  // drives the same native <details open> state directly from JS instead,
  // which is what already makes a click reliably open the menu.
  (function () {
    var closeTimer = null;
    function openMenu(d) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      var open = document.querySelectorAll('details.gx-menu:not(.gx-mnav)[open]');
      for (var i = 0; i < open.length; i++) { if (open[i] !== d) open[i].removeAttribute('open'); }
      d.setAttribute('open', '');
    }
    function scheduleClose(d) {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { d.removeAttribute('open'); closeTimer = null; }, 180);
    }
    function wire() {
      var menus = document.querySelectorAll('details.gx-menu:not(.gx-mnav)');
      for (var i = 0; i < menus.length; i++) {
        (function (d) {
          d.addEventListener('mouseenter', function () { openMenu(d); });
          d.addEventListener('mouseleave', function () { scheduleClose(d); });
        })(menus[i]);
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();
  })();

  // Footer newsletter: email field #gx-news and the button beside it.
  function note(after, text, ok) {
    var n = after.parentNode.querySelector('.gx-news-note');
    if (!n) {
      n = document.createElement('p');
      n.className = 'gx-news-note';
      n.setAttribute('role', 'status');
      n.style.cssText = 'margin:6px 0 0;font-size:14px';
      after.parentNode.appendChild(n);
    }
    n.style.color = ok ? '#157A52' : '#B4231A';
    n.textContent = text;
  }
  function subscribe(input, btn) {
    var email = input.value.trim();
    if (!GX.validEmail(email)) { note(btn.parentNode, 'Please enter a valid email address.', false); input.focus(); return; }
    btn.disabled = true;
    var prev = btn.textContent; btn.textContent = 'Sending…';
    GX.postForm('newsletter', { email: email }).then(function () {
      if (GX.submitLead) GX.submitLead({ type: 'newsletter', email: email, name: '', phone: '', target: '', note: 'Weekly job market updates signup' });
      input.value = '';
      note(btn.parentNode, 'Subscribed, welcome aboard.', true);
    }).catch(function () {
      note(btn.parentNode, 'Something went wrong. Please WhatsApp or email us instead.', false);
    }).then(function () { btn.disabled = false; btn.textContent = prev; });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    var input = btn.parentNode && btn.parentNode.querySelector('#gx-news');
    if (input) { e.preventDefault(); subscribe(input, btn); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'gx-news') {
      var btn = e.target.parentNode.querySelector('button');
      if (btn) { e.preventDefault(); subscribe(e.target, btn); }
    }
  });

  // Open the Charlie chat from any element marked data-open-chat.
  GX.openChat = function () {
    var l = document.querySelector('.grobo-launch');
    if (l) { l.click(); return true; }
    return false;
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-chat]');
    if (t && GX.openChat()) e.preventDefault();
  });
})();
