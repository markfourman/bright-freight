# The 3D scene: phone, gloved hand, train, track and crates, drawn by Blender's Cycles. See README.md.
import bpy, bmesh, math, sys, numpy as np
from mathutils import Vector, Matrix, Euler
A = dict(a.split("=", 1) for a in sys.argv[1:]); OUT = A["out"]; W, H = int(A.get("w", 540)), int(A.get("h", 675)); SPP = int(A.get("spp", 24)); GLOW = A.get("glow") == "1"; SCREEN = A["screen"]; HAND = A["hand"]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
def lin(h): h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
mats = {}
def mat(name, col="#888888", rough=.4, metal=0, coat=0, emit=0, bump=0, scale=8, sss=0, glow=0):
    if name in mats: return mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get("Principled BSDF"); mats[name] = m
    if GLOW: nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = lin(col); e.inputs[1].default_value = glow; nt.links.new(e.outputs[0], o.inputs[0]); return m
    b.inputs["Base Color"].default_value = lin(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    if emit: b.inputs["Emission Color"].default_value = lin(col); b.inputs["Emission Strength"].default_value = emit
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.5, .3, .2); b.inputs["Subsurface Scale"].default_value = .4
    if bump: t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = 6; u = nt.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = .05; g = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(g.outputs["Object"], t.inputs["Vector"]); nt.links.new(t.outputs[0], u.inputs["Height"]); nt.links.new(u.outputs[0], b.inputs["Normal"])
    return m
def obj(name, me, m, parent=None, M=None, bevel=0, smooth=True, seg=3):
    o = bpy.data.objects.new(name, me); C.objects.link(o); me.materials.append(m)
    if parent: o.parent = parent
    if M is not None: o.matrix_local = M
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = .6; b.harden_normals = True
    return o
def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=(1, 1, 1)): return Matrix.LocRotScale(Vector((x, y, z)), Euler((rx, ry, rz)), Vector(s))
def bm_mesh(fn): b = bmesh.new(); fn(b); me = bpy.data.meshes.new("m"); b.to_mesh(me); b.free(); return me
def box(sx, sy, sz, m, parent=None, M=None, bevel=.06): return obj("box", bm_mesh(lambda b: (bmesh.ops.create_cube(b, size=1), bmesh.ops.scale(b, vec=(sx, sy, sz), verts=b.verts))), m, parent, M, bevel)
def cyl(r, h, m, parent=None, M=None, r2=None, bevel=.04, n=64): return obj("cyl", bm_mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)), m, parent, M, bevel)
def ball(r, m, parent=None, M=None): return obj("ball", bm_mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=48, v_segments=24, radius=r)), m, parent, M)
def lathe(prof, m, parent=None, M=None, n=72, a0=0, a1=2 * math.pi):   # profile of (radius, height along z)
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6; k = n if full else n + 1
    vs = [(r * math.cos(a0 + (a1 - a0) * i / n), r * math.sin(a0 + (a1 - a0) * i / n), h) for i in range(k) for r, h in prof]; p = len(prof); fs = [(i * p + j, ((i + 1) % k) * p + j, ((i + 1) % k) * p + j + 1, i * p + j + 1) for i in range(n) for j in range(p - 1)]
    me = bpy.data.meshes.new("l"); me.from_pydata(vs, [], fs); o = obj("lathe", me, m, parent, M); e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = .7; return o
def torus(R, r, m, parent=None, M=None, n=64, k=16): return lathe([(R + r * math.cos(2 * math.pi * j / k), r * math.sin(2 * math.pi * j / k)) for j in range(k + 1)], m, parent, M, n)
def prism(pts, h, m, parent=None, M=None, bevel=.03):   # a flat outline in x and y, pulled out along z
    n = len(pts); me = bpy.data.meshes.new("p"); me.from_pydata([(x, y, -h / 2) for x, y in pts] + [(x, y, h / 2) for x, y in pts], [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]); return obj("prism", me, m, parent, M, bevel)
