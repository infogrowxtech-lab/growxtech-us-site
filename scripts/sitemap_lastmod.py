#!/usr/bin/env python3
"""
Sets every <lastmod> in sitemap.xml to the date the page's file last changed:
today if the file has uncommitted changes, otherwise its last git commit date.
Keeps the sitemap honest so search engines re-crawl pages that really changed.
Safe to re-run. Run from repo root, before committing: python3 scripts/sitemap_lastmod.py
"""
import datetime, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
today = datetime.date.today().isoformat()
dirty = set(subprocess.run(["git", "diff", "--name-only", "HEAD"], capture_output=True, text=True).stdout.split())
dirty |= set(l[3:] for l in subprocess.run(["git", "status", "--porcelain"], capture_output=True, text=True).stdout.splitlines() if l.startswith("??"))

def file_for(path):
    if path in ("", "/"):
        return "index.html"
    for cand in (path + ".html", path + "/index.html", path):
        if os.path.isfile(cand):
            return cand
    return None

def last_changed(f):
    if f in dirty:
        return today
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", f], capture_output=True, text=True).stdout.strip()
    return out or today

s = open("sitemap.xml", encoding="utf-8").read()
changed = 0
def fix(m):
    global changed
    block = m.group(0)
    loc = re.search(r"<loc>https://growxtech-it\.us/?([^<]*)</loc>", block).group(1).strip("/")
    f = file_for(loc)
    if not f:
        return block
    d = last_changed(f)
    new = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{d}</lastmod>", block)
    if new != block:
        changed += 1
    return new
s = re.sub(r"<url>.*?</url>", fix, s, flags=re.S)
open("sitemap.xml", "w", encoding="utf-8").write(s)
print(f"sitemap.xml: {changed} lastmod dates updated")
