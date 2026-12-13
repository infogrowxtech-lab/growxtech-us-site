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
    ['font-weight: 800; font-size: 17px">Request a call back</button>',
     'font-weight: 800; font-size: 17px">{{ sendLabel }}</button>\n<sc-if value="{{ error }}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; color: #B4231A; font-weight: 600">{{ error }}</p></sc-if>']
  ],
  'Jobs.dc.html': [
    ['<p style="margin: 0; font-size: 14px; color: #5B6483; background: #F3ECDF; border-radius: 12px; padding: 10px 14px">Preview rows. On the live site this list loads real openings every day.</p>',
     '<div style="display: flex; flex-direction: column; gap: 8px"><label for="j-search" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Search jobs</label><input id="j-search" type="search" class="gx-field" onInput="{{ onSearch }}" placeholder="Search title, company or skill (e.g. Java, React, Data)" style="width: 100%"><p role="status" style="margin: 0; font-size: 14px; color: #5B6483; background: #F3ECDF; border-radius: 12px; padding: 10px 14px">{{ jobsNote }}</p></div>'],
    ['<span style="color: #3A4468; font-size: 15px">{{ r.loc }} &#183; {{ r.type }}</span>',
     '<span style="color: #3A4468; font-size: 15px">{{ r.company }} &#183; {{ r.loc }}</span>'],
    ['<a href="Contact.dc.html" class="gx-btn gx-jobbtn" style="background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 11px 18px; font-weight: 700; text-decoration: none; text-align: center; white-space: nowrap">Apply with a recruiter</a>',
     '<a href="{{ r.url }}" target="_blank" rel="noopener nofollow" onClick="{{ r.apply }}" class="gx-btn gx-jobbtn" style="background: #0B1640; color: #FFFFFF; border-radius: 12px; padding: 11px 18px; font-weight: 700; text-decoration: none; text-align: center; white-space: nowrap">Apply with a recruiter</a>']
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
    ['<a href="BlogPost.dc.html" class="gx-lift gx-2col"', '<a href="/{{ top.slug }}" class="gx-lift gx-2col"'],
    ['<a href="BlogPost.dc.html" class="gx-lift" style="text-decoration: none; background: #FFFFFF;', '<a href="/{{ p.slug }}" class="gx-lift" style="text-decoration: none; background: #FFFFFF;']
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
