"""Make an /insights cover from a licensed photo (Unsplash or Pexels).

    python3 scripts/make_cover.py photo.jpg assets/insights/covers/<slug>.webp

Crops to 16:9 at 1200px, applies the Growx navy duotone every cover shares,
and saves WebP under 150KB. Needs Pillow (pip install pillow).
"""
import os
import sys
from PIL import Image, ImageOps


def make_cover(src, dst, w=1200, h=675):
    im = ImageOps.fit(Image.open(src).convert('RGB'), (w, h), Image.LANCZOS)
    duo = ImageOps.colorize(ImageOps.grayscale(im), black=(6, 12, 40), mid=(32, 70, 150), white=(196, 216, 250))
    out = Image.blend(Image.blend(im, duo, 0.72), Image.new('RGB', (w, h), (11, 22, 64)), 0.18)
    q = 72
    while True:
        out.save(dst, 'WEBP', quality=q, method=6)
        if os.path.getsize(dst) < 150_000 or q <= 40:
            break
        q -= 8
    return os.path.getsize(dst)


if __name__ == '__main__':
    print(make_cover(sys.argv[1], sys.argv[2]), 'bytes')
