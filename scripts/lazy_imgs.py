"""Add loading="lazy" decoding="async" to <img> tags in the hand-made service
pages, and load their Google Fonts stylesheet without blocking the first
paint (the design build does both itself for every page it writes).
The logo stays eager. Safe to run again."""
import glob, re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EAGER = re.compile(r'class="[^"]*gx-logo|charlie-wave\.webp|fetchpriority=')
def fix(tag):
    return tag if EAGER.search(tag) else re.sub(r'^<img\b', '<img loading="lazy" decoding="async"', tag)
for f in sorted(glob.glob(os.path.join(ROOT, 'service-*.html'))):
    s = open(f, encoding='utf-8').read()
    t = re.sub(r'<img\b(?![^>]*\sloading=)[^>]*>', lambda m: fix(m.group(0)), s)
    t = re.sub(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/css2\?[^"]*)">',
               lambda m: '<link rel="preload" as="style" href="%s" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link rel="stylesheet" href="%s"></noscript>' % (m.group(1), m.group(1)), t)
    if t != s:
        open(f, 'w', encoding='utf-8').write(t)
        print('updated:', os.path.basename(f))
