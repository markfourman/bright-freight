import bpy, math, sys, random
from mathutils import Vector
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
what,out,W,H,S=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,c,rough=.4,metal=0,trans=0,emit=0,coat=0,wood=None,ior=1.45):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree
    b=next((x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'),None)
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if n=='back': b.inputs['Specular IOR Level'].default_value=0
    if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
    if wood:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); no=nt.nodes.new('ShaderNodeTexNoise'); r=nt.nodes.new('ShaderNodeValToRGB')
        mp.inputs['Scale'].default_value=(1.2,14,14); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=6
        r.color_ramp.elements[0].color=lin(c); r.color_ramp.elements[1].color=lin(wood); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68
        nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],no.inputs['Vector']); nt.links.new(no.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    return m
GOLD=mat('gold','#F0B850',.33,.85); IVORY=mat('ivory','#F4EEE0',.28,coat=.6); NAVY=mat('navy','#14294A',.3,coat=.5)
OAK=mat('oak','#A8733C',.45,wood='#D2A062'); WALNUT=mat('walnut','#3B2114',.35,coat=.4,wood='#6B4027')
FLOOR=mat('floor','#0B1930',.42); GLASS=mat('glass','#FFFFFF',.02,trans=1,ior=1.5); BEAM=mat('beam','#FFD98A',.5,emit=9)
BLUE=mat('blue','#1F4E8C',.35,coat=.3); TEAL=mat('teal','#1C6E73',.35,coat=.3); RUST=mat('rust','#A5482F',.38,coat=.3)
EMER=mat('emer','#0F7A55',.08,coat=1); SAPH=mat('saph','#1D49B0',.08,coat=1); INK=mat('ink','#14233B',.4)
def add(o,m): 
    o.data.materials.clear(); o.data.materials.append(m); return o
def box(x,y,z,sx,sy,sz,m,bev=.03,rot=0,parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.rotation_euler[2]=rot
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4
        for p in o.data.polygons: p.use_smooth=True
        o.modifiers.new('n','WEIGHTED_NORMAL')
    if parent: o.parent=parent
    return add(o,m)
def empty(x,y,z,rot=0):
    e=bpy.data.objects.new('e',None); col.objects.link(e); e.location=(x,y,z); e.rotation_euler[2]=rot; return e
def shape(poly,depth,bev,m,z=0,parent=None):
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth; cu.bevel_depth=bev; cu.bevel_resolution=5; cu.offset=-bev
    for g in (poly.geoms if hasattr(poly,'geoms') else [poly]):
        for ring in [g.exterior,*g.interiors]:
            pts=list(ring.coords)[:-1]; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
            for p,(x,y) in zip(sp.points,pts): p.co=(x,y,0,1)
            sp.use_cyclic_u=True
    o=bpy.data.objects.new('s',cu); col.objects.link(o); o.location.z=z; add(o,m)
    if parent: o.parent=parent
    return o
def rnd(p,r): return p.buffer(-r).buffer(2*r,quad_segs=12).buffer(-r,quad_segs=12)
def logo(parent):
    # a hexagon is a crate seen corner-on; open on one side it is a C and a dock. Freight crosses it.
    v=lambda a,R=1:(R*math.cos(math.radians(a)),R*math.sin(math.radians(a)))
    a,b=v(30),v(-30)
    line=LineString([(a[0],.36),a,v(90),v(150),v(210),v(270),b,(b[0],-.36)])
    c=line.buffer(.175,cap_style=2,join_style=2)
    bar=Polygon([(-1.42,-.13),(.60,-.13),(.60,-.37),(1.34,0),(.60,.37),(.60,.13),(-1.42,.13)])
    shape(rnd(c,.028),.13,.035,IVORY,0,parent); shape(rnd(bar,.028),.13,.035,GOLD,.34,parent)
def area(loc,size,power,color,target=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.energy=power; l.size=size; l.color=lin(color)[:3]
    o=bpy.data.objects.new('l',l); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens=None,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); col.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.camera=o
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    return o
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#5D7BAA'); bg.inputs[1].default_value=.22

if what in('icon','logo'):
    e=empty(-.0,0,.2); logo(e)
    if what=='icon':
        g=box(0,0,-.1,12,12,.2,mat('back','#0F2C5E',1),0)
        cam((0,0,10),(0,0,0),ortho=3.5)
    else:
        sc.render.film_transparent=True; cam((0,0,10),(0,0,0),ortho=3.1)
    area((-3,4,5),3,230,'#FFF3DC'); area((4,-3,4),4,110,'#9DBBFF'); area((0,5.5,1.6),2.5,130,'#FFFFFF'); area((-2.5,3,13),9,620,'#FFF1D6')
else:
    box(0,8,-.1,60,60,.2,FLOOR,0)
    # gold lanes: in from the left, across, out to the right
    ys=[-2.7,-1.95,-1.2]
    for i,y0 in enumerate(ys):
        y1=ys[2-i]; pts=[]
        for k in range(161):
            x=-9+18*k/160; t=min(1,max(0,(x+2.1)/4.2)); t=t*t*(3-2*t); pts.append((x,y0+(y1-y0)*t))
        z=.012+.006*i
        shape(LineString(pts).buffer(.085,cap_style=2),z,.004,GOLD if i!=1 else IVORY)
    def crate(x,y,s,rot,z=0):
        e=empty(x,y,z+s/2,rot); t=s*.13; box(0,0,0,s*.93,s*.93,s*.93,OAK,.01,parent=e)
        for a in(-1,1):
            for b in(-1,1):
                h=(s-t)/2
                box(0,a*h,b*h,s,t,t,OAK,.012,parent=e); o=box(a*h,b*h,0,s-2*t,t,t,OAK,.012,parent=e); o.rotation_euler=(0,math.pi/2,0)
                o=box(a*h,0,b*h,s-2*t,t,t,OAK,.012,parent=e); o.rotation_euler=(0,0,math.pi/2)
        for f in range(2):
            o=box(0,-s*.475,0,s*1.05,t*.5,t*.85,OAK,.008,parent=e) if f==0 else box(s*.475,0,0,s*1.05,t*.5,t*.85,OAK,.008,parent=e)
            o.rotation_euler=(0,math.radians(45),0) if f==0 else (math.radians(0),math.radians(45),math.pi/2)
    def container(x,y,z,m,rot):
        L,D,T=2.5,1.0,1.05; e=empty(x,y,z+T/2,rot); box(0,0,0,L-.06,D-.06,T-.06,m,.01,parent=e)
        n=20
        for i in range(n):
            xx=-L/2+.16+(L-.32)*i/(n-1); box(xx,-D/2+.015,0,.062,.05,T-.2,m,.012,parent=e)
        for i in range(8):
            yy=-D/2+.14+(D-.28)*i/7; box(L/2-.015,yy,0,.05,.06,T-.2,m,.012,parent=e); box(-L/2+.015,yy,0,.05,.06,T-.2,m,.012,parent=e)
        for a in(-1,1):
            for b in(-1,1):
                box(0,a*(D/2-.04),b*(T/2-.04),L,.08,.08,m,.012,parent=e); box(a*(L/2-.04),b*(D/2-.04),0,.08,.08,T,m,.012,parent=e); box(a*(L/2-.04),0,b*(T/2-.04),.08,D,.08,m,.012,parent=e)
    font=bpy.data.fonts.load(sys.argv[6])
    def tile(x,y,ch,rot,z=0):
        e=empty(x,y,z+.13,rot); box(0,0,0,.74,.74,.26,IVORY,.06,parent=e)
        cu=bpy.data.curves.new('t','FONT'); cu.body=ch; cu.font=font; cu.size=.56; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=.006
        o=bpy.data.objects.new('t',cu); col.objects.link(o); o.parent=e; o.location=(0,0,.134); add(o,INK)
    # left: freight arriving, and words
    container(-5.0,2.5,0,BLUE,.16); container(-4.85,2.55,1.06,RUST,.10); container(-5.6,4.3,0,TEAL,.16)
    crate(-3.35,1.0,.95,.35); crate(-4.75,.75,.8,-.2); 
    for i,ch in enumerate('PLAY'): tile(-5.15+.84*i,-.32+(.05,-.04,.03,-.02)[i],ch,(.07,-.06,.04,-.1)[i])
    # right: the games
    tr=empty(4.3,-.1,0,-.12)
    tray=Polygon([(-1.25,-.62),(1.25,-.62),(1.25,.62),(-1.25,.62)]).buffer(.12); holes=[]
    from shapely.geometry import Point
    P=[(-.93+.62*i,s*.31) for i in range(4) for s in(-1,1)]
    shape(tray,.05,.03,WALNUT,.08,tr); shape(tray.difference(unary_union([Point(p).buffer(.255,quad_segs=16) for p in P])),.09,.025,WALNUT,.22,tr)
    for p in P:
        for k in range(random.choice([2,3,3,4])):
            a=k*2.1+random.random(); r=.10
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.095,location=(p[0]+r*math.cos(a),p[1]+r*math.sin(a),.23)); o=bpy.context.object; o.scale.z=.75; o.parent=tr
            [setattr(q,'use_smooth',True) for q in o.data.polygons]; add(o,random.choice([EMER,SAPH,IVORY,GOLD]))
    # four in a row, standing board
    fr=empty(4.75,2.75,0,-.2); bw,bh=2.5,1.95
    fp=Polygon([(-bw/2,0),(bw/2,0),(bw/2,bh),(-bw/2,bh)]).buffer(.08); C=[(-.98+.49*i,.26+.47*j) for i in range(5) for j in range(4)]
    o=shape(fp.difference(unary_union([Point(c).buffer(.185,quad_segs=16) for c in C])),.08,.025,BLUE,0,fr); o.rotation_euler[0]=math.pi/2; o.location=(0,0,.1)
    full={(0,0):IVORY,(1,0):GOLD,(2,0):IVORY,(3,0):IVORY,(4,0):GOLD,(1,1):GOLD,(2,1):IVORY,(3,1):IVORY,(2,2):GOLD,(3,2):IVORY,(3,3):GOLD,(0,1):IVORY,(4,1):IVORY,(0,0):GOLD}
    for (i,j),m in full.items():
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.215,depth=.07,location=(-.98+.49*i,0,.36+.47*j),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.parent=fr; add(o,m); b=o.modifiers.new('b','BEVEL'); b.width=.015; b.segments=3
    for s in(-1,1): box(s*(bw/2+.12),0,.12,.14,.7,.24,BLUE,.03,parent=fr)
    # a prism bending a beam: Bright Freight
    o=shape(Polygon([(-.42,-.3),(.42,-.3),(0,.45)]),.24,.02,GLASS,.27); o.location=(2.95,1.25,.27); o.rotation_euler[2]=.25
    def beam(a,b,r=.018):
        a,b=Vector(a),Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); return o
    add(beam((-2.75,1.5,.28),(2.78,1.32,.28)),BEAM)
    for c,dy in(('#FF6B4A',.62),('#FFD25A',.36),('#4FD08A',.10),('#5AA2FF',-.16)): add(beam((3.12,1.28,.28),(3.12+3.6,1.28+dy*1.5,.28),.014),mat('b'+c,c,.5,emit=7))
    cam((0,-12.2,6.9),(0,1.35,.55),41)
    area((-6,-2,8),4,900,'#FFE7C2',(-3,1,0)); area((7,-1,8),4,800,'#FFF0DA',(4,1,0)); area((0,9,6),7,330,'#9DB9FF',(0,1,0)).visible_glossy=False; area((0,3,9),10,260,'#FFE9C8',(0,-1.5,0)); area((0,-7,3),5,90,'#FFFFFF',(0,0,0))
r=sc.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; r.filepath=out; r.image_settings.file_format='PNG'
sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.adaptive_threshold=.02; sc.cycles.max_bounces=8
sc.view_settings.view_transform='AgX' if what=='header' else 'Standard'
if what=='header': 
    sc.view_settings.exposure=.22
    try: sc.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
bpy.ops.render.render(write_still=True)
