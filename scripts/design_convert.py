"""Pipe an old-format page (as rendered by course_template.py /
blog_template.py) through design/convert.js so it comes out in the light
site design. Needs Node.js and design/node_modules (see design/README.md)."""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def to_new_design(html, filename, meta=None):
    """filename: e.g. "course-javascript-basics.html" (decides the page kind).
    meta: optional registry-style dict (slug, title, category, ...) used when
    the page isn't in the registry yet."""
    args = ["node", os.path.join(ROOT, "design", "convert.js"), "--stdin", filename]
    if meta:
        args.append(json.dumps(meta))
    out = subprocess.run(args, input=html, capture_output=True, text=True, cwd=ROOT)
    if out.returncode != 0 or not out.stdout.strip():
        raise RuntimeError("design/convert.js failed for %s:\n%s" % (filename, out.stderr))
    return out.stdout
