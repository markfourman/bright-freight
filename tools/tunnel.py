# The Long Tunnel, worked out in 3D and painted with texture from Mark's quarry and yard pictures.
import sys, numpy as np, cv2, cairocffi as cairo
from math import pi
ART=sys.argv[1]; OUT=sys.argv[2]
S=2; W,H=756*S,1344*S; VX,VY=W*.5,H*.222
def lum(n,box):
    im=cv2.imread(f'{ART}/{n}.webp'); x0,y0,x1,y1=box; g=cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY).astype(np.float32)
    g=g/(cv2.GaussianBlur(g,(0,0),14)+12); g=np.clip(g,.45,1.7); g=np.hstack([g,g[:,::-1]]); return np.vstack([g,g[::-1]])
rock=lum('area-old-quarry',(0,330,756,560)); grit=lum('area-night-yard',(120,640,640,960))
def noise(shape,cell,seed):
    r=np.random.default_rng(seed); h,w=shape; g=r.random((max(2,int(h/cell))+2,max(2,int(w/cell))+2)).astype(np.float32); return cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)
def samp(t,u,v): return cv2.remap(t,(np.mod(u,1)*(t.shape[1]-1)).astype(np.float32),(np.mod(v,1)*(t.shape[0]-1)).astype(np.float32),cv2.INTER_LINEAR)
h=int(H*.62); yy,xx=np.mgrid[0:h,0:W].astype(np.float32); dx=(xx-VX)/W; dy=(VY-yy)/W
R,HS,HC=2.9,.55,1.9       # half width, where the curve starts, eye height above the floor
def hit(R):
    e=1e-6; a=dx*dx+dy*dy+e; b=-2*dy*HS; c=HS*HS-R*R; sa=(-b+np.sqrt(np.maximum(b*b-4*a*c,0)))/(2*a)
    ya=dy*sa; sw=R/(np.abs(dx)+e); s=np.where(ya>=HS,sa,sw); fl=np.where(dy<0,HC/(np.maximum(-dy,e)),1e9); floor=fl<s; s=np.minimum(s,fl)
    X=dx*s; Y=dy*s; u=np.where(Y>=HS,HC+HS+R*np.arctan2(np.abs(X)*0+Y-HS,np.abs(X)+e),Y+HC); return s,X,Y,u*np.where(dx>=0,1,-1),floor
zo,Xo,Yo,uo,flo=hit(R); P=.34; zi,Xi,Yi,ui,fli=hit(R-P)
STEP,RW,Z0=4.3,.8,2.35
k=np.floor((zi-Z0)/STEP); soff=((zi-Z0-k*STEP)<RW)&(k>=0)&~fli
nk=k+1; zn=Z0+nk*STEP; face=~soff&(zn>zi)&(zn<zo)&~fli
wob=(noise((h,W),30,3)-.5)*.022
def bricks(u,z,cu,cz,seed):
    z=z+wob*2; u=u+wob; r=np.floor(u/cu); zz=z/cz+.5*np.mod(r,2); c=np.floor(zz); fu=u/cu-r; fz=zz-c
    gu=np.minimum(np.hypot(*np.gradient(u/cu))+1e-6,.5); gz=np.minimum(np.hypot(*np.gradient(z/cz))+1e-6,.5)
    d=np.minimum(np.minimum(fu,1-fu)/gu,np.minimum(fz,1-fz)/gz)
    r=r.astype(np.float64); c=c.astype(np.float64); q=np.sin(r*127.1+c*311.7+seed)*43758.5453; q2=np.sin(r*269.5+c*183.3+seed)*28001.83
    return d.astype(np.float32),(q-np.floor(q)).astype(np.float32),(q2-np.floor(q2)).astype(np.float32)
