#!/usr/bin/env python3
"""Adds a visible FAQ block plus Service and FAQPage JSON-LD to the five
hand-made service pages, and a FAQ block to the Services hub source.

Every answer is built from facts already on the site (each service page's
pill and bullets, the home page FAQ). Do not add claims here that the site
does not already make. Idempotent: re-running replaces the old block.
Run from repo root: python3 scripts/service_faq.py
"""
import html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START = 'Message us on WhatsApp, or call +1 (628) 202-3466 with your current resume and target role. The initial consultation is free.'
PICK = 'Yes. You can pick one service or all five. There is no bundle you don\'t need.'
SERVICES = {
  'service-resume-writing-linkedin': ('How long does resume writing and LinkedIn optimization take?', 'About 7 to 10 days.'),
  'service-recruiter-led-marketing': ('How long does recruiter-led profile marketing run?', 'It is ongoing. Profile marketing and interview scheduling continue until you land an offer.'),
  'service-technical-training': ('How long is the technical training?', 'Technical training runs about 20 days.'),
  'service-interview-preparation': ('How long does interview preparation run?', 'It is ongoing. We run recorded mock interviews and coordinate every real interview round.'),
  'service-background-verification': ('When does background verification prep happen?', 'Before your offer, so nothing stalls between the offer and your first day.'),
}
H2 = "margin: 0; font-family: 'Fraunces', serif; font-weight: 800; font-size: clamp(26px, 3vw, 36px)"
def block(qas, wrap_style):
    items = '\n'.join(
        f'<div style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 20px; padding: 22px 24px; display: flex; flex-direction: column; gap: 8px">'
        f'<h3 style="margin: 0; font-size: 19px; line-height: 1.3">{html.escape(q)}</h3>'
        f'<p style="margin: 0; font-size: 17px; line-height: 1.6; color: #3A4468">{html.escape(a)}</p></div>' for q, a in qas)
    return (f'<!-- gx-faq:start -->\n<section aria-labelledby="gx-faq-h" style="padding-block: 72px 0">\n<div style="{wrap_style}">\n'
            f'<h2 id="gx-faq-h" style="{H2}">Frequently asked questions</h2>\n'
            f'<div style="display: grid; gap: 12px">\n{items}\n</div>\n</div>\n</section>\n<!-- gx-faq:end -->\n')
def faq_ld(qas):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qas]}
def strip_old(s):
    s = re.sub(r'<!-- gx-faq:start -->.*?<!-- gx-faq:end -->\n', '', s, flags=re.S)
    return re.sub(r'<!-- gx-ld:start -->.*?<!-- gx-ld:end -->\n', '', s, flags=re.S)
def text(s): return html.unescape(re.sub(r'<[^>]+>', ' ', s)).strip()

WRAP = 'max-width: 1180px; margin: 0 auto; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); display: flex; flex-direction: column; gap: 22px'
for slug, (dq, da) in SERVICES.items():
    p = os.path.join(ROOT, slug + '.html'); s = strip_old(open(p, encoding='utf-8').read())
    name = text(re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    qas = [(dq, da), (f'Can I take {name} on its own?', PICK), ('How do I get started?', START)]
    svc = {"@context": "https://schema.org", "@type": "Service", "name": name, "description": desc,
           "url": f"https://growxtech-it.us/{slug}", "serviceType": name,
           "provider": {"@id": "https://growxtech-it.us/#organization"},
           "areaServed": ["United States", "Canada", "Australia", "India"]}
    ld = ''.join(f'<script type="application/ld+json">\n{json.dumps(x, indent=1, ensure_ascii=False)}\n</script>\n' for x in (svc, faq_ld(qas)))
    s = s.replace('</head>', f'<!-- gx-ld:start -->\n{ld}<!-- gx-ld:end -->\n</head>', 1)
    anchor = '<section style="padding-block: 72px">\n<div style="max-width: 1180px; margin: 0 auto; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); display: flex; flex-direction: column; gap: 28px">\n<h2 style="margin: 0; font-family: \'Fraunces\', serif; font-weight: 800; font-size: clamp(26px, 3vw, 36px)">Our other services</h2>'
    assert s.count(anchor) == 1, slug
    s = s.replace(anchor, block(qas, WRAP) + anchor)
    open(p, 'w', encoding='utf-8').write(s)
    print('faq', slug)

# Services hub: visible block in the design source, JSON-LD in its head.
HUB = [('Do I have to buy all five services?', 'No. You can pick one service or all five. There is no bundle you don\'t need.'),
       ('How long does the process take?', 'The consultation takes 1–2 days and the resume and LinkedIn makeover takes 7–10 days. Technical training runs about 20 days. Profile marketing and interview scheduling are ongoing until you land an offer.'),
       ('Which industries do you place candidates in?', 'We place candidates across 11 industries including information technology, healthcare, banking and finance, engineering, education, retail and e-commerce, legal, logistics, hospitality, manufacturing, and construction and real estate.'),
       ('How do I get started?', START)]
p = os.path.join(ROOT, 'design/src/Services.dc.html'); s = strip_old(open(p, encoding='utf-8').read())
anchor = '<section style="padding: 24px max(12px, env(safe-area-inset-right, 0px)) 24px max(12px, env(safe-area-inset-left, 0px))">\n<div class="gx-rev" style="position: relative; overflow: hidden; background: #FFEDB8;'
assert s.count(anchor) == 1
WRAP2 = 'max-width: 1100px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: flex; flex-direction: column; gap: 22px'
s = s.replace(anchor, block(HUB, WRAP2).replace('padding-block: 72px 0', 'padding-block: 72px 48px') + anchor)
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(ROOT, 'design/heads/services.html'); s = strip_old(open(p, encoding='utf-8').read())
s = s.rstrip('\n') + f'\n<!-- gx-ld:start -->\n<script type="application/ld+json">\n{json.dumps(faq_ld(HUB), indent=1, ensure_ascii=False)}\n</script>\n<!-- gx-ld:end -->\n'
open(p, 'w', encoding='utf-8').write(s)
print('faq services hub')
