/* Markup changes applied to the design files at build time, to connect the
   design's mock controls to the site's real tools. Each [from, to] must match
   exactly once, so a design update that moves things fails loudly. */
'use strict';

const RS_TICK = '<span style="width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; margin-top: 2px; display: grid; place-items: center; font-size: 13px; font-weight: 800; background: #D5F0E2; color: #157A52">&#10003;</span>';

module.exports = {
  'Main.dc.html': [
    ['<button type="button" class="gx-btn" style="background: #F39F1B; color: #0B1640; border: 0; font: inherit; font-weight: 700; padding: 14px 20px; border-radius: 14px; cursor: pointer">Ask Charlie</button>',
     '<button type="button" data-open-chat class="gx-btn" style="background: #F39F1B; color: #0B1640; border: 0; font: inherit; font-weight: 700; padding: 14px 20px; border-radius: 14px; cursor: pointer">Ask Charlie</button>'],
    ['<button type="button" class="gx-btn" style="align-self: flex-start; background: #F39F1B; color: #0B1640; border: 0; font: inherit; font-weight: 700; padding: 12px 18px; border-radius: 12px; cursor: pointer">Check my resume</button>',
     '<button type="button" onClick="{{ checkPasted }}" class="gx-btn" style="align-self: flex-start; background: #F39F1B; color: #0B1640; border: 0; font: inherit; font-weight: 700; padding: 12px 18px; border-radius: 12px; cursor: pointer">Check my resume</button>']
  ],
  'Contact.dc.html': [
    ['<div style="display: flex; flex-direction: column; gap: 6px"><label for="c-phone" style="font-weight: 600">Phone or WhatsApp</label><input id="c-phone" type="tel" class="gx-field" autocomplete="tel" placeholder="+1 555 123 4567"></div>',
     '<div class="gx-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px"><div style="display: flex; flex-direction: column; gap: 6px"><label for="c-phone" style="font-weight: 600">Phone</label><input id="c-phone" type="tel" class="gx-field" autocomplete="tel" placeholder="+1 555 123 4567"></div>' +
     '<div style="display: flex; flex-direction: column; gap: 6px"><label for="c-wa" style="font-weight: 600">WhatsApp <span style="font-weight: 400; color: #5B6483">(optional, if different)</span></label><input id="c-wa" type="tel" class="gx-field" placeholder="+1 555 123 4567"></div></div>'],
    ['<div style="display: flex; flex-direction: column; gap: 6px"><label for="c-time" style="font-weight: 600">Best time to reach you</label><select id="c-time" class="gx-field"><option>Morning (9 AM to 12 PM)</option><option>Afternoon (12 PM to 4 PM)</option><option>Evening (4 PM to 8 PM)</option></select></div>',
     '<div class="gx-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px"><div style="display: flex; flex-direction: column; gap: 6px"><label for="c-time" style="font-weight: 600">Best time to reach you</label><select id="c-time" class="gx-field"><option>Morning (9 AM to 12 PM)</option><option>Afternoon (12 PM to 4 PM)</option><option>Evening (4 PM to 8 PM)</option></select></div>' +
     '<div style="display: flex; flex-direction: column; gap: 6px"><label for="c-tz" style="font-weight: 600">Your time zone</label><select id="c-tz" class="gx-field"><option>US Eastern (ET)</option><option>US Central (CT)</option><option>US Mountain (MT)</option><option>US Pacific (PT)</option><option>Alaska / Hawaii</option><option>Canada Eastern (ET)</option><option>Canada Pacific (PT)</option><option>Australia Eastern (AET)</option><option>Australia Western (AWT)</option><option>India (IST)</option><option>Other</option></select></div></div>'],
    ['placeholder="Visa status, target roles, questions..."></textarea></div>',
     'placeholder="Visa status, target roles, questions..."></textarea></div>\n' +
     '<div style="display: flex; flex-direction: column; gap: 6px"><label for="c-resume" style="font-weight: 600">Your resume <span style="font-weight: 400; color: #5B6483">(optional, PDF or Word, up to 8 MB)</span></label><input id="c-resume" type="file" class="gx-field" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div>\n' +
     '<label for="c-consent" style="display: flex; gap: 10px; align-items: flex-start; font-size: 15px; color: #3A4468; cursor: pointer"><input id="c-consent" type="checkbox" style="width: 20px; height: 20px; margin-top: 2px; accent-color: #0B1640; flex-shrink: 0"><span>I agree that Growx Tech IT may contact me by phone, text and WhatsApp about my request. See our <a href="/privacy-policy">privacy policy</a>.</span></label>'],
    ['font-weight: 800; font-size: 17px">Request a call back</button>',
     'font-weight: 800; font-size: 17px">{{ sendLabel }}</button>\n<sc-if value="{{ error }}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; color: #B4231A; font-weight: 600">{{ error }}</p></sc-if>']
  ],
  'Jobs.dc.html': [
    ['refreshed every day. Tap apply and a recruiter for that market takes it from there.</p>', 'refreshed every day. Tap View job to open the original posting. Want a recruiter to help you apply? Ask Charlie or contact us.</p>'],
    ['<p style="margin: 0; font-size: 14px; color: #5B6483; background: #F3ECDF; border-radius: 12px; padding: 10px 14px">Preview rows. On the live site this list loads real openings every day.</p>',
     '<div style="display: flex; flex-direction: column; gap: 8px"><label for="j-search" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Search jobs</label><input id="j-search" type="search" class="gx-field" onInput="{{ onSearch }}" placeholder="Search title, company or skill (e.g. Java, React, Data)" style="width: 100%"><div role="group" aria-label="More filters" style="display: flex; gap: 8px; flex-wrap: wrap"><sc-if value="{{ entryShow }}" hint-placeholder-val="{{ false }}"><button type="button" aria-pressed="{{ entryOn }}" onClick="{{ entryToggle }}" class="gx-chip" style="cursor: pointer; border-radius: 999px; padding: 8px 16px; font-weight: 700; font-size: 14px; border: 1.5px solid {{ entryBorder }}; background: {{ entryBg }}; color: #0B1640">Entry level</button></sc-if><sc-if value="{{ visaShow }}" hint-placeholder-val="{{ false }}"><button type="button" aria-pressed="{{ visaOn }}" onClick="{{ visaToggle }}" class="gx-chip" style="cursor: pointer; border-radius: 999px; padding: 8px 16px; font-weight: 700; font-size: 14px; border: 1.5px solid {{ visaBorder }}; background: {{ visaBg }}; color: #0B1640">Visa friendly</button></sc-if></div><p role="status" style="margin: 0; font-size: 14px; color: #5B6483; background: #F3ECDF; border-radius: 12px; padding: 10px 14px">{{ jobsNote }}</p></div>'],
    ['<span style="color: #3A4468; font-size: 15px">{{ r.loc }} &#183; {{ r.type }}</span>',
     '<span style="color: #3A4468; font-size: 15px">{{ r.company }} &#183; {{ r.loc }}</span>'],
    ['<a href="Contact.dc.html" class="gx-btn gx-jobbtn" style="background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 11px 18px; font-weight: 700; text-decoration: none; text-align: center; white-space: nowrap">Apply with a recruiter</a>',
     '<a href="{{ r.url }}" target="_blank" rel="noopener nofollow" onClick="{{ r.apply }}" class="gx-btn gx-jobbtn" style="background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 11px 18px; font-weight: 700; text-decoration: none; text-align: center; white-space: nowrap">View job</a>']
  ],
  'Courses.dc.html': [
    ['<a href="CourseResumeWriting.dc.html" class="gx-lift" style="text-decoration: none; background: #FFFFFF;',
     '<a href="/{{ it.slug }}" class="gx-lift" style="text-decoration: none; background: #FFFFFF;'],
    ['<div style="height: 86px; background: {{ it.bg }}; position: relative; overflow: hidden"><div aria-hidden="true" style="position: absolute; right: -30px; top: -30px; width: 110px; height: 110px; border-radius: 50%; border: 20px solid rgba(255,255,255,.55)"></div><span style="position: absolute; left: 16px; bottom: 12px; font-family: \'JetBrains Mono\', monospace; font-size: 11px; letter-spacing: .08em; background: #FFFFFF; border-radius: 999px; padding: 4px 9px">{{ it.cat }}</span></div>',
     '<div style="height: 86px; background: {{ it.bg }}; position: relative; overflow: hidden"><sc-if value="{{ it.img }}" hint-placeholder-val="{{ true }}"><img src="{{ it.img }}" alt="" loading="lazy" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"></sc-if><span style="position: absolute; left: 16px; bottom: 12px; font-family: \'JetBrains Mono\', monospace; font-size: 11px; letter-spacing: .08em; background: #FFFFFF; border-radius: 999px; padding: 4px 9px">{{ it.cat }}</span></div>'],
    ['<span style="margin-top: auto; font-size: 13.5px; color: #5B6483">About 30 min &#183; Certificate</span>',
     '<span style="margin-top: auto; font-size: 13.5px; color: #5B6483">{{ it.time }} &#183; Certificate</span>']
  ],
  'Blog.dc.html': [
    ['<a href="BlogPost.dc.html" class="gx-lift gx-2col"',
     '<a href="/{{ top.slug }}" class="gx-lift gx-2col"'],
    ['<a href="BlogPost.dc.html" class="gx-lift" style="text-decoration: none; background: #FFFFFF;',
     '<a href="/{{ p.slug }}" class="gx-lift" style="text-decoration: none; background: #FFFFFF;'],
    ['border-radius: 22px; padding: 20px; display: flex; flex-direction: column; gap: 12px; min-height: 200px">\n<span style="align-self: flex-start; font-family: \'JetBrains Mono\', monospace; font-size: 11px; letter-spacing: .08em; background: {{ p.bg }}; border-radius: 999px; padding: 4px 10px">{{ p.catUp }}</span>\n<b style="font-size: 18px; line-height: 1.3">{{ p.title }}</b>',
     'border-radius: 22px; padding: 20px; display: flex; flex-direction: column; gap: 10px; min-height: 200px; overflow: hidden">\n<div class="gx-cover" style="margin: -20px -20px 6px"><img src="{{ p.cover }}" alt="{{ p.alt }}" loading="lazy" decoding="async" width="1200" height="675"></div>\n<span class="gx-kicker">{{ p.catUp }}</span>\n<b style="font-size: 18px; line-height: 1.3">{{ p.title }}</b>\n<span class="gx-excerpt">{{ p.excerpt }}</span>'],
    ['<div aria-hidden="true" class="gx-hide-sm" style="background: {{ top.bg }}; position: relative; min-height: 260px; overflow: hidden"><div class="gx-float" style="position: absolute; right: -60px; top: -60px; width: 260px; height: 260px; border-radius: 50%; border: 44px solid rgba(255,255,255,.55)"></div><span style="position: absolute; left: 28px; bottom: 18px; font-family: \'Fraunces\', serif; font-weight: 800; font-size: 120px; line-height: 1; opacity: .9">&#8220;</span></div>',
     '<div class="gx-cover gx-cover-top"><img src="{{ top.cover }}" alt="{{ top.alt }}" decoding="async" width="1200" height="675"></div>'],
    ['<span style="align-self: flex-start; font-family: \'JetBrains Mono\', monospace; font-size: 12px; letter-spacing: .08em; background: {{ top.bg }}; border-radius: 999px; padding: 5px 11px">LATEST &#183; {{ top.catUp }}</span>\n<b style="font-family: \'Fraunces\', serif; font-size: clamp(26px, 3vw, 38px); line-height: 1.08">{{ top.title }}</b>',
     '<span class="gx-kicker">LATEST &#183; {{ top.catUp }}</span>\n<b style="font-family: \'Fraunces\', serif; font-size: clamp(26px, 3vw, 38px); line-height: 1.08">{{ top.title }}</b>\n<span class="gx-excerpt" style="font-size: 16px">{{ top.excerpt }}</span>']
  ],
  'ResumeScore.dc.html': [
    ['<input id="rs-file" type="file" accept="application/pdf" onChange="{{ onFile }}"',
     '<input id="rs-file" type="file" accept="application/pdf,.pdf" onChange="{{ onFile }}"'],
    ['<span style="font-size: 14px; font-weight: 700; color: #157A52">{{ fileName }}</span>',
     '<span role="status" style="font-size: 14px; font-weight: 700; color: {{ fileColor }}">{{ fileName }}</span>'],
    ['<div class="gx-rev gx-2col" style="display: grid; grid-template-columns: 0.7fr 1.3fr; gap: 0; background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 32px; overflow: hidden">',
     '<div id="rs-result" class="gx-rev gx-2col" style="display: grid; grid-template-columns: 0.7fr 1.3fr; gap: 0; background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 32px; overflow: hidden; scroll-margin-top: 90px">'],
    ['EXAMPLE RESULT</span>', '{{ rLabel }}</span>'],
    ['<div role="img" aria-label="Score 82 out of 100" style="width: 170px; height: 170px; border-radius: 50%; background: conic-gradient(#F39F1B 295deg, #FFFFFF 0);',
     '<div role="img" aria-label="Score {{ rScore }} out of 100" style="width: 170px; height: 170px; border-radius: 50%; background: conic-gradient({{ rColor }} {{ rDeg }}, #FFFFFF 0);'],
    ['<b style="font-family: \'Fraunces\', serif; font-size: 54px; line-height: 1; display: block">82</b>',
     '<b style="font-family: \'Fraunces\', serif; font-size: 54px; line-height: 1; display: block">{{ rScore }}</b>'],
    ['<h3 style="margin: 0; font-family: \'Fraunces\', serif; font-weight: 800; font-size: 28px">Here is what you get back</h3>\n<p style="margin: 0; color: #3A4468">A score out of 100, plus specific fixes. This is an example, so you can see the shape of it before you upload.</p>',
     '<h3 style="margin: 0; font-family: \'Fraunces\', serif; font-weight: 800; font-size: 28px">{{ rHead }}</h3>\n<p style="margin: 0; color: #3A4468">{{ rSub }}</p>'],
    [/<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px"><li[\s\S]*?<\/ul>\n<\/div>\n<\/div>\n<div class="gx-rev gx-row-sm"/,
     '<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px"><sc-for list="{{ rNotes }}" as="n" hint-placeholder-count="5"><li style="display: flex; gap: 10px; align-items: flex-start"><span style="width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; margin-top: 2px; display: grid; place-items: center; font-size: 13px; font-weight: 800; background: {{ n.bg }}; color: {{ n.fg }}">{{ n.mark }}</span><span>{{ n.text }}</span></li></sc-for></ul>\n</div>\n</div>\n<div class="gx-rev gx-row-sm"'],
    ['<a href="Contact.dc.html" class="gx-btn" style="background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 13px 16px; font-weight: 700; text-decoration: none; white-space: nowrap">Review it</a></div>',
     '<button type="button" onClick="{{ review }}" class="gx-btn" style="cursor: pointer; border: 0; font: inherit; background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 13px 16px; font-weight: 700; white-space: nowrap">Review it</button></div><sc-if value="{{ reviewNote }}" hint-placeholder-val="{{ false }}"><p role="status" style="margin: 0; flex-basis: 100%; font-weight: 600; color: {{ reviewColor }}">{{ reviewNote }}</p></sc-if>']
  ]
};

module.exports.RS_TICK = RS_TICK;
