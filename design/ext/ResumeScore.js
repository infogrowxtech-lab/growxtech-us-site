/* ResumeScore: real scoring with the site's engine (assets/resume-score.js). */
(function () {
  var base = Component.prototype.renderVals;
  var EXAMPLE = [
    { ok: true, text: 'Contact details found at the top' },
    { ok: true, text: 'Length: 2 pages' },
    { ok: true, text: 'Experience, Education and Skills are readable' },
    { ok: false, text: 'Only 3 bullets include numbers. Add results.' },
    { ok: false, text: 'Missing keywords: CI/CD, REST APIs' }
  ];
  function note(n) {
    return { text: n.text, mark: n.ok ? '✓' : '!', bg: n.ok ? '#D5F0E2' : '#FDE2BC', fg: n.ok ? '#157A52' : '#9A5800' };
  }

  Component.prototype.pageMount = function () {
    var self = this;
    // Text pasted on the home page ("Check my resume") arrives here.
    try {
      var pasted = sessionStorage.getItem('gx_pasted_resume');
      if (pasted) {
        sessionStorage.removeItem('gx_pasted_resume');
        setTimeout(function () { self.scoreLines(pasted.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean), 'your pasted resume'); }, 300);
      }
    } catch (e) {}
    var drop = document.querySelector('label[for="rs-file"]');
    if (drop) {
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.style.borderColor = '#F39F1B'; });
      drop.addEventListener('dragleave', function () { drop.style.borderColor = ''; });
      drop.addEventListener('drop', function (e) {
        e.preventDefault(); drop.style.borderColor = '';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) self.handleFile(e.dataTransfer.files[0]);
      });
    }
  };

  Component.prototype.status = function (msg, isError) {
    this.setState({ file: msg, fileError: !!isError });
  };

  Component.prototype.scoreLines = function (lines, label) {
    var E = window.GXResumeScore;
    if (!E) { this.status('The scorer did not load. Please refresh the page and try again.', true); return; }
    if (lines.join('').trim().length < 40) {
      this.status('We could not read enough text. If it is a scanned image, export a text-based PDF instead (Word, Google Docs, or LinkedIn "Save to PDF").', true);
      return;
    }
    var mode = this.state.mode;
    var result = mode === 'linkedin' ? E.scoreLinkedin(lines) : E.scoreResume(lines);
    var score = E.overallFrom(result.sections);
    var v = E.verdictFor(score);
    var notes = [];
    result.sections.forEach(function (s) { s.notes.forEach(function (n) { notes.push(n); }); });
    notes.sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); });
    this.setState({ result: { score: score, head: v.h, sub: v.s, notes: notes, mode: mode }, file: 'Scored: ' + label, fileError: false }, function () {
      var el = document.getElementById('rs-result');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  Component.prototype.handleFile = function (file) {
    var self = this;
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) { this.status('Please upload a PDF file.', true); return; }
    if (file.size > 15 * 1024 * 1024) { this.status('That file is larger than 15MB. Please upload a standard resume or LinkedIn PDF export.', true); return; }
    if (!window.pdfjsLib || !window.GXResumeScore) { this.status('The PDF reader did not load. Please refresh the page and try again.', true); return; }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    this.status('Reading ' + file.name + ' in your browser...', false);
    var reader = new FileReader();
    reader.onload = function () {
      GXResumeScore.extractLines(reader.result).then(function (data) {
        self.scoreLines(data.lines, file.name);
      }).catch(function () {
        self.status('Something went wrong reading that PDF. Please try a different export of the file.', true);
      });
    };
    reader.onerror = function () { self.status('Could not read that file. Please try again.', true); };
    reader.readAsArrayBuffer(file);
  };

  Component.prototype.renderVals = function () {
    var self = this;
    var out = base.call(this);
    var st = this.state;
    out.fileName = st.file || '';
    out.fileColor = st.fileError ? '#B4231A' : '#157A52';
    out.onFile = function (e) {
      var f = e.target.files && e.target.files[0];
      self.handleFile(f);
      e.target.value = '';
    };
    var r = st.result;
    var score = r ? r.score : 82;
    out.rScore = score;
    out.rDeg = Math.round(score * 3.6) + 'deg';
    out.rColor = !r || score >= 65 ? '#F39F1B' : score >= 40 ? '#E0A33A' : '#B4231A';
    out.rLabel = r ? (r.mode === 'linkedin' ? 'YOUR LINKEDIN SCORE' : 'YOUR RESUME SCORE') : 'EXAMPLE RESULT';
    out.rHead = r ? r.head : 'Here is what you get back';
    out.rSub = r ? r.sub : 'A score out of 100, plus specific fixes. This is an example, so you can see the shape of it before you upload.';
    out.rNotes = (r ? r.notes : EXAMPLE).map(note);
    out.reviewNote = st.reviewNote || '';
    out.reviewColor = st.reviewError ? '#B4231A' : '#157A52';
    out.review = function () {
      var input = document.getElementById('rs-email');
      var email = input ? input.value.trim() : '';
      if (!window.GX || !GX.validEmail(email)) { self.setState({ reviewNote: 'Please enter a valid email address.', reviewError: true }); return; }
      if (GX.submitLead) {
        GX.submitLead({ type: 'resume_linkedin_score_followup', email: email, mode: r ? r.mode : st.mode, overall_score: r ? r.score : '' });
      }
      if (input) input.value = '';
      self.setState({ reviewNote: r ? 'Got it. A real recruiter will look at your score and follow up.' : 'Got it. A recruiter will follow up. Score your PDF above so they can see it.', reviewError: false });
    };
    return out;
  };
})();
