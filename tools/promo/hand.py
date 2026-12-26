# The driver's gloved right hand, as a signed distance field turned into a mesh. Units: the phone's own space (x right, y up, z to the viewer).
import numpy as np, sys
from skimage.measure import marching_cubes
step = float(sys.argv[1]) if len(sys.argv) > 1 else 0.09; out = sys.argv[2]
lo = np.array([-6.4, -14.6, -6.0]); hi = np.array([9.4, 0.4, 3.4]); ax = [np.arange(lo[i], hi[i], step, dtype=np.float32) for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing="ij"), -1)
def cone(a, b, r1, r2):   # round cone, after Inigo Quilez
    a, b = np.array(a, np.float32), np.array(b, np.float32); ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1 / l2; pa = P - a; y = pa @ ba; z = y - l2; v = pa * l2 - ba * y[..., None]; x2 = (v * v).sum(-1); y2 = y * y * l2; z2 = z * z * l2; k = np.sign(rr) * rr * rr * x2
    d = (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; c1 = np.sign(z) * a2 * z2 > k; d = np.where(c1, np.sqrt(x2 + z2) * il2 - r2, d); c2 = np.sign(y) * a2 * y2 < k; return np.where(c1, d, np.where(c2, np.sqrt(x2 + y2) * il2 - r1, d)).astype(np.float32)
def su(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def chain(pts, rs, k=0.3):
    d = None
    for i in range(len(pts) - 1): e = cone(pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else su(d, e, k)
    return d
tips = [(-2.5, .77, -.2), (-3.98, .8, -.1), (-5.42, .76, -.32), (-6.68, .66, -.62)]; fingers = None; wrist = (5.25, -9.9, -2.4)
for i, (y, r, dx) in enumerate(tips):
    f = chain([(1.7 + i * .25, y - 1.9, -.5 - r), (-2.5 + dx, y - .75, -.5 - r), (-3.95 + dx * .8, y - .42, -.62 - r * .55), (-4.5 + dx * .5, y - .2, .08), (-4.1 + dx * .4, y - .02, 1.02), (-3.42 + dx * .8, y + .2, 1.2), (-2.95 + dx, y + .3, 1.12)], [r * 1.12, r * 1.08, r * 1.02, r * .96, r * .9, r * .84, r * .76], .12)
    fingers = f if fingers is None else su(fingers, f, .04)
palm = None
for i, (y, r, dx) in enumerate(tips): p = cone((1.9 + i * .25, y - 1.8, -1.75), wrist, 1.25, 1.75); palm = p if palm is None else su(palm, p, .7)
d = su(fingers, palm, .7); thenar = chain([(5.15, -9.7, -2.0), (5.0, -8.2, -.95)], [1.72, 1.42]); thumb = chain([(5.0, -8.2, -.9), (5.12, -6.75, .3), (4.72, -5.75, 1.15), (3.95, -5.2, 1.5), (2.95, -5.12, 1.5), (2.2, -5.3, 1.38)], [1.35, 1.1, 1.0, .95, .88, .76], .2)
d = su(d, su(thenar, thumb, .5), .8); d = su(d, cone(wrist, (6.0, -12.0, -3.0), 1.75, 1.65), .6)
q = np.abs(P) - np.array([3.62 - .4, 7.48 - .4, .46 - .4], np.float32); box = np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - .4; d = np.maximum(d, -(box - .0))
v, f, n, _ = marching_cubes(d, 0.0, spacing=(step,) * 3); np.savez(out, v=v + lo, f=f[:, ::-1]); print(len(v), len(f), v.min(0) + lo, v.max(0) + lo)
