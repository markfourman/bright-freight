# Makes the pictures of 3.6 from the paintings in art/v3.6/: python3 tools/art36.py. The Mainspring calm and angry, and his medal, cut out of its magenta.
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IN = R + "/art/v3.6/"
# The cut-out is the one 3.0 uses for its medals: the top of tools/art30.py, up to the lamps.
top = open(R + "/tools/art30.py", encoding="utf-8").read().split("# The two lamps")[0]
g = {"__file__": R + "/tools/art30.py", "__name__": "art30"}
import sys; argv, sys.argv = sys.argv, [sys.argv[0]]
exec(top, g); sys.argv = argv
from PIL import Image
for n in ("mainspring", "mainspring-angry"):
    im = Image.open(IN + n + ".webp").convert("RGB").resize((1000, 562), Image.LANCZOS); p = R + "/src/art/bosses/" + n + ".webp"; im.save(p, quality=82, method=6); print(n, im.size, os.path.getsize(p) // 1024, "KB")
g["IN"] = IN; g["OUT"] = R + "/src/art/v3/"
g["save"](g["crop"](g["key"](g["read"]("medal-mainspring"))), "medal-mainspring", 260)