d1,n1,m1=bricks(uo,zo,.3,.95,1.); d2,n2,m2=bricks(ui,np.where(soff,zi-Z0-k*STEP,0)+9.2,.78,40.,5.)
Xf=dx*zn; Yf=dy*zn; uf=np.where(Yf>=HS,HC+HS+R*np.arctan2(Yf-HS,np.abs(Xf)+1e-6),Yf+HC)*np.where(dx>=0,1,-1)
d3,n3,m3=bricks(uf,np.zeros_like(uf)+9.2,.78,40.,5.)
z=np.where(face,zn,np.where(soff,zi,zo)); X=dx*z; Y=dy*z
rib=face|soff; floor=flo&~rib
u=np.where(face,uf,np.where(soff,ui,uo)); d=np.where(face,d3,np.where(soff,d2,d1)); nr=np.where(face,n3,np.where(soff,n2,n1)); mr=np.where(face,m3,np.where(soff,m2,m1))
tu=np.where(face,X*.75,u); tv=np.where(face,Y*.75,z); paint=samp(rock,tu*.17+nr*.6,tv*.15+mr*.7); paint2=samp(rock,tu*.05,tv*.04)
def C(*a): return np.array(a,np.float32)/255
brick=C(84,72,98)[None,None]*(.66+.55*nr[...,None])+(C(104,72,74)-C(78,76,104))[None,None]*(mr[...,None]-.5)*.75
stone=C(104,106,126)[None,None]*(.84+.26*nr[...,None])
col=np.where(rib[...,None],stone,brick)*(paint*.62+paint2*.38)[...,None]**1.15
bal=samp(grit,X*.16+.3,z*.16); col=np.where(floor[...,None],C(84,80,98)[None,None]*(bal**1.4)[...,None],col)
# damp running down the walls, and moss near the floor
damp=noise((h,W),60,11); wet=samp(cv2.GaussianBlur(np.random.default_rng(4).random((64,512)).astype(np.float32),(0,0),2.2),z*.11,u*.02); wet=np.clip((wet-.5)*9,0,1); col=col*(1-.38*wet*(~floor))[...,None]
ab=np.abs(u); moss=np.clip((damp-.42)*3,0,1)*np.clip(1.25-ab/1.7,0,1)*(~floor)*np.clip(paint*1.2-.3,0,1); col=col*(1-moss[...,None]*.75)+C(52,96,74)*(moss*.75*paint)[...,None]
# which way each surface looks, and the light on it
nx=np.where(floor,0,np.where(Y>=HS,-X,-np.sign(X))); ny=np.where(floor,1,np.where(Y>=HS,-(Y-HS),0)); nl=np.hypot(nx,ny)+1e-6; nx=np.where(face,0,nx/nl); ny=np.where(face,0,ny/nl); nz=np.where(face,-1.,0)
light=np.zeros((h,W,3),np.float32)+C(38,34,62)
lamps=[(s*(R-.42),.62,Z0+i*STEP-STEP*.5+RW/2+.9,i) for i in range(1,11) for s in (-1,1)]
def add(p,c,power,fall=1.):
    global light
    vx,vy,vz=p[0]-X,p[1]-Y,p[2]-z; r2=vx*vx+vy*vy+vz*vz; r=np.sqrt(r2); a=np.clip((vx*nx+vy*ny+vz*nz)/(r+1e-6)*.8+.2,0,1); light+=(a*power/(.35+r2*fall))[...,None].astype(np.float32)*c
for x0,y0,zl,i in lamps: add((x0,y0,zl),C(255,160,78),2.7)
add((0,.2,.6),C(150,120,230),2.2,.5)
ZE=50.; add((0,-.3,ZE-1),C(96,255,190),80.,.55); add((0,.4,9.5),C(120,96,230),2.4,.7)
light=light/(1+light*.22); img=col*light*1.3
# painted shading in soft steps
L=img.max(2)+1e-5; st=np.floor(L*7+.5)/7; L2=L*.62+cv2.GaussianBlur(st.astype(np.float32),(0,0),1.2)*.38; img=img*(L2/L)[...,None]
hi=np.clip(1-np.abs(d-3.2)/1.6,0,1)*(~floor)*np.clip(9/z,0,1); img=img+hi[...,None]*img*.38
# ink
fade=np.clip(1.25-z/40,.15,1); ink=np.clip(1.9*fade+.5-d,0,1)*(~floor)*np.clip(1.15-z/46,.25,1)*.9
lab=(np.where(face,1000,0)+np.where(soff,2000,0)+np.where(floor,4000,0)+np.where(rib,nk,0)*3).astype(np.float32); e=cv2.dilate(lab,np.ones((3,3)))-cv2.erode(lab,np.ones((3,3))); e=(e>0).astype(np.float32); near=np.clip(12/z,0,1); ek=np.maximum(cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))*(near>.75),e*np.clip(22/z,.35,1)).astype(np.float32); ink=np.maximum(ink,cv2.GaussianBlur(ek,(0,0),.8))
img=img*(1-ink[...,None]*.93)+C(12,9,20)*ink[...,None]*.93
# the far end: a ghostly light, with haze in front of it
fog=np.clip((z-8)/40,0,1)**1.15; img=img*(1-fog[...,None]*.72)+C(74,196,160)*fog[...,None]*.72
img[z>ZE]=C(196,255,226)
rgb=np.clip(img,0,1)
sh=np.clip(1.35-np.abs(X)/1.7,0,1)*floor; rgb=rgb*(1-.55*sh)[...,None]
# ---- rails, sleepers and lamps, drawn with ink outlines
buf=np.ascontiguousarray(cv2.cvtColor((rgb*255).astype(np.uint8),cv2.COLOR_RGB2BGRA)); sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,h,buf,W*4); c=cairo.Context(sf); c.set_line_join(1); c.set_line_cap(1)
O=(.045,.035,.075)
def p(x,y,zz): return VX+x/zz*W, VY-y/zz*W
def poly(pts,f,lw=2.2):
    c.move_to(*pts[0]); [c.line_to(*q) for q in pts[1:]]; c.close_path(); c.set_source_rgb(*f); c.fill_preserve(); c.set_source_rgb(*O); c.set_line_width(lw); c.stroke()
