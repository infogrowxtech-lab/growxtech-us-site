#!/usr/bin/env python3
"""
Reusable free-course page template for growxtech-it.us, mirroring the
pattern in blog_template.py. Import PAGE and call render_course(course)
to get the full HTML for one course-*.html page.

`course` is a dict, see scripts/courses_registry.json for real examples
of every key. All of these must be plain strings/lists (no nested dicts):
  slug            e.g. "course-javascript-basics" (no leading slash)
  course_id       e.g. "javascript-basics" (used by GX.Courses.init + cert storage)
  title           full course name, e.g. "JavaScript Programming for Beginners"
  title_tag       short <title> phrase, e.g. "Free JavaScript Course with Certificate"
  meta_desc       <meta name="description"> text (~150-160 chars)
  og_desc         shorter og:description text
  category        one of: "Career Skills", "Job Search Strategy",
                   "IT Technical Skills", "Certifications Overview",
                   "Industry Career Guides"
  card_desc       1-2 sentence description shown on the hub card
  time_label      e.g. "Self-paced" or "~30 min" (hub card + page label)
  h1_lead         first clause of the <h1>, plain text
  h1_grad         second clause of the <h1>, wrapped in <span class="grad">
  lede            hero paragraph under the <h1>
  outcomes        list of 4 short "what you'll learn" bullet strings
  youtube_id      YouTube video id (verified public, embeddable)
  video_title     the actual YouTube video's title (for schema video object)
  upload_date     ISO date placeholder for schema, e.g. "2024-01-01"
  cta_h2          closing CTA band heading (plain text; template wraps the
                   second half in <span class="grad">...</span> via cta_h2_grad)
  cta_h2_grad     the "<span class='grad'>...</span>" clause of the CTA h2
  cta_p           closing CTA paragraph
  grobo_msg       the chat starter sent to Charlie, e.g.
                  "I finished the JavaScript Programming for Beginners course, what's next?"
"""