def rrect(w, h, r, n=10): return [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(a0 + 90 * i / n) for i in range(n + 1))]
def root(M, parent=None): o = bpy.data.objects.new("root", None); C.objects.link(o); o.parent = parent; o.matrix_local = M; return o
def outward(v, f): v, f = np.asarray(v), np.asarray(f); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; return f if (a * np.cross(b, c)).sum() > 0 else f[:, ::-1]
def outline(v, f, parent, w=.055):   # an ink line, as in the game: a slightly bigger copy turned inside out, seen only by the camera
    if GLOW: return
    me = bpy.data.meshes.new("line"); me.from_pydata(np.asarray(v).tolist(), [], outward(v, f)[:, ::-1].tolist()); m = mats.get("line")
    if not m: m = mats["line"] = bpy.data.materials.new("line"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; o, e, t, x, g, p, k = N("ShaderNodeOutputMaterial"), N("ShaderNodeEmission"), N("ShaderNodeBsdfTransparent"), N("ShaderNodeMixShader"), N("ShaderNodeNewGeometry"), N("ShaderNodeLightPath"), N("ShaderNodeMath"); e.inputs[0].default_value = lin("#1a1410"); k.operation = "SUBTRACT"; k.use_clamp = True; nt.links.new(p.outputs["Is Camera Ray"], k.inputs[0]); nt.links.new(g.outputs["Backfacing"], k.inputs[1]); nt.links.new(k.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    q = obj("line", me, m, parent); a = q.modifiers.new("s", "SMOOTH"); a.iterations = 6; a.factor = .5; d = q.modifiers.new("d", "DISPLACE"); d.strength = -w; d.mid_level = 0
# paints
teal, teald, red, gold = mat("teal", "#1f7f86", .32, 0, .8), mat("teald", "#123f4a", .4, .1, .5), mat("red", "#b5301f", .34, 0, .8), mat("gold", "#e2a53a", .24, 1); ink = mat("ink", "#17120f", .45, .2, .3); steel = mat("steel", "#a9b2ba", .28, 1); wood = mat("wood", "#7a4526", .7, 0, 0, 0, .5, 14); cream = mat("cream", "#fff1cf", .4, 0, .4)
lampM = mat("lamp", "#fff0b8", .3, 0, 0, 9, glow=6); winM = mat("win", "#ffc85a", .4, 0, 0, 3, glow=1.4); PAINT = {"red": ("#d6283a", "tri"), "green": ("#1fa35a", "sq"), "blue": ("#2a78e0", "dot"), "gold": ("#eb9a26", None)}
def crate(kind, size, M, parent=None):
    col, shape = PAINT[kind]; g = root(M @ Matrix.Scale(size, 4), parent); body = mat("c" + kind, col, .3, 0, .9); dark = mat("d" + kind, "#" + "".join(f"{int(int(col[i:i + 2], 16) * .45):02x}" for i in (1, 3, 5)), .45, 0, .4)
    box(.94, .94, .94, dark, g, None, .06)
    for ax in range(3):   # twelve thick edges make the frame
        for a in (-1, 1):
            for b in (-1, 1): s = [.17] * 3; s[ax] = 1.02; p = [0, 0, 0]; o = [i for i in range(3) if i != ax]; p[o[0]] = a * .43; p[o[1]] = b * .43; box(*s, body, g, T(*p), .045)
    for i in range(-2, 3):
        for f in (0, 1): box(.055, .72, .97, body, g, T(ry=f * math.pi / 2) @ T(i * .15), .02)
    [box(.2, .2, .2, body, g, T(a * .435, b * .435, c * .435), .04) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    if shape:
        for R in (Euler((0, 0, 0)), Euler((0, math.pi / 2, 0)), Euler((-math.pi / 2, 0, 0)), Euler((0, -math.pi / 2, 0))):
            L = R.to_matrix().to_4x4() @ T(0, 0, .5); prism(rrect(.56, .56, .1), .07, body, g, L, .02); L2 = L @ T(0, 0, .05)
            prism({"tri": [(-.19, -.15), (.19, -.15), (0, .19)], "sq": [(-.155, -.155), (.155, -.155), (.155, .155), (-.155, .155)], "dot": [(.18 * math.cos(2 * math.pi * i / 40), .18 * math.sin(2 * math.pi * i / 40)) for i in range(40)]}[shape], .05, cream, g, L2, .012)
    return g
# the phone, the hand and the light leaving the screen
hold = root(T(.35, -.35, 0, math.radians(float(A.get("rx", -7))), math.radians(float(A.get("ry", 15))), math.radians(float(A.get("rz", -5))))); prism(rrect(7.24, 14.96, .98, 14), .84, mat("phone", "#e0a63c", .22, 1), hold, None, .16); prism(rrect(7.0, 14.72, .88, 14), .9, mat("bezel", "#0c0b0d", .2, 0, 1), hold, T(0, 0, 0), .05)
for y in (3.4, 1.7): box(.14, 1.25 if y > 2 else .9, .34, gold, hold, T(3.66, y, 0), .05)
pts = rrect(6.8, 14.52, .72, 14); me = bpy.data.meshes.new("scr"); me.from_pydata([(x, y, 0) for x, y in pts], [], [tuple(range(len(pts)))]); uv = me.uv_layers.new(name="uv")
for l in me.loops: x, y = pts[l.vertex_index]; uv.data[l.index].uv = (x / 6.8 + .5, y / 14.52 + .5)
sm = bpy.data.materials.new("screen"); sm.use_nodes = True; nt = sm.node_tree; nt.nodes.clear(); im = nt.nodes.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(SCREEN); im.interpolation = "Cubic"; e = nt.nodes.new("ShaderNodeEmission"); e.inputs[1].default_value = .0 if GLOW else 1.0; nt.links.new(im.outputs[0], e.inputs[0]); o = nt.nodes.new("ShaderNodeOutputMaterial")
if GLOW: nt.links.new(e.outputs[0], o.inputs[0])
else: gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .06; gl.inputs[0].default_value = (.02, .02, .02, 1); ad = nt.nodes.new("ShaderNodeAddShader"); nt.links.new(e.outputs[0], ad.inputs[0]); nt.links.new(gl.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o.inputs[0])
obj("screen", me, sm, hold, T(0, 0, .462), 0, False)
h = np.load(HAND); me = bpy.data.meshes.new("hand"); me.from_pydata(h["v"].tolist(), [], outward(h["v"], h["f"]).tolist()); hand = obj("hand", me, mat("glove", "#f7f3ea", .7, 0, 0, 0, .12, 6, .02), hold); sm2 = hand.modifiers.new("s", "SMOOTH"); sm2.iterations = 6; sm2.factor = .5; outline(h["v"], h["f"], hold)
ar = Vector((5.95, -10.05, -2.45)); dv = (Vector((11.4, -15.2, -3.3)) - ar).normalized(); Q = dv.to_track_quat("Z", "Y").to_matrix().to_4x4(); cuff = root(Matrix.Translation(ar) @ Q, hold); lea = mat("cuff", "#8f2a1e", .5, 0, .25, 0, .2, 9)
torus(2.0, .5, mats["glove"], cuff, T(0, 0, .35)); torus(1.93, .36, mats["glove"], cuff, T(0, 0, -.35)); navy = mat("sleeve", "#a82c1f", .7, 0, .1, 0, .25, 14); lathe([(1.9, .3), (2.25, .55), (2.42, .75), (2.5, 1.1), (2.75, 9)], navy, cuff); [torus(2.52 + k * .03, .13, mat("braid", "#f3b93a", .45, 0, .3), cuff, T(0, 0, 1.25 + .5 * k)) for k in (0, 1, 2)]
fy = lambda f: 7.26 - 14.52 * f
def beam(col, a, b, r=.13, parent=hold):
    a, b = Vector(a), Vector(b); d = b - a; m = mat("beam" + col, col, .3, 0, 0, 1, glow=3); M = Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4(); cyl(r, d.length, m, parent, M, bevel=0, n=32)
    if not GLOW and not m.get("done"): m["done"] = 1; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); w = nt.nodes.new("ShaderNodeLayerWeight"); c = nt.nodes.new("ShaderNodeValToRGB"); c.color_ramp.elements[0].position = .03; c.color_ramp.elements[0].color = (1, 1, 1, 1); c.color_ramp.elements[1].position = .3; c.color_ramp.elements[1].color = lin(col); w.inputs[0].default_value = .5; nt.links.new(w.outputs["Facing"], c.inputs[0]); nt.links.new(c.outputs[0], e.inputs[0]); e.inputs[1].default_value = 1.6; nt.links.new(e.outputs[0], o.inputs[0])
Bx = float(A.get("bx", 8.4))
for f, col, kind, x, dy, sz, ro in ((.383, "#ff2e4c", "red", 6.35, .62, 2.0, .45), (.459, "#ff2e4c", "red", 9.3, .1, 1.7, -.3), (.533, "#17d983", "green", 6.7, -.72, 2.1, -.4)):
    y = fy(f); beam(col, (3.45, y, .5), (x, y, .5)); crate(kind, sz, T(x + sz * .42, y + dy, .5, .22, ro - math.radians(15), .1), hold)
# the ring of track, the train and its wagons
R0 = float(A.get("R", 9.1)); ring = root(T(.55, float(A.get("ringy", -5.0)), 0, math.radians(float(A.get("tilt", 20)))));
def on(a, r=None, up=0): r = r or R0; return Matrix.Rotation(-a, 4, "Y") @ T(0, up, r)   # a = 0 is nearest to the viewer; local x is the way the train goes
for r in (R0 - .72, R0 + .72): lathe([(r - .07, 0), (r - .07, .2), (r + .07, .2), (r + .07, 0), (r - .07, 0)], steel, ring, Matrix.Rotation(-math.pi / 2, 4, "X"), 220)
for i in range(66): box(.42, .18, 2.3, wood, ring, on(2 * math.pi * i / 66, None, -.1), .04)
def wheel(r, M, parent, col=red): g = root(M, parent); torus(r, r * .15, gold, g); cyl(r * .97, .14, col, g); cyl(r * .22, .3, gold, g); [box(r * 1.5, r * .13, .2, gold, g, T(rz=math.pi * k / 4), .01) for k in range(4)]; return g
def wagon(a, kinds):
    g = root(on(a, None, .2), ring); box(3.0, .24, 1.7, teald, g, T(0, .72, 0), .06); box(3.1, .1, 1.8, gold, g, T(0, .6, 0), .03); [wheel(.36, T(x, .36, z), g) for x in (-.95, .95) for z in (-.74, .74)]
    for k, kind in enumerate(kinds): crate(kind, 1.32, T(-.7 + 1.4 * k, 1.5, 0, 0, (.06, -.08)[k]), g)
ta = math.radians(float(A.get("ta", 50))); L = root(on(ta, None, .2) @ Matrix.Scale(float(A.get("ts", 1.08)), 4), ring); X = T(ry=math.pi / 2)
box(5.2, .22, 1.7, red, L, T(-.1, .95, 0), .05); box(5.25, .08, 1.78, gold, L, T(-.1, 1.08, 0), .02); cyl(.88, 3.1, teal, L, T(.35, 1.98, 0) @ X); cyl(.92, .7, teald, L, T(2.1, 1.98, 0) @ X); [torus(.9, .055, gold, L, T(x, 1.98, 0) @ X) for x in (-1.05, -.2, .7, 1.72)]; torus(.86, .1, gold, L, T(2.45, 1.98, 0) @ X); cyl(.8, .12, teald, L, T(2.48, 1.98, 0) @ X)
[ball(.045, gold, L, T(2.5, 1.98 + .87 * math.cos(k * math.pi / 8), .87 * math.sin(k * math.pi / 8))) for k in range(16)]; torus(.46, .1, gold, L, T(2.56, 1.98, 0) @ X); ball(.42, lampM, L, T(2.52, 1.98, 0, s=(.55, 1, 1)))
lathe([(0, 0), (.27, 0), (.25, .7), (.42, .95), (.46, 1.05), (.4, 1.12), (.3, 1.0), (0, .9)], teald, L, T(1.95, 2.72, 0) @ T(rx=-math.pi / 2)); torus(.43, .06, gold, L, T(1.95, 3.77, 0) @ T(rx=math.pi / 2)); lathe([(.42, 0), (.42, .3), (.36, .48), (.2, .6), (0, .64)], gold, L, T(.85, 2.7, 0) @ T(rx=-math.pi / 2)); lathe([(.34, 0), (.34, .3), (.28, .42), (.12, .5), (0, .52)], teal, L, T(-.35, 2.75, 0) @ T(rx=-math.pi / 2))
box(1.6, 2.0, 1.75, red, L, T(-1.95, 2.1, 0), .07); box(1.95, .16, 2.1, teald, L, T(-1.95, 3.2, 0), .07); box(1.8, .1, 1.95, gold, L, T(-1.95, 3.1, 0), .03)
for z in (-.885, .885): box(.62, .72, .05, winM, L, T(-1.95, 2.45, z), .02); box(.74, .84, .03, gold, L, T(-1.95, 2.45, z * .995), .02)
for z in (-.76, .76):
    [wheel(.62, T(x, .62, z), L) for x in (-1.3, .1)]; [wheel(.4, T(x, .4, z), L) for x in (1.35, 2.15)]; box(1.75, .13, .1, steel, L, T(-.6, .5, z * 1.3), .03); box(1.7, .1, .1, steel, L, T(.95, .8, z * 1.32, rz=.18), .03); cyl(.27, .9, gold, L, T(1.8, .95, z * 1.22) @ X); ball(.19, lampM, L, T(2.75, 1.22, z * .85)); torus(.19, .05, gold, L, T(2.8, 1.22, z * .85) @ X)
box(.24, .42, 1.8, red, L, T(2.62, .86, 0), .05)
for k in range(9): z = -.8 + k * .2; a, b = Vector((2.7, .78, z)), Vector((3.45 - abs(z) * .55, .08, z * 1.08)); d = b - a; cyl(.055, d.length, red, L, Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4(), bevel=0, n=12)
for z in (-1, 1): a, b = Vector((3.47, .1, 0)), Vector((2.95, .1, z * .95)); d = b - a; cyl(.075, d.length, red, L, Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4(), bevel=0, n=12)
if not GLOW:
    from skimage.measure import marching_cubes
    rng = np.random.default_rng(7); B = [(1.95 - t * 3.4 + rng.uniform(-.16, .16), 4.2 + t * 1.7 + rng.uniform(-.25, .25) * (.3 + t), rng.uniform(-.38, .38) * (.3 + t), (.2 + .44 * t ** .7) * (1 if t < .86 else .75)) for t in np.linspace(0, 1, 22)]
    lo, st = np.array([-6.2, 3.2, -2.0]), float(A.get("ss", .07)); G = np.stack(np.meshgrid(*[np.arange(a, b, st) for a, b in zip(lo, (3.2, 7.6, 2.0))], indexing="ij"), -1); d = None
    for x, y, z, q in B: e = np.linalg.norm(G - np.array([x, y, z]), axis=-1) - q; h = 0 if d is None else np.clip(.5 + .5 * (e - d) / .07, 0, 1); d = e if d is None else e * (1 - h) + d * h - .07 * h * (1 - h)
    v, f, *_ = marching_cubes(d, 0, spacing=(st,) * 3); me = bpy.data.meshes.new("sm"); me.from_pydata((v + lo).tolist(), [], outward(v + lo, f).tolist()); obj("smoke", me, mat("smoke", "#b9d3e2", .95, 0, 0, 0, 0, 8, .2), L); outline(v + lo, f, L, .045)
gap = math.radians(23.5)
for k, kinds in enumerate((("red", "blue"), ("green", "gold"), ("blue", "red"), ("gold", "green"), ("red", "blue"), ("green", "gold"), ("blue", "green"))): wagon(ta + math.radians(31) + gap * k, kinds)
for kind, s, p, r in (("blue", 1.9, (8.0, 6.3, -2), (.5, .6, .2)), ("gold", 1.6, (-6.9, 5.6, -1), (.35, -.7, -.3)), ("green", 1.15, (-9.3, 8.4, -5), (.7, .3, .4)), ("red", 1.5, (-8.9, 1.9, -3), (.35, .5, .25)), ("gold", .95, (9.9, 9.9, -6), (.4, .9, .1))): crate(kind, s, T(*p, *r))
if A.get("only"): [bpy.data.objects.remove(o) for o in list(C.objects)]; crate("gold", 8, T(-5, 0, 0, .5, .6, 0)); crate("green", 8, T(6, 0, 0, .5, -.5, 0))
# camera, light and render
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); C.objects.link(cam); cd = float(A.get("cd", 46)); cy = float(A.get("cy", .15)); vh = float(A.get("vh", 28.6)); up = float(A.get("up", 7)); cam.location = (0, cy + up, cd); cam.rotation_euler = (-math.atan2(up, cd), 0, 0); cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = 2 * math.atan(vh / 2 / math.hypot(up, cd)); S.camera = cam
def area(p, size, power, col, to=(0, -3, 0)): l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = power; l.color = lin(col)[:3]; o = bpy.data.objects.new("a", l); C.objects.link(o); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
wd = bpy.data.worlds.new("w"); S.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes.get("Background"); bg.inputs[0].default_value = lin("#34557d"); bg.inputs[1].default_value = 0 if GLOW else .55
if not GLOW: area((-13, 17, 20), 9, 5200, "#ffe2b0"); area((17, 4, 17), 10, 1700, "#9fd0ff"); area((-15, 7, -13), 8, 5200, "#ffc060"); area((15, 11, -12), 8, 4800, "#58c8ff"); area((0, -17, 15), 9, 700, "#ffe0c0"); area((-9, -1, 27), 6, 1500, "#fff0d8", (-6, -8, 6))
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 6 if GLOW else SPP; S.cycles.use_denoising = not GLOW; S.cycles.max_bounces = 5; S.cycles.use_adaptive_sampling = True; S.cycles.sample_clamp_indirect = 4; S.render.film_transparent = True; S.render.resolution_x = W; S.render.resolution_y = H; S.render.resolution_percentage = 100; S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.render.filepath = OUT
bpy.ops.render.render(write_still=True)