def lit(zz,base):
    a=np.array([.15,.13,.24])
    for _,_,zl,i in lamps: a=a+np.array([1,.62,.32])*1.5/(8.6+(zz-zl)**2)
    a=a+np.array([.3,1,.72])*70/(70+(zz-ZE)**2)*.8; f=min(1,max(0,(zz-8)/40))**1.15*.72
    return tuple(np.clip(np.array(base)*a*1.5*(1-f)+np.array([.29,.77,.63])*f,0,1))
r2=np.random.default_rng(3); FL=-HC
for zz in np.arange(46,1.9,-.86):
    j=r2.uniform(-.05,.05); w=1.24+j; t=.06; g=.3; q=r2.uniform(.8,1.15); lw=max(.6,min(5,9/zz)); j*=.6
    poly([p(-w,FL+t,zz),p(w,FL+t,zz+j),p(w,FL-.02,zz+j),p(-w,FL-.02,zz)],lit(zz,(.22*q,.17*q,.17*q)),lw)
    poly([p(-w,FL+t,zz),p(w,FL+t,zz+j),p(w,FL+t,zz+g+j),p(-w,FL+t,zz+g)],lit(zz,(.33*q,.29*q,.29*q)),lw)
    if zz<12:
        for g1 in (-1.1,-.4,.2,.9): c.move_to(*p(g1,FL+t,zz+.1)); c.line_to(*p(g1+.26,FL+t,zz+.12)); c.set_source_rgba(.05,.04,.08,.5); c.set_line_width(lw*.4); c.stroke()
zs=[50,38,30,24,18,14,11,8.6,6.8,5.4,4.3,3.5,2.9,2.4,2]
for s in (-1,1):
    for a,b in zip(zs,zs[1:]):
        lw=max(.5,min(4.5,8/b)); x0=s*.78; q=x0-s*.07
        for pts,f in (([p(q,FL+.06,a),p(q,FL+.06,b),p(q,FL+.22,b),p(q,FL+.22,a)],(.24,.23,.29)),([p(x0-.07,FL+.22,a),p(x0-.07,FL+.22,b),p(x0+.07,FL+.22,b),p(x0+.07,FL+.22,a)],(.72,.74,.86))):
            c.move_to(*pts[0]); [c.line_to(*v) for v in pts[1:]]; c.close_path(); c.set_source_rgb(*lit((a+b)/2,f)); c.fill()
        for q1,y1 in ((x0-.07,.22),(x0+.07,.22),(q,.06)): c.move_to(*p(q1,FL+y1,a)); c.line_to(*p(q1,FL+y1,b)); c.set_source_rgb(*O); c.set_line_width(lw); c.stroke()
