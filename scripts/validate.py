#!/usr/bin/env python3
"""
Full local validation suite for the site. Run from repo root before every
deploy: python3 scripts/validate.py
Exits non-zero (and prints failures) if anything is wrong. A clean run
prints "ALL CHECKS PASSED".
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

files = sorted(glob.glob("*.html") + glob.glob("insights/*.html"))
problems = []

# 0. blog posts live under insights/ (served at /insights/<slug>); a root
# blog-*.html means a generator wrote to the old place.
for f in glob.glob("blog*.html"):
    problems.append(f"[old-blog-path] {f}: posts go in insights/<slug without blog->.html, the hub is insights.html")

# 0b. The header menu and the mobile menu hold exactly the items approved on
# 14 Dec 2026 (Services, Free tools, Refer & earn, About Us, Insights). Adding
# one needs an explicit request: update NAV_* below only then.
from html.parser import HTMLParser

NAV_ITEMS = ["Services", "Free tools", "Refer & earn", "About Us", "Insights"]
NAV_MOBILE_SECTIONS = ["SERVICES", "FREE TOOLS"]
NAV_MOBILE_ROW = ["Refer a friend & earn", "About Us", "Insights"]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "line", "polyline", "polygon"}


class MenuParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # (tag, role) for open elements
        self.navs = []           # list of item lists, one per desktop nav
        self.mobiles = []        # (sections, row) per mobile panel
        self.text = None         # text being collected: [list, role]

    def role_of(self, tag, attrs):
        cls = dict(attrs).get("class") or ""
        if tag == "nav" and "gx-nav" in cls.split():
            self.navs.append([])
            return "nav"
        if tag == "div" and "gx-mpanel" in cls.split():
            self.mobiles.append(([], []))
            return "mpanel"
        parent = self.stack[-1][1] if self.stack else None
        if parent == "nav" and tag in ("a", "details"):
            return "nav-a" if tag == "a" else "nav-details"
        if parent == "nav-details" and tag == "summary":
            return "nav-item"
        if parent == "mpanel" and tag == "p":
            return "m-section"
        if parent == "mpanel" and tag == "div":
            return "m-row"
        if parent == "m-row" and tag == "a":
            return "m-row-a"
        return None

    def handle_starttag(self, tag, attrs):
        role = self.role_of(tag, attrs)
        if role in ("nav-a", "nav-item", "m-section", "m-row-a"):
            self.text = [[], role]
        if tag not in VOID:
            self.stack.append((tag, role))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_data(self, data):
        if self.text is not None:
            self.text[0].append(data)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        while self.stack:
            t, role = self.stack.pop()
            if self.text is not None and role == self.text[1]:
                val = " ".join("".join(self.text[0]).split())
                if role in ("nav-a", "nav-item"):
                    self.navs[-1].append(val)
                elif role == "m-section":
                    self.mobiles[-1][0].append(val)
                elif role == "m-row-a":
                    self.mobiles[-1][1].append(val)
                self.text = None
            if t == tag:
                break


for f in files:
    mp = MenuParser()
    mp.feed(open(f, encoding="utf-8").read())
    for items in mp.navs:
        if items != NAV_ITEMS:
            problems.append(f"[menu] {f}: header menu is {items}, expected {NAV_ITEMS}")
    for sections, row in mp.mobiles:
        if sections != NAV_MOBILE_SECTIONS or row != NAV_MOBILE_ROW:
            problems.append(f"[menu] {f}: mobile menu is {sections} + {row}, expected {NAV_MOBILE_SECTIONS} + {NAV_MOBILE_ROW}")

# 0c. No employer path on the site: removed at the owner's request on 15 Dec 2026.
# Same day: no public price list (only "plans start at $399" may be said) and
# no job warranty claim, so the old plan table must not come back.
BANNED = ["For employers", "need=hire", "I want to hire",
          "Job Warranty", "of first-year salary", "Sprout", "GrowX Max"]
assets = [a for a in glob.glob("assets/**/*", recursive=True) if a.endswith((".js", ".css", ".html", ".json"))]
for f in files + assets + ["_redirects", "llms.txt"]:
    if not os.path.isfile(f):
        continue
    text = open(f, encoding="utf-8", errors="ignore").read()
    for w in BANNED:
        if w in text:
            problems.append(f"[banned-text] {f}: contains {w!r}")
if os.path.exists("pricing.html"):
    problems.append("[banned-text] pricing.html exists: /pricing must redirect to /contact")
if "/pricing        /contact   301!" not in open("_redirects", encoding="utf-8").read():
    problems.append("[banned-text] _redirects: /pricing -> /contact redirect is missing")

# 1. JSON-LD validity
for f in files:
    content = open(f, encoding="utf-8").read()
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', content, re.S)
    for b in blocks:
        try:
            json.loads(b)
        except Exception as e:
            problems.append(f"[json-ld] {f}: {e}")

# 2. internal link resolution
existing = set(f[:-5] for f in files)
for f in files:
    content = open(f, encoding="utf-8").read()
    hrefs = re.findall(r'href="(/[a-zA-Z0-9\-_/#]*)"', content)
    for h in hrefs:
        path = h.split("#")[0]
        if path in ("", "/"):
            continue
        slug = path.lstrip("/")
        if slug and slug not in existing and not slug.startswith("assets") and not slug.startswith(".netlify"):
            problems.append(f"[broken-link] {f}: {h}")

# 3. literal backslash-u OUTSIDE ld+json blocks (the \\u2014 bug class)
for f in files:
    content = open(f, encoding="utf-8").read()
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', content, re.S)
    in_block = sum(b.count(chr(92) + "u") for b in blocks)
    total = content.count(chr(92) + "u")
    if total > in_block:
        problems.append(f"[literal-backslash-u] {f}: {total - in_block} occurrence(s) outside JSON-LD (likely a double-escaped unicode bug - use &mdash; or a real \\u escape, not \\\\u)")

# 4. duplicate titles / meta descriptions
titles, descs = {}, {}
for f in files:
    content = open(f, encoding="utf-8").read()
    t = re.search(r"<title>(.*?)</title>", content)
    d = re.search(r'<meta name="description" content="(.*?)"', content)
    if t:
        titles.setdefault(t.group(1), []).append(f)
    if d:
        descs.setdefault(d.group(1), []).append(f)
for k, v in titles.items():
    if len(v) > 1:
        problems.append(f"[dup-title] {k!r}: {v}")
for k, v in descs.items():
    if len(v) > 1:
        problems.append(f"[dup-description] {k!r}: {v}")

# 5. sitemap vs filesystem cross-check
sitemap = open("sitemap.xml", encoding="utf-8").read()
urls = re.findall(r"<loc>https://growxtech-it\.us/([^<]*)</loc>", sitemap)
url_slugs = set(u for u in urls if u)
fs_slugs = set(f[:-5] for f in files if f not in ("index.html", "404.html"))
if fs_slugs - url_slugs:
    problems.append(f"[sitemap-missing] files not in sitemap: {sorted(fs_slugs - url_slugs)}")
if url_slugs - fs_slugs:
    problems.append(f"[sitemap-stale] sitemap entries with no matching file: {sorted(url_slugs - fs_slugs)}")

if problems:
    print(f"{len(problems)} PROBLEM(S) FOUND:\n")
    for p in problems:
        print("  " + p)
    sys.exit(1)
else:
    print(f"ALL CHECKS PASSED ({len(files)} html files, {len(urls)} sitemap urls)")