PAGE = '''<!doctype html>
<html lang="en">
<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZEXZVDKPTV"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
    gtag('config', 'G-ZEXZVDKPTV');
  </script>

<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title_tag} | Growx Tech IT</title>
<meta name="description" content="{meta_desc}">
<link rel="canonical" href="https://growxtech-it.us/{slug}">
  <link rel="alternate" hreflang="en-us" href="https://growxtech-it.us/{slug}">
  <link rel="alternate" hreflang="en-ca" href="https://growxtech-it.us/{slug}">
  <link rel="alternate" hreflang="en-au" href="https://growxtech-it.us/{slug}">
  <link rel="alternate" hreflang="en" href="https://growxtech-it.us/{slug}">
  <link rel="alternate" hreflang="x-default" href="https://growxtech-it.us/{slug}">
<meta property="og:type" content="website">
<meta property="og:title" content="{title_tag} | Growx Tech IT">
<meta property="og:description" content="{og_desc}">
<meta property="og:url" content="https://growxtech-it.us/{slug}">
<meta property="og:site_name" content="Growx Tech IT">
<meta property="og:image" content="https://growxtech-it.us/assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Growx Tech IT - U.S. IT Job Placement &amp; Career Services">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://growxtech-it.us/assets/og-image.jpg">
<meta name="theme-color" content="#070B14">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">
{{
  "@context":"https://schema.org",
  "@type":"BreadcrumbList",
  "itemListElement":[
    {{"@type":"ListItem","position":1,"name":"Home","item":"https://growxtech-it.us/"}},
    {{"@type":"ListItem","position":2,"name":"Free Courses","item":"https://growxtech-it.us/courses"}},
    {{"@type":"ListItem","position":3,"name":"{title}","item":"https://growxtech-it.us/{slug}"}}
  ]
}}
</script>
<script type="application/ld+json">
{{
  "@context":"https://schema.org",
  "@type":"Course",
  "name":"{title}",
  "description":"{meta_desc}",
  "provider":{{"@id":"https://growxtech-it.us/#organization"}},
  "url":"https://growxtech-it.us/{slug}",
  "isAccessibleForFree":true,
  "hasCourseInstance":{{"@type":"CourseInstance","courseMode":"online"}},
  "video":{{"@type":"VideoObject","name":"{video_title}","embedUrl":"https://www.youtube.com/embed/{youtube_id}","thumbnailUrl":"https://i.ytimg.com/vi/{youtube_id}/hqdefault.jpg","uploadDate":"{upload_date}","description":"{meta_desc}"}}
}}
</script>
</head>
<body>

<div class="aurora" aria-hidden="true"></div>

<nav>
  <div class="nav-inner">
    <a class="logo" href="/" aria-label="Growx Tech IT home"><img src="/assets/logo-white.png" alt=""><span class="logo-txt"><b>GROW<i>X</i></b><em>TECH IT</em></span></a>
    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="navmenu"><span></span><span></span><span></span></button>
    <ul class="nav-links" id="navmenu">
      <li><a href="/services">Services</a></li>
      <li><a href="/jobs">Jobs</a></li>
      <li><a href="/courses" aria-current="page">Free Courses</a></li>
      <li><a href="/locations">Locations</a></li>
      <li><a href="/blog">Blog</a></li>
      <li><a href="/referral">Referral</a></li>
    </ul>
    <div class="nav-cta">
      <a class="btn btn-call" href="tel:+16282023466" aria-label="Call +1 (628) 202-3466"><span class="ci">&#128222;</span><span class="ct">Call</span></a>
      <button class="btn btn-grobo" data-grobo=""><img src="/assets/grobo-avatar.webp" alt="" class="gbtn-face">Ask Charlie</button>
    </div>
  </div>
</nav>

<header class="page-hero">
  <div class="container">
    <p class="crumb"><a href="/">Home</a> · <a href="/courses">Free Courses</a> · {title}</p>
    <span class="label">{category} &middot; {time_label} &middot; Certificate included</span>
    <h1>{h1_lead} <span class="grad">{h1_grad}</span></h1>
    <p>{lede}</p>
  </div>
</header>

<section class="tight">
  <div class="container narrow">

    <div class="video-wrap">
      <div id="gxPlayer"></div>
    </div>

    <div class="progress-box">
      <div class="progress-row"><span>Your progress</span><span id="gxProgressPct">0%</span></div>
      <div class="progress-track"><div class="progress-fill" id="gxProgressBar"></div></div>
    </div>

    <p style="margin-top:14px;"><a href="https://www.youtube.com/watch?v={youtube_id}" target="_blank" rel="noopener">Prefer to watch on YouTube directly &rarr;</a></p>

    <div style="margin-top:40px;">
      <span class="label">What you'll learn</span>
      <ul class="outcomes" style="margin-top:14px;">
{outcomes_html}
      </ul>
    </div>

    <div class="cert-box">
      <h3>Free certificate</h3>
      <p class="unlock-note" id="gxUnlockNote">Watch at least 75% of the video to unlock your free certificate.</p>
      <button class="cert-btn" id="gxCertBtn" disabled>Get your free certificate</button>
      <form class="cert-form" id="gxCertForm" hidden>
        <input type="text" id="gxCertName" placeholder="Your full name" required>
        <input type="email" id="gxCertEmail" placeholder="Your email" required>
        <input type="tel" id="gxCertPhone" placeholder="Your phone number (with country code)" required>
        <input type="text" id="gxCertHp" name="company" class="cert-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button type="submit">Generate certificate</button>
      </form>
      <canvas class="cert-canvas" id="gxCertCanvas" width="1200" height="848" hidden></canvas>
      <button class="cert-download" id="gxCertDownload" hidden>Download certificate (PNG)</button>
      <p class="cert-status" id="gxCertStatus" hidden>Certificate generated. We also sent your details to our team so a career advisor can follow up if you'd like next steps.</p>
    </div>

  </div>
</section>

<section style="padding-top:10px;">
  <div class="container">
    <div class="ctaband sr">
      <div>
        <h2>{cta_h2} <span class="grad">{cta_h2_grad}</span></h2>
        <p>{cta_p}</p>
      </div>
      <div class="actions">
        <button class="btn btn-grobo" data-grobo="{grobo_msg}"><img src="/assets/grobo-avatar.webp" alt="" class="gbtn-face">Ask Charlie what's next</button>
        <a class="btn btn-ghost" href="/courses">More free courses</a>
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="container">
    <div class="foot-grid">
      <div>
        <a class="logo" href="/" aria-label="Growx Tech IT home"><img src="/assets/logo-white.png" alt=""><span class="logo-txt"><b>GROW<i>X</i></b><em>TECH IT</em></span></a>
        <p class="foot-tag">Career services and job placement across every industry we serve. Empower. Enable. Elevate.</p>
        <img src="/assets/grobo-build.webp" alt="Charlie, the Growx growth buddy" class="foot-mascot" loading="lazy" width="120">
        <div class="trust-badges">
          <img src="/assets/badge-dhs.png" alt="U.S. Department of Homeland Security" loading="lazy">
          <img src="/assets/badge-ssa.png" alt="Social Security Administration" loading="lazy">
          <img src="/assets/badge-everify.png" alt="E-Verify" loading="lazy">
        </div>
      </div>
      <div>
        <h4>Offices</h4>
        <ul class="offices">
          <li><span class="flag"><img src="/assets/flag-us.svg" alt="USA" class="flagimg"></span><span><b>USA</b><br>Growx Tech IT LLC<br>30 N Gould St, Sheridan, Wyoming 82801</span></li><li><span class="flag"><img src="/assets/flag-au.svg" alt="Australia" class="flagimg"></span><span><b>Australia</b><br>Growx Tech IT LLC<br>Level 36, Gateway, 1 Macquarie Place, Sydney, 2000</span></li>
          <li><span class="flag"><img src="/assets/flag-in.svg" alt="India" class="flagimg"></span><span><b>India</b><br>Growx Tech IT LLC<br>C-706, Siddhi Vinayak Towers, Sarkhej &#8211; Gandhinagar Hwy, Makarba, Ahmedabad, Gujarat 380051</span></li>
        </ul>
      </div>
      <div>
        <h4>Explore</h4>
        <ul><li><a href="/services">Services</a></li><li><a href="/jobs">Jobs</a></li><li><a href="/courses">Free Courses</a></li><li><a href="/locations">Locations</a></li><li><a href="/blog">Blog</a></li><li><a href="/resume-linkedin-score">Resume &amp; LinkedIn Score</a></li><li><a href="/referral">Referral</a></li><li><a href="/contact">Contact</a></li><li><a href="/privacy-policy">Privacy Policy</a></li></ul>
      </div>
      <div>
        <h4>Reach us</h4>
        <ul class="reach-list">
          <li><a href="tel:+16282023466"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-phone"></use></svg> +1 (628) 202-3466</a></li>
          <li><a href="https://wa.me/13026831622" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-whatsapp"></use></svg> +1 (302) 683-1622</a></li>
          <li><a href="mailto:hi@growxtech-it.us"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-mail"></use></svg> hi@growxtech-it.us</a></li>
        </ul>
        <h4 style="margin-top:18px;">Follow</h4>
        <ul class="follow-icons">
          <li><a href="https://www.linkedin.com/company/growx-tech-it/" rel="noopener" target="_blank" aria-label="LinkedIn"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-linkedin"></use></svg></a></li>
          <li><a href="https://www.instagram.com/growxtechit" rel="noopener" target="_blank" aria-label="Instagram"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-instagram"></use></svg></a></li>
          <li><a href="https://www.facebook.com/profile.php?id=61577015033497" rel="noopener" target="_blank" aria-label="Facebook"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-facebook"></use></svg></a></li>
          <li><a href="https://www.threads.com/@growxtechit" rel="noopener" target="_blank" aria-label="Threads"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-threads"></use></svg></a></li>
          <li><a href="https://x.com/growxtechit" rel="noopener" target="_blank" aria-label="Twitter / X"><svg class="ico" aria-hidden="true"><use href="/assets/icons.svg#ico-x"></use></svg></a></li>
        </ul>
        <div class="foot-news">
          <h4>Job market updates</h4>
          <p>One email a week: new openings, hiring trends, and career tips. No spam.</p>
          <form name="newsletter" method="POST" data-netlify="true" netlify-honeypot="nl-bot-field" class="foot-news-form" id="newsForm">
            <input type="hidden" name="form-name" value="newsletter">
            <p class="hp-field"><label>Don't fill this out if you're human: <input name="nl-bot-field"></label></p>
            <input type="email" name="email" placeholder="you@email.com" aria-label="Email address" required>
            <button type="submit">Subscribe</button>
          </form>
          <p class="foot-news-note" id="newsNote" hidden></p>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>&copy; 2026 Growx Tech IT LLC. All rights reserved.</span>
      <span class="mono">growxtech-it.us</span>
    </div>
  </div>
</footer>

<script src="/assets/config.js"></script>
<script src="/assets/app.js" defer></script>
<script src="/assets/grobo-kb.js" defer></script>
<script src="/assets/grobo.js" defer></script>
<script src="/assets/intro.js" defer></script>
<script src="/assets/forms.js" defer></script>
<script src="/assets/courses.js"></script>
<script>
GX.Courses.init({{
  id: "{course_id}",
  title: "{title}",
  youtubeId: "{youtube_id}"
}});
</script>
</body>
</html>
'''


def render_course(course):
    """course: dict with the keys documented in the module docstring, plus
    `outcomes` (a list of 4 strings) which this function turns into <li> markup."""
    c = dict(course)
    c["outcomes_html"] = build_outcomes_html(course["outcomes"])
    # PAGE is the content source; the live page uses the light design.
    from design_convert import to_new_design
    meta = {k: c.get(k) for k in ("slug", "title", "category", "time_label")}
    return to_new_design(PAGE.format(**c), c["slug"] + ".html", meta)


def build_outcomes_html(outcomes):
    """outcomes: list of strings -> <li> list markup (6-space indented, matching
    the existing hand-authored course pages)."""
    return "\n".join(f"        <li>{o}</li>" for o in outcomes)
