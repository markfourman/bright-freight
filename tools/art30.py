# Makes the pictures of 3.0 from the paintings in art/v3/: python3 tools/art30.py [folder]. They go to src/art/v3/ unless a folder is given.
# The magenta behind a cut-out becomes see-through. See docs/BUILD-3.0.md for how each one is used.
import os, sys
import numpy as np
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IN = R + "/art/v3/"; OUT = (sys.argv[1] if len(sys.argv) > 1 else R + "/src/art/v3").rstrip("/") + "/"; os.makedirs(OUT, exist_ok=True)
read = lambda n: Image.open(IN + n + ".webp").convert("RGB")
def key(im):
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((np.minimum(r, b) - g) / 255, 0, 1); al = 1 - np.clip((m - .12) / .55, 0, 1)
    seed = np.asarray(Image.fromarray(((m > .6) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))) > 0; al = np.where(seed, al, 1)   # a gem is never background
    edge = (al < .995) & (al > .02); col = (a - (1 - al[..., None]) * np.array([255, 0, 255])) / np.maximum(al, .02)[..., None]; o = a.copy(); o[edge] = np.clip(col[edge], 0, 255); near = np.asarray(Image.fromarray(((al < .5) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(9))) > 0; lim = o[..., 1] * 1.25 + 20; e = (m > .05) & near   # only beside the background, or purple gems turn blue
    o[..., 2] = np.where(e, np.minimum(o[..., 2], lim), o[..., 2]); o[..., 0] = np.where(e, np.minimum(o[..., 0], lim * 1.6), o[..., 0]); return Image.fromarray(np.dstack([np.clip(o, 0, 255), al * 255]).astype("uint8"), "RGBA")
def noline(im):   # takes away the thin ground line some paintings have under the wheels
    a = np.asarray(im).copy(); al = a[..., 3] > 90; h = al.shape[0]; rows = np.where(al.any(1))[0]; low = rows[-1]
    for x in range(al.shape[1]):
        ys = np.where(al[low - 30:low + 1, x])[0]
        if len(ys) and len(ys) <= 7 and ys[-1] >= 22: a[low - 30 + ys[0] - 2:low + 2, x, 3] = 0
    return Image.fromarray(a, "RGBA")
def clean(im):   # the train has no purple of its own, so whatever is still purple is background seen through railings and spokes
    a = np.asarray(im).astype(float).copy(); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; lum = a[..., :3].max(-1); hole = (m > 26) & (np.abs(a[..., 0] - a[..., 2]) < 90) & (a[..., 2] > a[..., 1] * 1.35); a[..., 3] = np.where(hole, 0, a[..., 3]); return Image.fromarray(a.astype("uint8"), "RGBA")
crop = lambda im: im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox())
def save(im, n, w): im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(OUT + n + ".webp", quality=86, method=6); print(n, im.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")

# The two lamps share one frame, so a part lights up by drawing its circle from the lit one over the dark one.
lit, dark = key(read("lamp-lit")), key(read("lamp-dark"))
for im, n in ((lit, "lamp-lit"), (dark, "lamp-dark")): save(im, n, 640)
save(crop(clean(key(read("train-engine")))), "train-engine", 720)
save(crop(noline(clean(key(read("train-wagon"))))), "train-wagon", 560)
save(crop(noline(clean(key(read("train-caboose"))))), "train-caboose", 560)
t = crop(key(read("train-track"))); a = np.asarray(t.convert("RGB")).astype(float)   # cut where left and right match best, so it repeats
_, l, r = min((abs(a[:, l:l + 12] - a[:, r:r + 12]).mean(), l, r) for l in range(0, 130, 2) for r in range(t.width - 220, t.width - 12, 2)); save(t.crop((l, 0, r, t.height)), "train-track", 720)
for n in ("medal-lamp", "medal-endless"): save(crop(key(read(n))), n, 260)
for n in ("ending-lamp-room", "ending-line-wakes", "area-endless"): im = read(n).convert("RGB"); save(im, n, 768)

# Jewel digits in four rows, one colour a row: red, gold, green, blue. The game colours a score by place, so a number never looks as if some digits had failed.
d = Image.open(R + "/src/art/digits-jewel.webp").convert("RGBA"); a = np.asarray(d).astype(float) / 255; rgb, al = a[..., :3], a[..., 3]; V, spec = rgb.max(-1), rgb.min(-1); k = np.zeros_like(V); white = np.zeros_like(V)
on = np.where((al > .5).sum(0) > 0)[0]; cuts = [0] + [int((p + q) / 2) for p, q in zip(on, on[1:]) if q - p > 2] + [d.width]   # one digit at a time, as each was painted in its own colour
for p, q in zip(cuts, cuts[1:]):
    m = al[:, p:q] > .5; v = V[:, p:q]; s = spec[:, p:q]
    if m.sum() < 50: continue
    body = v[m & (v > .3)]; mid = np.median(body); k[:, p:q] = np.where(v < mid, v / mid * .5, .5 + (v - mid) / max(1e-3, 1 - mid) * .5); base = np.median(s[m]); white[:, p:q] = np.clip((s - max(base + .22, .5)) / .32, 0, 1)
ramp = lambda c: np.dstack([np.interp(k, [0, .22, .5, .8, 1], [q[j] for q in c]) for j in range(3)]); rows = []
for c in (((.05, .01, .03), (.38, .02, .06), (.80, .09, .10), (.97, .26, .20), (1., .50, .40)), ((.06, .03, .01), (.45, .22, .02), (.88, .55, .06), (1., .76, .20), (1., .90, .50)), ((.01, .05, .03), (.02, .27, .13), (.08, .60, .26), (.24, .82, .42), (.55, .98, .66)), ((.01, .03, .08), (.03, .13, .42), (.12, .36, .86), (.30, .60, .99), (.60, .84, 1.))):
    g = ramp(c); rows.append(np.dstack([g + (1 - g) * white[..., None], al]))
o = Image.fromarray((np.clip(np.vstack(rows), 0, 1) * 255).astype("uint8"), "RGBA"); o.save(OUT + "digits-jewels.webp", quality=86, method=6); print("digits-jewels", o.size, os.path.getsize(OUT + "digits-jewels.webp") // 1024, "KB")
