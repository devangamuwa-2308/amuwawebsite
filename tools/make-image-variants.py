#!/usr/bin/env python3
"""
Phone-sized copies of large photos (run from the website folder: python3 tools/make-image-variants.py).

For each listed image it writes NAME-720.webp (720 px wide, quality 80) and gives every <img> that uses the image a
srcset, so a phone downloads the small copy while laptops and 3x phone screens still get the full-size file.

  * Skips animated WebP files (the AIQR scan animations): re-encoding would flatten them to one frame.
  * Only images whose file is much wider than the space they fill on a phone are listed in tools/image-sizes.json
    (measured in a real browser at 390 px and 1440 px wide). Add an image there, re-run, done. Safe to run again.
"""
import glob, io, json, os, re, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SIZES = json.load(open("tools/image-sizes.json"))
W = 720
done = {}
for src, v in SIZES.items():
    if not src.endswith(".webp") or re.search(r"-\d+\.webp$", src) or "/aiqr-showcase/" in src or not os.path.exists(src):
        continue
    im = Image.open(src)
    if getattr(im, "is_animated", False) or im.width < 800 or im.width <= v["m"] * 2 * 1.25:
        continue
    small = src[:-5] + "-%d.webp" % W
    if not os.path.exists(small):
        r = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
        r = r.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
        r.save(small, "WEBP", quality=80, method=6)
    if os.path.getsize(small) > os.path.getsize(src) * 0.8:     # not worth it
        os.remove(small); continue
    done[src] = (small, im.width, v["m"], v["d"])

IMG = re.compile(r"<img\b[^>]*>")
changed = 0
for page in sorted(glob.glob("*.html")):
    h = open(page, encoding="utf8").read(); n = h
    def fix(m):
        t = m.group(0)
        s = re.search(r'\bsrc="([^"?]+)"', t)
        if not s or s.group(1) not in done or "srcset=" in t: return t
        small, nw, mp, dp = done[s.group(1)]
        add = ' srcset="%s %dw, %s %dw" sizes="(max-width: 600px) %dpx, %dpx"' % (small, W, s.group(1), nw, mp, min(dp, nw))
        return t.replace(s.group(0), s.group(0) + add, 1)
    n = IMG.sub(fix, h)
    if n != h:
        open(page, "w", encoding="utf8", newline="\n").write(n); changed += 1
print("variants:", len(done), "| pages updated:", changed)
for s, (small, nw, mp, dp) in done.items():
    print("  %-52s %4d KB -> %3d KB (phone)" % (s, os.path.getsize(s) // 1024, os.path.getsize(small) // 1024))
