/* Review carousel (About Us): one slide at a time, arrows, dots, swipe,
   arrow keys, auto-rotation that pauses on hover, touch or focus and is
   off for reduced motion. Without JS the reviews simply stack. */
(function () {
  function init(root) {
    var track = root.querySelector('.gx-car-track');
    var slides = Array.prototype.slice.call(track.querySelectorAll('.gx-slide'));
    if (slides.length < 2) return;
    var dots = root.querySelector('.gx-car-dots');
    var prev = root.querySelector('.gx-car-prev'), next = root.querySelector('.gx-car-next');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var i = 0, timer = null, paused = false, DELAY = 6000;
    slides.forEach(function () { dots.appendChild(document.createElement('span')); });
    var dotEls = dots.children;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('on', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      for (var k = 0; k < dotEls.length; k++) dotEls[k].className = k === i ? 'on' : '';
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { stop(); if (!reduce && !paused && !document.hidden) timer = setInterval(function () { show(i + 1); }, DELAY); }
    function go(d) { show(i + d); start(); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    function pause() { paused = true; stop(); }
    function resume() { paused = false; start(); }
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', resume);
    root.addEventListener('focusin', pause);
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) resume(); });
    var x0 = null, y0 = null;
    track.addEventListener('touchstart', function (e) { pause(); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (x0 !== null) {
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
      }
      x0 = null;
      setTimeout(resume, 4000);
    });
    document.addEventListener('visibilitychange', start);
    root.setAttribute('tabindex', '-1');
    root.classList.add('is-on');
    show(0);
    start();
  }
  function boot() { Array.prototype.forEach.call(document.querySelectorAll('.gx-car'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
