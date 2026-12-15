#!/usr/bin/env python3
"""Social-share (Open Graph) JPGs for Insights posts.

LinkedIn and some chat apps do not show WebP previews, so every cover in
assets/insights/covers/<slug>.webp gets a 1200x630 JPG twin in
assets/insights/og/<slug>.jpg. design/convert.js points og:image there.
Re-run after adding a cover: python3 scripts/make_og.py
"""
import glob, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(ROOT, 'assets/insights/og'); os.makedirs(out, exist_ok=True)
n = 0
for f in sorted(glob.glob(os.path.join(ROOT, 'assets/insights/covers/*.webp'))):
    if os.path.basename(f).startswith('topic-'): continue
    dest = os.path.join(out, os.path.basename(f)[:-5] + '.jpg')
    if os.path.exists(dest) and os.path.getmtime(dest) >= os.path.getmtime(f): continue
    im = Image.open(f).convert('RGB'); w, h = im.size
    th = round(w * 630 / 1200); top = max(0, (h - th) // 2)
    im.crop((0, top, w, top + th)).resize((1200, 630), Image.LANCZOS).save(dest, 'JPEG', quality=80, optimize=True, progressive=True)
    n += 1
print('og jpgs written:', n)
