#!/usr/bin/env python3
"""Apply search-result titles and descriptions (idempotent, safe to re-run).

- Post titles end in " | Growx Tech IT" (not "... Insights"), so Google shows
  more of the actual topic before cutting the title off.
- scripts/seo_overrides.json sets query-matched <title>, og:title,
  twitter:title and meta/og/twitter descriptions for chosen pages. The H1, the
  registry title and the RSS feed are left alone.

Each change goes into the built page and, if it exists, its design/heads copy
(insights/<x>.html <-> design/heads/blog-<x>.html), so a head rebuild keeps it.
Run after adding posts (weekly workflow step 9b), then validate.py.
"""
import html
import json
import os
import re
import glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SUFFIX = ' | Growx Tech IT'


def head_copy(page):
    if page.startswith('insights/'):
        return 'design/heads/blog-' + page[len('insights/'):]
    return 'design/heads/' + page


def esc(s):
    return html.escape(s, quote=True)


def set_tag(s, pattern, value):
    # Replace content="..." of the first matching tag.
    return re.sub(pattern + r'content="[^"]*"', lambda m: m.group(0)[:m.group(0).index('content="')] + 'content="%s"' % value, s, count=1)


def apply(path, o):
    if not os.path.exists(path):
        return False
    s = open(path, encoding='utf-8').read()
    live, sep, rest = s.partition('<template')
    before = live
    if path.startswith('insights/') or os.path.basename(path).startswith('blog-'):
        live = live.replace(' | Growx Tech IT Insights</title>', SUFFIX + '</title>')
        live = re.sub(r'((?:property="og:title"|name="twitter:title") content="[^"]*?) \| Growx Tech IT Insights"', r'\1' + SUFFIX + '"', live)
    if o.get('title'):
        t = esc(o['title']) + SUFFIX
        live = re.sub(r'<title>[\s\S]*?</title>', '<title>%s</title>' % t, live, count=1)
        live = set_tag(live, r'<meta property="og:title" ', t)
        live = set_tag(live, r'<meta name="twitter:title" ', t)
    if o.get('description'):
        d = esc(o['description'])
        live = set_tag(live, r'<meta name="description" ', d)
        live = set_tag(live, r'<meta property="og:description" ', d)
        live = set_tag(live, r'<meta name="twitter:description" ', d)
    if live != before:
        open(path, 'w', encoding='utf-8').write(live + sep + rest)
        return True
    return False


def main():
    ov = {k: v for k, v in json.load(open('scripts/seo_overrides.json', encoding='utf-8')).items() if not k.startswith('_')}
    pages = sorted(set(glob.glob('insights/*.html')) | set(ov))
    n = 0
    for p in pages:
        o = ov.get(p, {})
        for path in (p, head_copy(p)):
            if apply(path, o):
                n += 1
    print('seo_titles: files changed', n)


if __name__ == '__main__':
    main()
