/* Growx Tech IT — Free Courses engine.
   ------------------------------------------------------------------
   Curates real, existing YouTube lessons (we do not host or claim to
   have produced the video content) and wraps them with:
     - a watch-progress bar, tracked via the YouTube IFrame Player API
     - a free certificate, unlocked only once every second of the video
       has actually been played (seeking ahead is blocked, playback is
       capped at 1x, progress is saved per course in localStorage)
   Certificates are generated entirely client-side on a <canvas> and
   downloaded as a PNG. No account, no payment, no upload of anything
   except a name, email and phone number (all three required), which
   is passed into the same lead pipeline every other form on this
   site uses.
   ------------------------------------------------------------------ */
window.GX = window.GX || {};

GX.Courses = (function () {
  // Every second must be played. END_SLACK forgives the last couple of
  // seconds, which the player often ends on without reporting.
  var END_SLACK = 2;
  var ISSUE_URL = '/.netlify/functions/cert';
  var STORE_V = 2; // v1 stored only the furthest point reached, which a seek could fake

  // Certificate background art — preloaded as soon as this script runs so
  // it's almost certainly ready by the time someone finishes the video.
  var bgImage = new Image();
  var bgImageLoaded = false;
  var bgImageFailed = false;
  bgImage.onload = function () { bgImageLoaded = true; };
  bgImage.onerror = function () { bgImageFailed = true; };
  bgImage.src = '/assets/cert-bg.jpg';

  // "Classic" design from Canva (Dec 2026). Used as soon as
  // /assets/cert-bg-classic.jpg exists (1200x848; labels, logo, medal and
  // footer are printed on it). Until then, the dark design above is used.
  var classicImage = new Image();
  var classicLoaded = false, classicSettled = false;
  classicImage.onload = function () { classicLoaded = true; classicSettled = true; };
  classicImage.onerror = function () { classicSettled = true; };
  classicImage.src = '/assets/cert-bg-classic.jpg';
  var scriptFontReady = null;
  function loadScriptFont() {
    if (scriptFontReady) return scriptFontReady;
    try {
      var ff = new FontFace('Great Vibes', 'url(/assets/fonts/GreatVibes-Regular.woff2)');
      document.fonts.add(ff);
      scriptFontReady = Promise.all([ff.load(),
        document.fonts.load('700 54px Fraunces'), document.fonts.load('400 21px Fraunces'),
        document.fonts.load('700 20px "JetBrains Mono"')]).catch(function () {});
    } catch (e) { scriptFontReady = Promise.resolve(); }
    return scriptFontReady;
  }

  function drawClassic(canvas, opts) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(classicImage, 0, 0, W, H);
    var NAVY = '#0D1F4B';
    ctx.fillStyle = NAVY;
    ctx.textBaseline = 'middle';

    // learner name: script, one line, centred in the 832px box at y336
    ctx.textAlign = 'center';
    fitFontSize(ctx, opts.name, '400', '"Great Vibes", cursive', 832, 108, 48);
    ctx.fillText(opts.name, 600, 336 + 54);

    // course title: one line at 54px, or two lines at ~32px between y492 and y566
    fitFontSize(ctx, opts.course, '700', 'Fraunces, Georgia, serif', 832, 54, 40);
    if (ctx.measureText(opts.course).width <= 832) {
      ctx.fillText(opts.course, 600, 497 + 27);
    } else {
      var two = fitFontSize(ctx, opts.course, '700', 'Fraunces, Georgia, serif', 832 * 2, 32, 22);
      var words = opts.course.split(' '), l1 = '', i = 0;
      for (; i < words.length; i++) {
        var t = (l1 ? l1 + ' ' : '') + words[i];
        if (ctx.measureText(t).width > 832 && l1) break;
        l1 = t;
      }
      var l2 = words.slice(i).join(' ');
      var lh = Math.round(two * 1.1);
      var mid = (492 + 566) / 2;
      ctx.fillText(l1, 600, mid - lh / 2);
      ctx.fillText(l2, 600, mid + lh / 2);
    }

    // issue date and certificate ID
    ctx.textAlign = 'left';
    fitFontSize(ctx, opts.date, '400', 'Fraunces, Georgia, serif', 260, 21, 14);
    ctx.fillText(opts.date, 196, 656);
    fitFontSize(ctx, opts.id, '700', '"JetBrains Mono", monospace', 150, 20, 13);
    ctx.fillText(opts.id, 922, 656);
    ctx.textBaseline = 'alphabetic';

    if (opts.verifyUrl) drawQrCells(ctx, opts.verifyUrl, 792, 612, 104, NAVY, '#FFFFFF');
  }

  function drawQrCells(ctx, text, x, y, size, dark, light) {
    if (typeof qrcode !== 'function') return;
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var cell = size / n;
    ctx.fillStyle = light;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = dark;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x + c * cell), Math.floor(y + r * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  function storeKey(courseId) { return 'gx_course_' + courseId; }

  // Progress = the 1-second slots of the video that were really played,
  // kept as merged [start, end) ranges so it stays small in localStorage.
  function loadProgress(courseId) {
    try {
      var raw = JSON.parse(localStorage.getItem(storeKey(courseId)) || 'null');
      if (raw && raw.v === STORE_V && Array.isArray(raw.ranges)) return raw;
    } catch (e) {}
    return { v: STORE_V, duration: 0, ranges: [] };
  }

  function saveProgress(courseId, data) {
    try { localStorage.setItem(storeKey(courseId), JSON.stringify(data)); } catch (e) {}
  }

  function addRange(progress, a, b) {
    if (!(b > a)) return;
    var r = progress.ranges.concat([[a, b]]).sort(function (x, y) { return x[0] - y[0]; });
    var out = [];
    for (var i = 0; i < r.length; i++) {
      var last = out[out.length - 1];
      if (last && r[i][0] <= last[1]) last[1] = Math.max(last[1], r[i][1]);
      else out.push([r[i][0], r[i][1]]);
    }
    progress.ranges = out;
  }

  function watchedSeconds(progress) {
    var n = 0;
    for (var i = 0; i < progress.ranges.length; i++) n += progress.ranges[i][1] - progress.ranges[i][0];
    return n;
  }

  // First second that has not been watched yet: the furthest point the
  // learner may jump to.
  function frontier(progress) {
    var f = 0;
    for (var i = 0; i < progress.ranges.length; i++) {
      if (progress.ranges[i][0] <= f + 1) f = Math.max(f, progress.ranges[i][1]); else break;
    }
    return f;
  }

  function pct(progress) {
    if (!progress.duration) return 0;
    return Math.min(1, watchedSeconds(progress) / Math.max(1, Math.floor(progress.duration) - END_SLACK));
  }

  function isComplete(progress) {
    return !!progress.duration && watchedSeconds(progress) >= Math.floor(progress.duration) - END_SLACK;
  }

  function fmtPct(p) { return Math.round(p * 100) + '%'; }


  // Shrinks a font size (in 1px steps) until `text` fits within maxWidth at
  // the given weight/family, down to minSize. Leaves ctx.font set to the
  // chosen size/weight/family and returns that size. Used so long learner
  // names / course titles never overflow their column.
  function fitFontSize(ctx, text, weight, family, maxWidth, startSize, minSize) {
    var size = startSize;
    while (size > minSize) {
      ctx.font = weight + ' ' + size + 'px ' + family;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 1;
    }
    ctx.font = weight + ' ' + size + 'px ' + family;
    return size;
  }

  function drawCertificate(canvas, opts) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;

    if (bgImageLoaded) {
      ctx.drawImage(bgImage, 0, 0, W, H);
    } else {
      // Fallback if the background art hasn't finished loading (or failed) —
      // keeps certificate generation working even then.
      var bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#0B1220');
      bgGrad.addColorStop(1, '#070B14');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(243,159,27,.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, W - 56, H - 56);
    }

    // The background art has the robot mascot on the left third and a gold
    // medal icon in the bottom-right — all text sits in the clear column to
    // the right of the robot, using the horizontal line as the name's
    // signature line, and stays above/beside the medal.
    var colX = 815;       // text column center
    var colLeft = 500;    // don't cross into the robot
    var colRight = 1150;  // stay inside the frame

    ctx.textAlign = 'center';

    // wordmark — measured piece by piece so the stylized orange "X" always
    // lands exactly on the X in GROWX, regardless of font size/column.
    ctx.font = '700 26px Sora, sans-serif';
    var wmFull = ctx.measureText('GROWX TECH IT').width;
    var wmStart = colX - wmFull / 2;
    var wmBefore = 'GROW', wmAfter = ' TECH IT';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#EAF0FA';
    ctx.fillText(wmBefore, wmStart, 96);
    var wmBeforeW = ctx.measureText(wmBefore).width;
    ctx.fillStyle = '#F39F1B';
    ctx.fillText('X', wmStart + wmBeforeW, 96);
    var wmXW = ctx.measureText('X').width;
    ctx.fillStyle = '#EAF0FA';
    ctx.fillText(wmAfter, wmStart + wmBeforeW + wmXW, 96);
    ctx.textAlign = 'center';

    ctx.fillStyle = '#C9D2E3';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('FREE COURSE PROGRAM', colX, 122);

    ctx.fillStyle = '#EAF0FA';
    ctx.font = '400 20px "JetBrains Mono", monospace';
    ctx.fillText('Certificate of Completion', colX, 178);

    // tagline lives in the clear gap above "This certifies that" — the old
    // spot (bottom-right, near y=665) overlapped the gold medal artwork.
    ctx.fillStyle = '#C9D2E3';
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillText('a free program by Growx Tech IT · growxtech-it.us', colX, 212);

    ctx.fillStyle = '#C9D2E3';
    ctx.font = '400 15px Sora, sans-serif';
    ctx.fillText('This certifies that', colX, 350);

    // name sits just above the art's own signature line. The line is baked
    // into the background image, not drawn by us, and it is NOT centered on
    // colX — measured directly from cert-bg.jpg it runs from x=468 to x=993
    // (center ~730, width ~525) — so the name is centered and width-fit
    // against those exact bounds rather than the general text column, or
    // long names overflow past the line's right end.
    ctx.fillStyle = '#F5C36B';
    var sigLineCenterX = 730;
    var nameMaxWidth = 495; // 525px line width, minus ~15px padding each side
    fitFontSize(ctx, opts.name, '800', 'Sora, sans-serif', nameMaxWidth, 40, 20);
    ctx.fillText(opts.name, sigLineCenterX, 445);

    ctx.fillStyle = '#C9D2E3';
    ctx.font = '400 15px Sora, sans-serif';
    ctx.fillText('has successfully completed', colX, 515);

    // course title prefers a single line, auto-shrinking to fit; only falls
    // back to a 2-line wrap (at the smallest size) if it still doesn't fit —
    // which keeps it from colliding with "has successfully completed" above.
    ctx.fillStyle = '#EAF0FA';
    var titleMaxWidth = colRight - colLeft - 60;
    var titleSize = fitFontSize(ctx, opts.course, '700', 'Sora, sans-serif', titleMaxWidth, 24, 16);
    if (ctx.measureText(opts.course).width <= titleMaxWidth) {
      ctx.fillText(opts.course, colX, 550);
    } else {
      wrapText(ctx, opts.course, colX, 558, titleMaxWidth, titleSize + 8);
    }

    // footer row: date / id / verify — kept clear of the medal (bottom right)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#C9D2E3';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('ISSUED', colLeft, H - 56);
    ctx.fillStyle = '#EAF0FA';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText(opts.date, colLeft, H - 36);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#C9D2E3';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('CERTIFICATE ID', colX, H - 56);
    ctx.fillStyle = '#EAF0FA';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText(opts.id, colX, H - 36);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#C9D2E3';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('VERIFY', colRight, H - 56);
    ctx.fillStyle = '#4FD8FF';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('growxtech-it.us/verify', colRight, H - 36);

    if (opts.verifyUrl) drawQr(ctx, opts.verifyUrl, 44, H - 208, 132);
  }

  // QR code (assets/qrcode.js, MIT) on a white tile, bottom-left, pointing to
  // the /verify page for this certificate's ID.
  function drawQr(ctx, text, x, y, size) {
    if (typeof qrcode !== 'function') return;
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var pad = 10;
    var cell = Math.floor((size - pad * 2) / n);
    var inner = cell * n;
    var box = inner + pad * 2;
    ctx.fillStyle = '#FFFFFF';
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, box, box, 10); ctx.fill(); } else ctx.fillRect(x, y, box, box);
    ctx.fillStyle = '#0B1640';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell, cell);
      }
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAF0FA';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('SCAN TO VERIFY', x + box / 2, y + box + 18);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = text.split(' ');
    var line = '';
    var lines = [];
    for (var n = 0; n < words.length; n++) {
      var test = line + words[n] + ' ';
      if (ctx.measureText(test).width > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line);
    var startY = y - ((lines.length - 1) * lineHeight) / 2;
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].trim(), x, startY + i * lineHeight);
    }
  }

  function init(course) {
    var progress = loadProgress(course.id);
    var bar = document.getElementById('gxProgressBar');
    var pctLabel = document.getElementById('gxProgressPct');
    var unlockNote = document.getElementById('gxUnlockNote');
    var certBtn = document.getElementById('gxCertBtn');
    var certForm = document.getElementById('gxCertForm');
    var certCanvas = document.getElementById('gxCertCanvas');
    var certDownload = document.getElementById('gxCertDownload');
    var certStatus = document.getElementById('gxCertStatus');

    function render() {
      var p = pct(progress);
      if (bar) bar.style.width = fmtPct(p);
      if (pctLabel) pctLabel.textContent = fmtPct(p);
      var unlocked = isComplete(progress);
      if (bar) bar.style.width = unlocked ? '100%' : fmtPct(Math.min(p, 0.99));
      if (pctLabel) pctLabel.textContent = unlocked ? '100%' : fmtPct(Math.min(p, 0.99));
      if (certBtn) certBtn.disabled = !unlocked;
      if (unlockNote) {
        unlockNote.textContent = unlocked
          ? 'Unlocked: you watched the full video. Generate your certificate below.'
          : 'Watch the full video to unlock your certificate. Every second counts, and skipping ahead is turned off until you have watched it.';
      }
    }
    render();

    var player;
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    var firstScript = document.getElementsByTagName('script')[0];
    firstScript.parentNode.insertBefore(tag, firstScript);

    var lastT = null, lastAt = 0;

    // "Start the lesson" (and a tap on the video box before the player has
    // loaded) scrolls to the video and starts it. If the YouTube player is
    // still loading, it starts as soon as it is ready.
    var wantPlay = false;
    function startLesson(e) {
      if (e) e.preventDefault();
      var box = document.getElementById('lesson');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (player && typeof player.playVideo === 'function') {
        try { player.playVideo(); } catch (err) {}
      } else {
        wantPlay = true;
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#lesson"]'), function (a) {
      a.addEventListener('click', startLesson);
    });
    var lessonBox = document.getElementById('lesson');
    if (lessonBox) {
      lessonBox.style.cursor = 'pointer';
      lessonBox.addEventListener('click', function (e) {
        if (e.target.tagName !== 'IFRAME') startLesson(e);
      });
    }

    function onReady() {
      // Resume where the learner's watched part ends, not at the end of a skip.
      var f = frontier(progress);
      if (f > 5 && !isComplete(progress)) { try { player.seekTo(Math.max(0, f - 2), true); } catch (e) {} }
      if (wantPlay) { wantPlay = false; try { player.playVideo(); } catch (e) {} }
    }

    function tick() {
      if (!player || typeof player.getCurrentTime !== 'function') return;
      var t, d, state, rate;
      try { t = player.getCurrentTime(); d = player.getDuration(); state = player.getPlayerState(); rate = player.getPlaybackRate(); } catch (e) { return; }
      if (!d) return;
      progress.duration = d;
      var now = Date.now();
      var f = frontier(progress);
      if (!isComplete(progress) && t > f + 2) {
        // Jumped past the unwatched part: send them back to where it starts.
        try { player.seekTo(f, true); } catch (e) {}
        lastT = f; lastAt = now;
        return;
      }
      if (state === YT.PlayerState.PLAYING && lastT !== null) {
        var wall = (now - lastAt) / 1000;
        var moved = t - lastT;
        // Count only real playback: forward, and no faster than the clock
        // (rate is capped at 1x below), with a little slack for timer jitter.
        if (moved > 0 && moved <= wall * Math.min(rate || 1, 1) + 0.75) {
          addRange(progress, Math.floor(lastT), Math.ceil(t));
          saveProgress(course.id, progress);
        }
      }
      lastT = t; lastAt = now;
      render();
    }

    window.onYouTubeIframeAPIReady = function () {
      player = new YT.Player('gxPlayer', {
        videoId: course.youtubeId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onReady: onReady,
          onPlaybackRateChange: function (e) {
            if (e.data > 1 && !isComplete(progress)) { try { player.setPlaybackRate(1); } catch (err) {} }
          },
          onStateChange: function (e) {
            if (e.data === YT.PlayerState.PLAYING) {
              lastT = null;
              window.gxPollTimer = window.gxPollTimer || setInterval(tick, 500);
            }
            if (e.data === YT.PlayerState.ENDED) tick();
          }
        }
      });
    };

    if (certBtn) {
      certBtn.addEventListener('click', function () {
        if (!isComplete(progress)) { render(); return; }
        certBtn.hidden = true;
        if (certForm) certForm.hidden = false;
      });
    }

    var PHONE_RE = /^[+()\-\s\d]{7,20}$/;

    // A custom validity message sticks until JS clears it, including across
    // separate submit attempts, so without this a first bad phone number
    // would silently block every later attempt even after it's corrected
    // (the browser would refuse to fire the 'submit' event at all).
    var certPhoneEl = document.getElementById('gxCertPhone');
    if (certPhoneEl) {
      certPhoneEl.addEventListener('input', function () { certPhoneEl.setCustomValidity(''); });
    }

    if (certForm) {
      certForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!isComplete(progress)) { certForm.hidden = true; if (certBtn) certBtn.hidden = false; render(); return; }
        var name = document.getElementById('gxCertName').value.trim();
        var email = document.getElementById('gxCertEmail').value.trim();
        var phoneEl = document.getElementById('gxCertPhone');
        var phone = phoneEl ? phoneEl.value.trim() : '';
        var hpEl = document.getElementById('gxCertHp');
        var hp = hpEl ? hpEl.value : '';
        if (!name || !email) return;
        if (phoneEl) phoneEl.setCustomValidity('');
        if (!phone || !PHONE_RE.test(phone)) {
          if (phoneEl) { phoneEl.focus(); phoneEl.setCustomValidity('Enter a phone number with country code, like +1 555 123 4567.'); phoneEl.reportValidity(); }
          return;
        }

        var submitBtn = certForm.querySelector('button[type=submit]');
        var issueErr = document.getElementById('gxCertErr');
        if (!issueErr) {
          issueErr = document.createElement('p');
          issueErr.id = 'gxCertErr'; issueErr.setAttribute('role', 'alert');
          issueErr.style.cssText = 'margin: 0; color: #B42318; font-weight: 600';
          certForm.appendChild(issueErr);
        }
        issueErr.textContent = '';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Issuing…'; }

        // Send the lead first, so a learner's details reach Growx even if the
        // certificate step below fails.
        if (window.GX && GX.submitLead) {
          GX.submitLead({
            type: 'course-certificate',
            name: name,
            email: email,
            phone: phone,
            target: course.title,
            note: 'Completed free course "' + course.title + '" and asked for the certificate',
            _hp: hp
          });
        }

        var issued = null;
        // The certificate ID is issued and recorded by the server, so anyone
        // can check it later at /verify.
        fetch(ISSUE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name, courseId: course.id, company: hp })
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (!res || !res.ok || !res.id) throw new Error('issue');
          var parts = String(res.date || '').split('-');
          var date = parts.length === 3
            ? new Date(+parts[0], +parts[1] - 1, +parts[2]).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
            : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
          issued = { id: res.id, name: res.name || name, date: date };
          if (classicLoaded) { loadScriptFont().then(finishCertificate, finishCertificate); }
          else if (bgImageLoaded || bgImageFailed) finishCertificate();
          else {
            var settled = false;
            var proceed = function () { if (settled) return; settled = true; finishCertificate(); };
            bgImage.addEventListener('load', proceed);
            bgImage.addEventListener('error', proceed);
            setTimeout(proceed, 1500);
          }
        }).catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Generate certificate'; }
          issueErr.textContent = 'We could not issue your certificate just now. Please check your connection and try again.';
        });

        function finishCertificate() {
          var id = issued.id;
          var certOpts = { name: issued.name, course: course.title, date: issued.date, id: id,
            verifyUrl: 'https://growxtech-it.us/verify?id=' + encodeURIComponent(id) };
          if (classicLoaded) drawClassic(certCanvas, certOpts); else drawCertificate(certCanvas, certOpts);

          certForm.hidden = true;
          certCanvas.hidden = false;
          if (certDownload) {
            certDownload.hidden = false;
            certDownload.addEventListener('click', function () {
              var url = certCanvas.toDataURL('image/png');
              var a = document.createElement('a');
              a.href = url;
              a.download = 'growx-certificate-' + course.id + '.png';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
            });
          }
          if (certStatus) certStatus.hidden = false;
        }

      });
    }
  }

  return { init: init, _test: { addRange: addRange, frontier: frontier, watchedSeconds: watchedSeconds, isComplete: isComplete, pct: pct } };
})();
