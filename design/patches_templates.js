/* Turn the template designs (one example course / city / post) into templates
   with holes for each page's own content. Same rules as patches.js. */
'use strict';

const BTN_DARK = 'background: #0B1640; color: #FBF7F1; border: 2px solid #0B1640; text-decoration: none; font-weight: 700; font-size: 16px; padding: 13px 22px; border-radius: 14px; display: inline-flex; align-items: center; gap: 9px';

module.exports = {
  'CourseResumeWriting.dc.html': [
    ['<span style="color: #0B1640; font-weight: 600">Resume Writing Fundamentals</span></nav>', '<span style="color: #0B1640; font-weight: 600">{{ c.title }}</span></nav>'],
    ['<span style="width: 8px; height: 8px; border-radius: 50%; background: #F39F1B"></span>Free course 1 of 5 &#183; About 30 min &#183; Certificate</span>',
     '<span style="width: 8px; height: 8px; border-radius: 50%; background: #F39F1B"></span>{{ c.pill }}</span>'],
    [/text-wrap: balance">Build a resume that gets past the software and read by a human\.<\/h1>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 32em">[^<]*<\/p>/,
     'text-wrap: balance">{{ c.h1 }}</h1>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 32em">{{ c.lede }}</p>'],
    ['<a href="#" class="gx-btn"', '<a href="#lesson" class="gx-btn"'],
    ['<div style="position: relative; aspect-ratio: 16 / 9; border-radius: 26px; overflow: hidden; background: linear-gradient(135deg, #FFEDB8, #FDE2BC); border: 1px solid #F3D58A">',
     '<div id="lesson" style="position: relative; aspect-ratio: 16 / 9; border-radius: 26px; overflow: hidden; background: linear-gradient(135deg, #FFEDB8, #FDE2BC); border: 1px solid #F3D58A; scroll-margin-top: 90px">'],
    ['max-width: 12em">Resume Writing Fundamentals</b></div>', 'max-width: 12em">{{ c.title }}</b></div>'],
    [/<button type="button" aria-label="Play the lesson video"[\s\S]*?<\/button>\n<\/div>/,
     '<span aria-hidden="true" class="gx-pulse" style="position: absolute; left: 50%; top: 58%; transform: translate(-50%, -50%); width: 78px; height: 78px; border-radius: 50%; background: #0B1640; display: grid; place-items: center"><svg width="28" height="28" viewBox="0 0 24 24" fill="#FBF7F1" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg></span>\n<div class="gx-player"><div id="gxPlayer"></div></div>\n</div>'],
    ['<div style="width: 0%; height: 100%; background: #F39F1B"></div></div><span style="font-family: \'JetBrains Mono\', monospace; font-size: 13px">0%</span></div>',
     '<div id="gxProgressBar" style="width: 0%; height: 100%; background: #F39F1B; transition: width .4s ease"></div></div><span id="gxProgressPct" style="font-family: \'JetBrains Mono\', monospace; font-size: 13px">0%</span></div>'],
    ['<a href="https://www.youtube.com/" style="font-size: 14px; color: #3A4468">Prefer to watch on YouTube directly?</a>',
     '<a href="https://www.youtube.com/watch?v={{ c.youtube_id }}" target="_blank" rel="noopener" style="font-size: 14px; color: #3A4468">Prefer to watch on YouTube directly?</a>'],
    ['text-wrap: balance">Four things you can use today</h2>', 'text-wrap: balance">{{ c.outcomesHead }}</h2>'],
    [/<div class="gx-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px"><div class="gx-rev"[\s\S]*?<\/span><\/div><\/div>\n<div class="gx-rev gx-row-sm"/,
     '<div class="gx-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px"><sc-for list="{{ c.outcomes }}" as="o"><div class="gx-rev" style="display: flex; gap: 14px; align-items: flex-start; background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 20px; padding: 20px"><span style="width: 36px; height: 36px; border-radius: 10px; background: #D5F0E2; display: grid; place-items: center; font-family: \'Fraunces\', serif; font-weight: 800; flex-shrink: 0">{{ o.n }}</span><span style="font-weight: 600; font-size: 17px">{{ o.text }}</span></div></sc-for></div>\n<div class="gx-rev gx-row-sm"'],
    ['<div class="gx-rev gx-row-sm" style="display: flex; gap: 28px; align-items: center; justify-content: space-between; background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 30px; padding: 30px clamp(22px, 4vw, 40px)">',
     '<div class="gx-rev" style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 30px; padding: 30px clamp(22px, 4vw, 40px); display: flex; flex-direction: column; gap: 22px"><div class="gx-row-sm" style="display: flex; gap: 28px; align-items: center; justify-content: space-between">'],
    ['<p style="margin: 0; color: #3A4468">Watch at least 75% of the lesson to unlock your certificate. Add it to LinkedIn the same day.</p></div></div>\n<button type="button" disabled style="background: #EFE7D8; color: #5B6483; border: 0; border-radius: 14px; padding: 14px 20px; font-weight: 700; white-space: nowrap; cursor: not-allowed">Unlocks at 75%</button>\n</div>',
     '<p id="gxUnlockNote" style="margin: 0; color: #3A4468">Watch at least 75% of the lesson to unlock your certificate. Add it to LinkedIn the same day.</p></div></div>\n<button type="button" id="gxCertBtn" class="gx-certbtn" disabled>Get your free certificate</button>\n</div>\n' +
     '<form class="gx-certform" id="gxCertForm" hidden><label><span>Full name (as it should appear)</span><input type="text" id="gxCertName" class="gx-field" autocomplete="name" required></label><label><span>Email</span><input type="email" id="gxCertEmail" class="gx-field" autocomplete="email" required></label><label><span>Phone (with country code)</span><input type="tel" id="gxCertPhone" class="gx-field" autocomplete="tel" required></label><input type="text" id="gxCertHp" name="company" class="gx-hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="gx-btn">Generate certificate</button></form>\n' +
     '<canvas class="gx-certcanvas" id="gxCertCanvas" width="1200" height="848" hidden></canvas>\n<button type="button" class="gx-btn gx-certdl" id="gxCertDownload" hidden>Download certificate (PNG)</button>\n<p id="gxCertStatus" role="status" hidden style="margin: 0; color: #157A52; font-weight: 600">Certificate generated. We also sent your details to our team so a career advisor can follow up if you would like next steps.</p>\n</div>'],
    [/<div class="gx-3col" style="display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); gap: 14px"><a href="CourseResumeWriting\.dc\.html"[\s\S]*?<\/a><\/div>/,
     '<div class="gx-3col" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px"><sc-for list="{{ c.related }}" as="r"><a href="/{{ r.slug }}" class="gx-lift gx-rev" style="text-decoration: none; background: {{ r.bg }}; border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 22px; min-height: 150px"><span style="font-family: \'JetBrains Mono\', monospace; font-size: 11.5px; letter-spacing: .08em">FREE COURSE</span><b style="font-size: 19px; line-height: 1.2; margin-top: auto">{{ r.title }}</b></a></sc-for></div>'],
    [/text-wrap: balance">Want more than a certificate\? Talk to a recruiter\.<\/h2>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 34em">[^<]*<\/p>/,
     'text-wrap: balance">{{ c.cta_h2 }}</h2>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 34em">{{ c.cta_p }}</p>']
  ]
  ,
  'BlogPost.dc.html': [
    ['<a href="Blog.dc.html" style="text-decoration: none; color: #9A5800; font-weight: 700">Blog</a>', '<a href="Blog.dc.html" style="{{ p.navBlog }}">Blog</a>'],
    ['<a href="Blog.dc.html" style="color: #5B6483; text-decoration: none">Blog</a><span aria-hidden="true" style="color: #B9AE98">/</span><span style="font-weight: 600; color: #0B1640">Resume &amp; ATS</span></nav>',
     '<sc-if value="{{ p.crumbHref }}"><a href="{{ p.crumbHref }}" style="color: #5B6483; text-decoration: none">{{ p.crumbLabel }}</a><span aria-hidden="true" style="color: #B9AE98">/</span></sc-if><span style="font-weight: 600; color: #0B1640">{{ p.crumbLast }}</span></nav>'],
    ['letter-spacing: .08em; background: #D5F0E2; border-radius: 999px; padding: 5px 11px; line-height: 1.5">RESUME &amp; ATS</span>',
     'letter-spacing: .08em; background: {{ p.bg }}; border-radius: 999px; padding: 5px 11px; line-height: 1.5">{{ p.catUp }}</span>'],
    ['text-wrap: balance">What ATS Resume Screening Actually Looks For in 2026</h1>', 'text-wrap: balance">{{ p.title }}</h1>'],
    ['<span>August 29, 2026</span><span aria-hidden="true">&#183;</span><span>7 min read</span></div>', '<span>{{ p.date }}</span><span aria-hidden="true">&#183;</span><span>{{ p.read }}</span></div></sc-if>'],
    ['<div style="display: flex; gap: 14px; flex-wrap: wrap; align-items: center; font-size: 15px; color: #5B6483; line-height: 1.4">', '<sc-if value="{{ p.date }}"><div style="display: flex; gap: 14px; flex-wrap: wrap; align-items: center; font-size: 15px; color: #5B6483; line-height: 1.4">'],
    [/<p style="margin: 0">&#8220;The ATS rejected[\s\S]*?<b style="font-family: 'Fraunces', serif; font-size: 26px; line-height: 1.15">[^<]*<\/b>\n<span style="color: #3A4468">[^<]*<\/span>\n<div style="display: flex; gap: 10px; flex-wrap: wrap">.*<\/div>\n<\/div>/,
     '<sc-if value="{{ p.lede }}"><p style="margin: 0; font-size: 21px; line-height: 1.55; color: #3A4468">{{ p.lede }}</p></sc-if>\n<div class="gx-article"><sc-html value="{{ p.body }}"></sc-html></div>\n' +
     '<div style="background: #FFEDB8; border-radius: 26px; padding: 26px; display: flex; flex-direction: column; gap: 12px; color: #0B1640; line-height: 1.5">\n<b style="font-family: \'Fraunces\', serif; font-size: 26px; line-height: 1.15">{{ p.cta_h2 }}</b>\n<span style="color: #3A4468">{{ p.cta_p }}</span>\n' +
     '<div style="display: flex; gap: 10px; flex-wrap: wrap"><sc-for list="{{ p.actions }}" as="a"><a href="{{ a.href }}" data-grobo="{{ a.grobo }}" class="gx-btn" style="background: {{ a.bg }}; color: {{ a.fg }}; border: 2px solid #0B1640; text-decoration: none; font-weight: 700; font-size: 16px; padding: 13px 22px; border-radius: 14px; display: inline-flex; align-items: center; gap: 9px">{{ a.label }}</a></sc-for></div>\n</div>'],
    [/<div style="font-size: 14px; line-height: 1.6; color: #5B6483; border-top: 1px solid #ECE4D6; padding-top: 18px"><b style="color: #0B1640">Sources<\/b><ol[\s\S]*?<\/ol><\/div>/,
     '<sc-if value="{{ p.sources }}"><div class="gx-sources" style="font-size: 14px; line-height: 1.6; color: #5B6483; border-top: 1px solid #ECE4D6; padding-top: 18px"><b style="color: #0B1640">Sources</b><ol style="margin: 8px 0 0; padding-left: 20px"><sc-html value="{{ p.sources }}"></sc-html></ol></div></sc-if>'],
    ['text-wrap: balance">More on resumes and ATS</h2>', 'text-wrap: balance">{{ p.moreHead }}</h2>'],
    ['<section style="background: transparent; padding-block: 88px">', '<sc-if value="{{ p.hasRelated }}"><section style="background: transparent; padding-block: 88px">'],
    [/<div class="gx-3col" style="display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); gap: 14px"><a href="BlogPost\.dc\.html"[\s\S]*?<\/a><\/div>\n<\/div>\n<\/section>/,
     '<div class="gx-3col" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px"><sc-for list="{{ p.related }}" as="r"><a href="/{{ r.slug }}" class="gx-lift" style="text-decoration: none; background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 22px; padding: 20px; display: flex; flex-direction: column; gap: 12px; min-height: 170px"><span style="align-self: flex-start; font-family: \'JetBrains Mono\', monospace; font-size: 11px; letter-spacing: .08em; background: {{ r.bg }}; border-radius: 999px; padding: 4px 10px">{{ r.catUp }}</span><b style="font-size: 17px; line-height: 1.3">{{ r.title }}</b><span style="margin-top: auto; color: #5B6483; font-size: 14px">{{ r.date }}</span></a></sc-for></div>\n</div>\n</section></sc-if>']
  ]
  ,
  'LocationSeattle.dc.html': [
    ['<span style="color: #0B1640; font-weight: 600">Seattle, WA</span></nav>', '<span style="color: #0B1640; font-weight: 600">{{ l.place }}</span></nav>'],
    ['<span style="width: 8px; height: 8px; border-radius: 50%; background: #F39F1B"></span>Remote-friendly placement &#183; Washington</span>', '<span style="width: 8px; height: 8px; border-radius: 50%; background: #F39F1B"></span>{{ l.pill }}</span>'],
    [/text-wrap: balance">Land your next IT role in Seattle&#8217;s cloud and enterprise market\.<\/h1>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 32em">[^<]*<\/p>/,
     'text-wrap: balance">{{ l.h1 }}</h1>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 32em">{{ l.lede }}</p>'],
    ['letter-spacing: .1em">SEATTLE, WA &#183; MARKET SNAPSHOT</span>', 'letter-spacing: .1em">{{ l.placeUp }} &#183; MARKET SNAPSHOT</span>'],
    ['line-height: 1.1">Cloud, e-commerce and enterprise software</b>', 'line-height: 1.1">{{ l.snapHead }}</b>'],
    [/<div style="display: flex; flex-wrap: wrap; gap: 8px"><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px;[\s\S]*?<\/div>\n<div style="background: #FFFFFF; border-radius: 18px; padding: 14px 16px; font-size: 15px; color: #3A4468"><b style="color: #0B1640">Worth knowing:<\/b>[^<]*<\/div>/,
     '<div style="display: flex; flex-wrap: wrap; gap: 8px"><sc-for list="{{ l.employers }}" as="e"><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px; padding: 12px 16px; font-weight: 700">{{ e }}</span></sc-for></div>\n<div style="background: #FFFFFF; border-radius: 18px; padding: 14px 16px; font-size: 15px; color: #3A4468"><b style="color: #0B1640">Worth knowing:</b> {{ l.worth }}</div>'],
    ['font-size: clamp(26px, 3vw, 36px)">Studying, or just graduated, near Seattle?</h3>', 'font-size: clamp(26px, 3vw, 36px)">{{ l.studyHead }}</h3>'],
    [/<div style="display: flex; flex-wrap: wrap; gap: 8px"><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 999px;[\s\S]*?<\/div>/,
     '<div style="display: flex; flex-wrap: wrap; gap: 8px"><sc-for list="{{ l.schools }}" as="u"><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 999px; padding: 10px 16px; font-weight: 600">{{ u }}</span></sc-for></div>'],
    ['Outreach to Seattle employers and staffing partners.', 'Outreach to {{ l.cityShort }} employers and staffing partners.'],
    ['text-wrap: balance">Seattle questions, answered</h2>', 'text-wrap: balance">{{ l.faqHead }}</h2>'],
    [/<div style="display: flex; flex-direction: column; gap: 12px; max-width: 860px">\n<details[\s\S]*?<\/details>\n<\/div>/,
     '<div style="display: flex; flex-direction: column; gap: 12px; max-width: 860px">\n<sc-for list="{{ l.faq }}" as="q"><details style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 18px; padding: 20px 22px">\n<summary style="display: flex; justify-content: space-between; gap: 16px; font-weight: 700; font-size: 18px"><span>{{ q.q }}</span><span class="gx-plus" aria-hidden="true" style="color: #F39F1B; font-size: 26px; line-height: 1; transition: transform .2s ease">+</span></summary>\n<p style="margin: 12px 0 0; color: #3A4468">{{ q.a }}</p>\n</details></sc-for>\n</div>'],
    [/text-wrap: balance">Targeting Seattle, WA\? Let&#8217;s build the plan\.<\/h2>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 34em">[^<]*<\/p>/,
     'text-wrap: balance">{{ l.cta_h2 }}</h2>\n<p style="margin: 0; font-size: 19px; color: #3A4468; max-width: 34em">{{ l.cta_p }}</p>']
  ]
};
