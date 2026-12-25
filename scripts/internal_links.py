#!/usr/bin/env python3
"""Internal links for search engines and readers (idempotent, safe to re-run).

1. Each /insights post's "Keep reading" cards point to the 3 most related
   posts (shared topic words + same category), not just the 3 newest in the
   category. Older posts used to get almost no internal links.
2. Each location page that has a matching city guide post links to it
   (under "Worth knowing"), so city pages and city guides support each other.
3. Visa/OPT posts get a one-line pointer to the free OPT clock, and
   resume/LinkedIn posts to the free resume score, right after the article.

Run after adding posts or location pages (weekly workflow step 9b), then
`python3 scripts/validate.py`.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
REG = json.load(open('scripts/posts_registry.json', encoding='utf-8'))
PBG = {}

STOP = set('''a an and the of to in for on at is are be by with from what how your you it its
this that if new now just why can could would will about after before into as or not
2025 2026 2027 explained here s means mean means job jobs get recent grad graduate
does really actually real change changed changes what's you're it's'''.split())

# Words that matter more for relatedness than generic ones.
STRONG = {'h1b', 'h-1b', 'opt', 'stem', 'cpt', 'canada', 'australia', 'ats', 'resume',
          'linkedin', 'layoffs', 'layoff', 'ai', 'report', 'perm', 'lmia', 'pgwp',
          'express', 'entry', 'fee', 'wage', 'salary', 'court', 'visa', 'dhs', 'uscis',
          'remote', 'office', 'sponsorship', 'agency', 'placement', 'cybersecurity'}

CITY_POSTS = {
    'atlanta': 'blog-it-job-atlanta-georgia-2026',
    'austin': 'blog-it-job-austin-texas-2026',
    'boston': 'blog-it-job-boston-massachusetts-2026',
    'chicago': 'blog-tech-job-chicago-recent-graduate-2026',
    'dallas-fort-worth': 'blog-it-job-dallas-fort-worth-2026',
    'melbourne': 'blog-it-job-melbourne-australia-2026',
    'new-york-city': 'blog-it-job-new-york-city-recent-graduate-2026',
    'phoenix': 'blog-it-job-phoenix-arizona-2026',
    'raleigh-durham': 'blog-it-job-raleigh-durham-after-layoff',
    'seattle': 'blog-tech-job-seattle-recent-graduate-2026',
    'silicon-valley': 'blog-it-job-silicon-valley-2026',
    'sydney': 'blog-it-job-sydney-australia-2026',
    'toronto': 'blog-it-job-toronto-recent-graduate-2026',
    'vancouver': 'blog-it-job-vancouver-canada-2026',
}


def words(p):
    t = (p['slug'][5:] + ' ' + p['title']).lower().replace('h-1b', 'h1b')
    return {w for w in re.findall(r'[a-z0-9]+', t) if w not in STOP and len(w) > 1}


def post_file(slug):
    return 'insights/' + slug[5:] + '.html'


def pick_related():
    W = {p['slug']: words(p) for p in REG}
    inbound = {p['slug']: 0 for p in REG}
    out = {}
    # Oldest first so older posts also get picked by the greedy spread.
    for p in sorted(REG, key=lambda x: x['date_iso']):
        me = p['slug']
        scored = []
        for q in REG:
            if q['slug'] == me:
                continue
            shared = W[me] & W[q['slug']]
            s = sum(3 if w in STRONG else 1 for w in shared)
            if q['category'] == p['category']:
                s += 2
            scored.append((s - 0.75 * inbound[q['slug']], q['date_iso'], q['slug']))
        scored.sort(reverse=True)
        picks = [x[2] for x in scored[:3]]
        for s in picks:
            inbound[s] += 1
        out[me] = picks
    return out


CARD_RE = re.compile(r'(KEEP READING</span>[\s\S]*?<div style="display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); gap: 14px" class="gx-3col">)([\s\S]*?)(</div>\s*</div>\s*</section>)')
ONE_CARD = re.compile(r'<a style="text-decoration: none; background: #FFFFFF;[\s\S]*?</a>')


def card(tpl, q):
    c = re.sub(r'href="/insights/[^"]*"', 'href="/insights/%s"' % q['slug'][5:], tpl)
    c = re.sub(r'(background: )(#[0-9A-Fa-f]{6})(; border-radius: 999px; padding: 4px 10px">)([^<]*)(</span>)',
               lambda m: m.group(1) + PBG.get(q['category'], m.group(2)) + m.group(3) + html.escape(q['category'].upper(), quote=False) + m.group(5), c)
    c = re.sub(r'(<b style="font-size: 17px; line-height: 1.3">)[\s\S]*?(</b>)', lambda m: m.group(1) + html.escape(q['title'], quote=False) + m.group(2), c)
    c = re.sub(r'(<span style="margin-top: auto; color: #5B6483; font-size: 14px">)[^<]*(</span>)', lambda m: m.group(1) + q['date_display'] + m.group(2), c)
    return c


def learn_colors():
    # Category pill colours as the design already uses them.
    for p in REG:
        f = post_file(p['slug'])
        if not os.path.exists(f):
            continue
        s = open(f, encoding='utf-8').read().split('<template')[0]
        for m in re.finditer(r'href="/insights/([^"]+)"[^>]*><span[^>]*background: (#[0-9A-Fa-f]{6}); border-radius: 999px; padding: 4px 10px">([^<]*)</span>', s):
            PBG.setdefault(html.unescape(m.group(3)).title(), m.group(2))
    by_upper = {k.upper(): v for k, v in PBG.items()}
    for p in REG:
        if p['category'].upper() in by_upper:
            PBG[p['category']] = by_upper[p['category'].upper()]


TOOL_MARK = '<!-- gx-tool-link -->'


def tool_line(p):
    t = (p['slug'] + ' ' + p['title']).lower()
    if re.search(r'\bopt\b|stem-opt|cpt|duration-of-status|h1b|h-1b|perm|premium-processing|sponsorship', t):
        return ('Free tool: <a href="/opt-clock">count your OPT unemployment days left</a> with the Growx OPT clock.')
    if re.search(r'resume|ats|linkedin', t):
        return ('Free tool: <a href="/resume-linkedin-score">score your resume or LinkedIn profile</a> in your browser in seconds.')
    return None


def fix_posts():
    rel = pick_related()
    bys = {p['slug']: p for p in REG}
    n = t = 0
    for p in REG:
        f = post_file(p['slug'])
        if not os.path.exists(f):
            continue
        s = open(f, encoding='utf-8').read()
        live, sep, rest = s.partition('<template')
        m = CARD_RE.search(live)
        if m:
            cards = ONE_CARD.findall(m.group(2))
            if cards:
                new = ''.join(card(cards[0], bys[q]) for q in rel[p['slug']])
                live = live[:m.start(2)] + new + live[m.end(2):]
                n += 1
        line = tool_line(p)
        if line and TOOL_MARK not in live:
            # After the article body, before the sources list.
            i = live.find('<div style="font-size: 14px; line-height: 1.6; color: #5B6483; border-top: 1px solid #ECE4D6; padding-top: 18px" class="gx-sources">')
            if i > 0:
                live = live[:i] + TOOL_MARK + '<p style="margin: 0; font-size: 17px">' + line + '</p>\n' + live[i:]
                t += 1
        open(f, 'w', encoding='utf-8').write(live + sep + rest)
    print('posts: related cards updated', n, '| tool links added', t)


GUIDE_MARK = '<!-- gx-city-guide -->'


def fix_locations():
    bys = {p['slug']: p for p in REG}
    n = 0
    for city, slug in CITY_POSTS.items():
        f = 'location-%s.html' % city
        if not os.path.exists(f) or slug not in bys or not os.path.exists(post_file(slug)):
            continue
        s = open(f, encoding='utf-8').read()
        live, sep, rest = s.partition('<template')
        if GUIDE_MARK in live:
            continue
        m = re.search(r'(<div style="background: #FFFFFF; border-radius: 18px; padding: 14px 16px; font-size: 15px; color: #3A4468"><b style="color: #0B1640">Worth knowing:</b>[\s\S]*?</div>)', live)
        if not m:
            print('no Worth knowing block in', f)
            continue
        q = bys[slug]
        add = (GUIDE_MARK + '<div style="background: #FFFFFF; border-radius: 18px; padding: 14px 16px; font-size: 15px; color: #3A4468">'
               '<b style="color: #0B1640">City guide:</b> <a href="/insights/%s">%s</a></div>' % (slug[5:], html.escape(q['title'], quote=False)))
        live = live[:m.end()] + add + live[m.end():]
        open(f, 'w', encoding='utf-8').write(live + sep + rest)
        n += 1
    print('locations: city guide links added', n)


if __name__ == '__main__':
    learn_colors()
    fix_posts()
    fix_locations()
    sys.exit(0)
