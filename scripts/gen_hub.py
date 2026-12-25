#!/usr/bin/env python3
"""
Regenerates insights.html (the /insights hub page, formerly /blog) from scripts/posts_registry.json.
Run from the repo root: python3 scripts/gen_hub.py
Newest post (last in the registry... no: registry order = display order, so
append new posts to the END of posts_registry.json and this script will show
them in that same order, most-recent-first if you prepend instead). This repo
lists newest first, so new posts should be INSERTED AT THE START of the list.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

with open(os.path.join(ROOT, "scripts", "posts_registry.json")) as f:
    posts = json.load(f)

item_list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Growx Tech IT Insights",
    "itemListElement": [
        {
            "@type": "ListItem",
            "position": i + 1,
            "item": {
                "@type": "BlogPosting",
                "headline": p["title"],
                "url": f"https://growxtech-it.us/insights/{p['slug'][5:] if p['slug'].startswith('blog-') else p['slug']}",
                "datePublished": p["date_iso"],
            },
        }
        for i, p in enumerate(posts)
    ],
}

breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://growxtech-it.us/"},
        {"@type": "ListItem", "position": 2, "name": "Insights", "item": "https://growxtech-it.us/insights"},
    ],
}

cards_html = []
for p in posts:
    cards_html.append(f'''      <a class="blog-card" href="/{p['slug']}">
        <span class="clabel">{p['category']}</span>
        <h3>{p['title']}</h3>
        <p>{p['excerpt']}</p>
        <div class="cmeta"><span>{p['date_display']}</span><span>{p['read_time']} read</span></div>
      </a>''')
cards_html = "\n\n".join(cards_html)

PAGE = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Insights: US Job Search &amp; Career Advice | Growx Tech IT</title>
<meta name="description" content="Research-backed articles on the US job market, ATS resume screening, LinkedIn optimization and job search strategy from Growx Tech IT. New posts weekly.">
<link rel="canonical" href="https://growxtech-it.us/insights">
<meta property="og:type" content="website">
<meta property="og:title" content="Insights: US Job Search &amp; Career Advice | Growx Tech IT">
<meta property="og:description" content="Research-backed articles on the US job market, ATS resume screening, LinkedIn optimization and job search strategy. New posts weekly.">
<meta property="og:url" content="https://growxtech-it.us/insights">
<meta property="og:site_name" content="Growx Tech IT">
<meta property="og:image" content="https://growxtech-it.us/assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Growx Tech IT - U.S. IT Job Placement &amp; Career Services">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070B14">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">
{json.dumps(breadcrumb, indent=2)}
</script>
<script type="application/ld+json">
{json.dumps(item_list, indent=2)}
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
      <li><a href="/courses">Free Courses</a></li>
      <li><a href="/locations">Locations</a></li>
      <li><a href="/blog" aria-current="page">Blog</a></li>
      <li><a href="/referral">Referral</a></li>
      <li><a href="/contact">Contact</a></li>
    </ul>
    <div class="nav-cta">
      <a class="btn btn-call" href="tel:+16282023466" aria-label="Call +1 (628) 202-3466"><span class="ci">&#128222;</span><span class="ct">Call</span></a>
      <button class="btn btn-grobo" data-grobo=""><img src="/assets/grobo-avatar.webp" alt="" class="gbtn-face">Ask Charlie</button>
    </div>
  </div>
</nav>

<header class="page-hero">
  <div class="container">
    <img src="/assets/grobo-solve.webp" alt="Charlie writing on a notepad" class="page-mascot" loading="lazy">
    <p class="crumb"><a href="/">Home</a> · Blog</p>
    <span class="label">Research-backed · No fluff · New posts weekly</span>
    <h1>The Growx Blog. <span class="grad">Straight answers on the US job market.</span></h1>
    <p>Data and research on hiring, resumes, ATS systems and the US job search, written for people actually looking for work, not for search engines. Every claim is sourced.</p>
  </div>
</header>

<section class="tight">
  <div class="container">
    <div class="blog-grid">
{cards_html}
    </div>
  </div>
</section>

<section style="padding-top:30px;">
  <div class="container">
    <div class="ctaband sr">
      <div>
        <h2>Want this done for you, not just explained? <span class="grad">We'll handle it.</span></h2>
        <p>Growx handles the resume, the LinkedIn profile, the applications and the interview prep, the same fixes covered on this blog, applied to your profile by people who do it every day.</p>
      </div>
      <div class="actions">
        <a class="btn btn-grobo btn-lg" href="/services">See how it works</a>
        <a class="btn btn-ghost" href="/courses">Browse free courses</a>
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
      </div>
      <div>
        <h4>Offices</h4>
        <ul class="offices">
          <li><span class="flag"><img src="/assets/flag-us.svg" alt="USA" class="flagimg"></span><span><b>USA</b><br>Growx Tech IT LLC<br>30 N Gould St, Sheridan, Wyoming 82801</span></li>
          <li><span class="flag"><img src="/assets/flag-au.svg" alt="Australia" class="flagimg"></span><span><b>Australia</b><br>Growx Tech IT LLC<br>Level 36, Gateway, 1 Macquarie Place, Sydney, 2000</span></li>
          <li><span class="flag"><img src="/assets/flag-in.svg" alt="India" class="flagimg"></span><span><b>India</b><br>Growx Tech IT LLC<br>C-706, Siddhi Vinayak Towers, Sarkhej &#8211; Gandhinagar Hwy, Makarba, Ahmedabad, Gujarat 380051</span></li>
        </ul>
      </div>
      <div>
        <h4>Explore</h4>
        <ul><li><a href="/services">Services</a></li><li><a href="/jobs">Jobs</a></li><li><a href="/courses">Free Courses</a></li><li><a href="/locations">Locations</a></li><li><a href="/blog">Blog</a></li><li><a href="/resume-linkedin-score">Resume &amp; LinkedIn Score</a></li><li><a href="/referral">Referral</a></li><li><a href="/contact">Contact</a></li><li><a href="/privacy-policy">Privacy Policy</a></li></ul>
      </div>
      <div>
        <h4>Reach us</h4>
        <ul>
          <li><a href="tel:+16282023466">&#128222; +1 (628) 202-3466</a></li>
          <li><a href="https://wa.me/13026831622" target="_blank" rel="noopener">&#128172; WhatsApp +1 (302) 683-1622</a></li>
          <li><a href="mailto:hi@growxtech-it.us">&#9993; hi@growxtech-it.us</a></li>
        </ul>
        <h4 style="margin-top:18px;">Follow</h4>
        <ul><li><a href="https://www.linkedin.com/company/growx-tech-it/" rel="noopener">LinkedIn</a></li><li><a href="https://www.instagram.com/growxtechit" rel="noopener">Instagram</a></li><li><a href="https://x.com/growxtechit" rel="noopener">Twitter / X</a></li></ul>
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
</body>
</html>
'''

out_path = os.path.join(ROOT, "insights.html")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(PAGE)
print(f"wrote {out_path} ({len(PAGE)} chars, {len(posts)} posts)")

# The live page uses the light design: rebuild insights.html from design/ (keeps the
# <head> written above, rerenders the cards from the registry).
import subprocess
subprocess.run(["node", os.path.join(ROOT, "design", "build.js"), "insights.html"], check=True, cwd=ROOT)

# The blog is served at /insights: keep the old /blog URLs redirecting.
subprocess.run(["python3", os.path.join(ROOT, "scripts", "update_redirects.py")], check=True, cwd=ROOT)