def lantern(x0,y0,zl):
    k=W/zl; cx,cy=p(x0,y0,zl); s=np.sign(x0); u=k*.1; lw=max(.8,min(5,u*.16)); wx=p(s*R,y0,zl)[0]
    for col_,m in ((O,2.6),((.36,.33,.40),1.1)): c.set_source_rgb(*col_); c.set_line_width(lw*m); c.move_to(wx,cy-u*1.2); c.curve_to(wx-s*u*1.2,cy-u*3.4,cx,cy-u*3.6,cx,cy-u*2.2); c.stroke()
    c.arc(cx,cy-u*2.1,u*.32,0,2*pi); c.set_source_rgb(*O); c.set_line_width(lw); c.stroke()
    g=cairo.LinearGradient(cx,cy-u*1.2,cx,cy+u*1.3); g.add_color_stop_rgb(0,.3,.72,1); g.add_color_stop_rgb(0,1,.72,.3); g.add_color_stop_rgb(.5,1,.95,.7); g.add_color_stop_rgb(1,1,.62,.22)
    c.move_to(cx-u*.75,cy-u*1.1); c.curve_to(cx-u*1.25,cy-u*.2,cx-u*1.15,cy+u*.9,cx-u*.7,cy+u*1.25); c.line_to(cx+u*.7,cy+u*1.25); c.curve_to(cx+u*1.15,cy+u*.9,cx+u*1.25,cy-u*.2,cx+u*.75,cy-u*1.1); c.close_path(); c.set_source(g); c.fill_preserve(); c.set_source_rgb(*O); c.set_line_width(lw*1.4); c.stroke()
    for q in (-.38,.38): c.move_to(cx+u*q*.9,cy-u*1.1); c.curve_to(cx+u*q*1.7,cy,cx+u*q*1.6,cy+u*.7,cx+u*q*.9,cy+u*1.25); c.set_line_width(lw*.9); c.stroke()
    poly([(cx-u*1.15,cy-u*1.05),(cx-u*.45,cy-u*1.85),(cx+u*.45,cy-u*1.85),(cx+u*1.15,cy-u*1.05)],(.42,.36,.38),lw*1.3); poly([(cx-u*.95,cy+u*1.2),(cx+u*.95,cy+u*1.2),(cx+u*.75,cy+u*1.65),(cx-u*.75,cy+u*1.65)],(.33,.28,.32),lw*1.3)
for x0,y0,zl,i in sorted(lamps,key=lambda q:-q[2]): lantern(x0,y0,zl)
sf.flush(); top=buf[...,:3].astype(np.float32)/255      # blue, green, red from here on
# glow round the lamps and the far light
Y4,X4=np.ogrid[0:h//4,0:W//4]; gl=np.zeros((h//4,W//4,3),np.float32); LP=[]
for x0,y0,zl,i in lamps:
    cx,cy=p(x0,y0,zl); LP.append((round(cx/W,3),round(cy/H,3),round(10/zl,1))); r=W/zl*.42/4; gl+=np.exp(-((X4-cx/4)**2+(Y4-cy/4)**2)/(r*r))[...,None]*np.array([.16,.42,.8],np.float32)*.6
dd=((X4-VX/4)**2+(Y4-VY/4)**2)/(W/4)**2; gl+=(np.exp(-dd/.0016)*.95+np.exp(-dd/.016)*.4+np.exp(-dd/.09)*.12)[...,None]*np.array([.66,1.,.6],np.float32)
gl=cv2.resize(gl.astype(np.float32),(W,h)); top=1-(1-np.clip(top,0,1))*(1-np.clip(gl,0,1))
# mist lying on the rails
m=noise((h,W),190,21)*.5+noise((h,W),74,22)*.32+noise((h,W),30,23)*.18; m=cv2.GaussianBlur(np.clip((m-.44)*3.2,0,1).astype(np.float32),(0,0),7); mist=m*np.exp(-((yy-H*.335)/(H*.05))**2)*np.exp(-((xx-VX)/(W*.42))**2)*.36; top=top*(1-mist[...,None])+np.array([.74,.80,.55],np.float32)*mist[...,None]
top=top*np.clip(1.12-(((xx-VX)/W)**2*1.15+np.clip((VY-yy)/H,0,1)**2*3.2),.5,1)[...,None]
small=cv2.resize(top.astype(np.float32),(W//S,h//S),interpolation=cv2.INTER_AREA)
# ---- onto the yard's foreground rails, dark and calm in the middle like the other areas
yard=cv2.imread(f'{ART}/area-night-yard.webp').astype(np.float32)/255; w,Hh=W//S,H//S; dark=np.array([30,19,20],np.float32)/255
out=np.zeros((Hh,w,3),np.float32)+dark; yv=np.arange(Hh)[:,None,None]/Hh
a=np.clip((.475-yv)/.13,0,1); a=a*a*(3-2*a); sm=np.zeros_like(out); sm[:small.shape[0]]=small; out=out*(1-a)+sm*a
fg=yard*np.array([1.05,.86,.98],np.float32); g=fg.mean(2,keepdims=True); fg=fg*.8+g*np.array([1.2,.86,1.02],np.float32)*.24
xh=np.arange(w)[None,:,None]/w; near=np.exp(-(((xh-.93)/.07)**2+((yv-.8)/.05)**2)); fg=fg*(1-near)+yard*near
b=np.clip((yv-.705)/.1,0,1); b=b*b*(3-2*b); out=out*(1-b)+fg*b
cv2.imwrite(OUT,(np.clip(out,0,1)*255).astype(np.uint8)); print(LP)
