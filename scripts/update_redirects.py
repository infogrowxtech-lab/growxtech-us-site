#!/usr/bin/env python3
"""
Writes the blog section of _redirects (Netlify): the blog moved from /blog and
/blog-<x> to /insights and /insights/<x>, so every old URL 301s to its new one.
Regenerated from scripts/posts_registry.json; lines outside the marked block
are kept. Run from repo root: python3 scripts/update_redirects.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "_redirects")
START, END = "# --- blog -> insights (scripts/update_redirects.py) ---", "# --- end blog -> insights ---"

posts = json.load(open(os.path.join(ROOT, "scripts", "posts_registry.json"), encoding="utf-8"))
lines = [START, "# the hub is insights.html next to the insights/ folder of posts: serve it for /insights", "/insights        /insights.html   200!", "/blog            /insights   301!", "/blog.html       /insights   301!", "/blog/*          /insights/:splat   301!"]
for p in posts:
    slug = p["slug"]
    if not slug.startswith("blog-"):
        continue
    new = "/insights/" + slug[5:]
    lines.append(f"/{slug}   {new}   301!")
    lines.append(f"/{slug}.html   {new}   301!")
lines.append(END)
block = "\n".join(lines)

old = open(PATH, encoding="utf-8").read() if os.path.exists(PATH) else ""
if START in old:
    pre, rest = old.split(START, 1)
    post = rest.split(END, 1)[1] if END in rest else ""
    new_text = pre + block + post
else:
    new_text = (old.rstrip("\n") + "\n\n" if old.strip() else "") + block + "\n"
if new_text == old:
    print("_redirects already up to date")
else:
    open(PATH, "w", encoding="utf-8").write(new_text)
    print(f"wrote _redirects ({len(posts)} posts)")
