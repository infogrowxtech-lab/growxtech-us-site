#!/usr/bin/env python3
"""Visible FAQs + FAQPage JSON-LD for posts and course guides (idempotent).

- scripts/post_faqs.json: FAQ for chosen /insights posts, shown after the
  article (before the call-to-action box) and as FAQPage JSON-LD.
- Posts that already carry FAQPage JSON-LD but show no FAQ get a visible FAQ
  built from that JSON-LD, so the page shows what the schema says.
- scripts/course_guides.json: a "course guide" section (short facts, FAQ,
  sources) after "What you will learn" on course pages, plus FAQPage JSON-LD.

JSON-LD also goes into the design/heads copy so a head rebuild keeps it.
Re-running replaces the blocks it added earlier. Then run validate.py.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
E = lambda s: html.escape(s, quote=False)

FAQ_START, FAQ_END = '<!-- gx-faq -->', '<!-- /gx-faq -->'
LD_START, LD_END = '<!-- gx-faq-ld -->', '<!-- /gx-faq-ld -->'
GUIDE_START, GUIDE_END = '<!-- gx-course-guide -->', '<!-- /gx-course-guide -->'

DETAILS = ('<details style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 18px; padding: 20px 22px">\n'
           '<summary style="display: flex; justify-content: space-between; gap: 16px; font-weight: 700; font-size: 18px"><span>{q}</span>'
           '<span style="color: #F39F1B; font-size: 26px; line-height: 1; transition: transform .2s ease" aria-hidden="true" class="gx-plus">+</span></summary>\n'
           '<p style="margin: 12px 0 0; color: #3A4468">{a}</p>\n</details>')


def strip(s, a, b):
    return re.sub(re.escape(a) + r'[\s\S]*?' + re.escape(b) + r'\n?', '', s)


def ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}
    return LD_START + '<script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False) + '\n</script>' + LD_END + '\n'


def details(faqs):
    return ''.join(DETAILS.format(q=E(q), a=E(a)) for q, a in faqs)


def head_copy(page):
    if page.startswith('insights/'):
        return 'design/heads/blog-' + page[len('insights/'):]
    return 'design/heads/' + page


def put_ld(path, faqs):
    """Add our FAQPage JSON-LD unless the page already has its own."""
    if not os.path.exists(path):
        return
    s = open(path, encoding='utf-8').read()
    live, sep, rest = s.partition('<template')
    live = strip(live, LD_START, LD_END)
    if '"FAQPage"' not in live:
        block = ld(faqs)
        if '</head>' in live:
            live = live.replace('</head>', block + '</head>', 1)
        else:
            live = live.rstrip('\n') + '\n' + block
    open(path, 'w', encoding='utf-8').write(live + sep + rest)


def existing_faq(live):
    for m in re.finditer(r'<script type="application/ld\+json">([\s\S]*?)</script>', live):
        try:
            d = json.loads(m.group(1))
        except Exception:
            continue
        if d.get('@type') == 'FAQPage':
            return [(x['name'], x['acceptedAnswer']['text']) for x in d['mainEntity']]
    return None


def posts():
    cfg = {k: v for k, v in json.load(open('scripts/post_faqs.json', encoding='utf-8')).items() if not k.startswith('_')}
    n = 0
    for f in sorted(os.listdir('insights')):
        page = 'insights/' + f
        s = open(page, encoding='utf-8').read()
        live, sep, rest = s.partition('<template')
        live = strip(live, FAQ_START, FAQ_END)
        live = strip(live, LD_START, LD_END)
        faqs = cfg.get(page) or existing_faq(live)
        if not faqs:
            open(page, 'w', encoding='utf-8').write(live + sep + rest)
            continue
        a = live.find('<div class="gx-article">')
        cta = live.find('<div style="background: #FFEDB8; border-radius: 26px; padding: 26px;', a)
        if a < 0 or cta < 0:
            print('no spot for FAQ in', page)
            continue
        block = (FAQ_START + '<h2 style="margin: 8px 0 0; font-family: \'Fraunces\', serif; font-weight: 800; font-size: 30px; line-height: 1.1; color: #0B1640">Frequently asked questions</h2>\n'
                 '<div style="display: flex; flex-direction: column; gap: 12px">' + details(faqs) + '</div>\n' + FAQ_END + '\n')
        live = live[:cta] + block + live[cta:]
        open(page, 'w', encoding='utf-8').write(live + sep + rest)
        if page in cfg:
            put_ld(page, faqs)
            put_ld(head_copy(page), faqs)
        n += 1
    print('posts with visible FAQ:', n)


def courses():
    cfg = {k: v for k, v in json.load(open('scripts/course_guides.json', encoding='utf-8')).items() if not k.startswith('_')}
    for page, g in cfg.items():
        s = open(page, encoding='utf-8').read()
        live, sep, rest = s.partition('<template')
        live = strip(live, GUIDE_START, GUIDE_END)
        i = live.find('WHAT YOU WILL LEARN')
        j = live.find('</section>', i)
        if i < 0 or j < 0:
            print('no spot for guide in', page)
            continue
        j += len('</section>')
        paras = ''.join('<p style="margin: 0; font-size: 17.5px; line-height: 1.7; color: #24304F">%s</p>' % E(p) for p in g['paras'])
        src = ' · '.join('<a href="%s" target="_blank" rel="noopener">%s</a>' % (html.escape(u), E(t)) for t, u in g['sources'])
        block = (GUIDE_START + '\n<section style="background: #F3ECDF; padding-block: 88px">\n'
                 '<div style="max-width: 1180px; margin: 0 auto; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); display: flex; flex-direction: column; gap: 28px">\n'
                 '<div style="display: flex; flex-direction: column; gap: 12px; max-width: 760px">\n'
                 '<span style="display: flex; align-items: center; gap: 10px; font-family: \'JetBrains Mono\', monospace; font-size: 12.5px; letter-spacing: .1em; color: #9A5800"><span style="width: 26px; height: 2px; background: #F39F1B"></span>COURSE GUIDE</span>\n'
                 '<h2 style="margin: 0; font-family: \'Fraunces\', serif; font-weight: 800; font-size: clamp(30px, 3.6vw, 46px); line-height: 1.06; letter-spacing: -0.02em; text-wrap: balance">%s</h2>\n</div>\n'
                 '<div style="display: flex; flex-direction: column; gap: 16px; max-width: 820px">%s</div>\n'
                 '<div style="display: flex; flex-direction: column; gap: 12px; max-width: 860px">%s</div>\n'
                 '<p style="margin: 0; font-size: 14px; color: #5B6483">Sources, checked December 2026: %s</p>\n'
                 '</div>\n</section>\n' + GUIDE_END) % (E(g['heading']), paras, details(g['faqs']), src)
        live = live[:j] + '\n' + block + live[j:]
        open(page, 'w', encoding='utf-8').write(live + sep + rest)
        put_ld(page, g['faqs'])
        put_ld(head_copy(page), g['faqs'])
    print('course guides:', len(cfg))


if __name__ == '__main__':
    posts()
    courses()
