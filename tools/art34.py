# Makes every picture of the red and gold engine of 3.4 from Mark's paintings in art/v3.4/: python3 tools/art34.py
# The engine and its last wagon, the title, four story pictures, four cards, all icons, the Play Store banner and the picture that links show.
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
# Icons. Round and cut icons need more room round the engine: past the picture's edge each ray of light simply goes on outwards from the lamp.
def wide(im, k, size, c=(.5, .37)):   # k: how much of the new picture the old one takes
    a = np.asarray(im).astype(np.float32); n = a.shape[0]; v, u = np.mgrid[0:size, 0:size].astype(np.float32) / size; u = (u - .5) / k + .5; v = (v - .5) / k + .5; dx, dy = u - c[0], v - c[1]; e = 1e-6
    lim = np.minimum(np.where(dx > 0, (.995 - c[0]) / np.maximum(dx, e), (c[0] - .005) / np.maximum(-dx, e)), np.where(dy > 0, (.995 - c[1]) / np.maximum(dy, e), (c[1] - .005) / np.maximum(-dy, e))); f = np.minimum(1, lim); x = np.clip((c[0] + dx * f) * n, 0, n - 1.01); y = np.clip((c[1] + dy * f) * n, 0, n - 1.01)
    i, j = x.astype(int), y.astype(int); p, q = (x - i)[..., None], (y - j)[..., None]; o = (a[j, i] * (1 - p) + a[j, i + 1] * p) * (1 - q) + (a[j + 1, i] * (1 - p) + a[j + 1, i + 1] * p) * q; return Image.fromarray(np.clip(o, 0, 255).astype("uint8"))
ic = op("icon.webp"); big = ic.resize((2048, 2048), Image.LANCZOS)
for n in (180, 192, 512): ic.resize((n, n), Image.LANCZOS).save(f"icon-{n}.png", optimize=True)
ic.resize((512, 512), Image.LANCZOS).convert("RGBA").save("store/icon-512.png", optimize=True); wide(big, .84, 1024).resize((512, 512), Image.LANCZOS).save("icon-maskable-512.png", optimize=True)
front = wide(big, .7, 864)
for d_, n in (("mdpi", 108), ("hdpi", 162), ("xhdpi", 216), ("xxhdpi", 324), ("xxxhdpi", 432)): save(front.resize((n, n), Image.LANCZOS), f"android/app/src/main/res/mipmap-{d_}/ic_front.webp", 92)
# The painted name on a soft dark patch.
def named(im, w, x, y):
    L = Image.open("art/logo.webp").convert("RGBA"); L = L.resize((w, round(w * L.height / L.width)), Image.LANCZOS); m = Image.new("L", im.size); m.paste(L.getchannel("A"), (x, y)); s = np.maximum(np.asarray(m.filter(ImageFilter.GaussianBlur(w // 22))) * .8, np.asarray(m.filter(ImageFilter.GaussianBlur(w // 9))) * .6)[..., None] / 255; a = np.asarray(im).astype(float); o = Image.fromarray((a * (1 - s) + np.array([10, 16, 34]) * s).astype("uint8")); o.paste(L, (x, y), L); return o
b = op("banner.webp"); named(b, 448, 556, 92).save("store/play-banner-1024x500.png", optimize=True)
named(fit(b, 1200, 630), 520, 655, 130).save("share.jpg", quality=88, optimize=True)
