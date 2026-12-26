# background + render + glow, all in one picture; the lettering comes after
import sys, numpy as np; from PIL import Image, ImageFilter
r, g, bg, out = sys.argv[1:5]; R = np.asarray(Image.open(r).convert("RGBA"), np.float32) / 255; H, W = R.shape[:2]; B = np.asarray(Image.open(bg).convert("RGB").resize((W, H), Image.LANCZOS), np.float32) / 255; a = R[..., 3:]; c = R[..., :3] * a + B * (1 - a)
G = np.asarray(Image.open(g).convert("RGBA").resize((W, H), Image.LANCZOS), np.float32) / 255; e = np.clip(G[..., :3] * G[..., 3:], 0, 1); add = np.zeros_like(c)
def blur(x, s): k = max(1, int(s / 6)); im = Image.fromarray((np.clip(x, 0, 1) * 255).astype("uint8")).resize((W // k, H // k), Image.BOX).filter(ImageFilter.GaussianBlur(s / k)); return np.asarray(im.resize((W, H), Image.BICUBIC), np.float32) / 255
for s, w in ((W * .004, .5), (W * .012, .8), (W * .04, 1.3)): add += blur(e, s) * w
c = 1 - (1 - np.clip(c, 0, 1)) * (1 - np.clip(add, 0, 1)); c = np.clip((c - .5) * 1.05 + .515, 0, 1); Image.fromarray((c * 255).astype("uint8")).save(out)
