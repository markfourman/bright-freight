# Makes every picture of the red and gold engine of 3.4 from Mark's paintings in art/v3.4/: python3 tools/art34.py
# The engine and its last wagon, the title, four story pictures and four cards. The icons and banners: tools/brand.py
import numpy as np
from PIL import Image, ImageFilter
A, S = "art/v3.4/", "src/art/"; op = lambda n: Image.open(A + n).convert("RGB")
def save(im, f, q=80): im.save(f, quality=q, method=6); print(f, im.size)
def fit(im, w, h):   # fills w by h from the middle
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
for a, b in (("train-engine", "train-engine"), ("train-tail", "train-caboose")): save(Image.open(A + a + ".png").convert("RGBA"), S + "v3/" + b + ".webp", 88)
save(op("title.webp"), S + "title.webp", 80)
for a, b, w, h in (("story-run-lost", "lost", 1000, 562), ("story-5-one-headlight", "open6", 1200, 675), ("story-6-ending", "ending", 1200, 675), ("story-7-station", "station", 1200, 675)): save(fit(op(a + ".webp"), w, h), S + "scenes/" + b + ".webp")
card = lambda im, box, n: save(im.crop(box).resize((384, 384), Image.LANCZOS), S + "cards/" + n + ".webp", 82)
card(op("title.webp"), (150, 640, 900, 1390), "express"); card(op("icon.webp"), (262, 90, 762, 590), "whistle"); card(op("story-run-lost.webp"), (560, 200, 1060, 700), "backhaul"); card(op("story-7-station.webp"), (400, 250, 880, 730), "overtime")
