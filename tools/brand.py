# The icon and banners on Mark's colour, #4B5C6B (January 1, 2027: the same for all his apps): python3 tools/brand.py. Pictures go to art/brand/out/; then copy them as at the end.
# The light has the game's four colours and no others: red, gold, green, blue (RGB in src/draw.js).
import numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
os.makedirs('art/brand/out',exist_ok=True); SL=np.array([75,92,107.]); BF=''
def flat(w,h): return Image.new('RGB',(w,h),(75,92,107))
def shadow(base,mask,dx,dy,blur,k):
    m=Image.new('L',base.size); m.paste(mask,(dx,dy)); m=m.filter(ImageFilter.GaussianBlur(blur)); a=np.asarray(base).astype(float); return Image.fromarray((a*(1-np.asarray(m)[...,None]/255*k)).astype('uint8'))
def beam(im,o,reach,a0=10,a1=38,cols=((255,82,92),(255,198,104),(74,232,128),(70,176,255))):
    W,H=im.size; k=2; y,x=np.mgrid[0:H*k,0:W*k].astype(np.float32)/k; dx,dy=x-o[0],y-o[1]; r=np.hypot(dx,dy); th=np.degrees(np.arctan2(dy,dx)); st=(a1-a0)/4; u=(th-a0)/st; soft=np.clip(.9/np.maximum(r*np.radians(st),1),.03,.5)*1.2+.03
    col=np.zeros((H*k,W*k,3),np.float32); tot=np.zeros((H*k,W*k),np.float32); g=lambda v:np.clip(v,0,1)*np.clip(v,0,1)*(3-2*np.clip(v,0,1))
    for i,c in enumerate(cols): w=g((u-i)/soft/2+.5)*g((i+1-u)/soft/2+.5); col+=w[...,None]*np.array(c,np.float32); tot+=w
    col/=np.maximum(tot,1e-4)[...,None]; t=np.clip(tot,0,1); rng=np.random.default_rng(4); streak=1+(np.interp(np.clip(u,0,4)/4*719,range(720),nd.gaussian_filter1d(rng.normal(size=720),3)*.16))*np.clip((r-reach*.35)/reach,0,1)
    white=np.exp(-(r/(reach*.3))**1.3)[...,None]; c=col*streak[...,None]*(1-white)+255*white; al=t*np.clip(r/(reach*.02),0,1)*np.clip(.97-.25*r/reach/1.6,.55,1)*(dx>0); glow=np.exp(-(r/(reach*.085))**2)
    b=np.asarray(im.resize((W*k,H*k),Image.BICUBIC)).astype(np.float32); z=b*(1-al[...,None])+np.clip(c,0,255)*al[...,None]; z=z+(255-z)*(glow*.85)[...,None]; return Image.fromarray(np.clip(z,0,255).astype('uint8')).resize((W,H),Image.LANCZOS)
# ---------- Bright Freight
# The icons (3.5): the engine turned to the side, from Mark's painting on the same slate, its headlight throwing the four colours to the right edge.
p=np.asarray(Image.open(BF+'art/v3.5/icon-clean.png').convert('RGB')).copy(); p[np.abs(p.astype(int)-[75,92,107]).max(-1)<=4]=(75,92,107)   # the painted slate, made exactly the flat one: no box shows
LAMP=(1240,778)   # the headlight, in the painting
def bficon(size,k,cx,cy):   # k: how large the painting is on a 2048 square; (cx,cy): the place in it that goes to the middle
    S=2048; n=round(2048*k); x=round(S/2-cx*k); y=round(S/2-cy*k); e=Image.fromarray(p).resize((n,n),Image.LANCZOS); b=flat(S,S); b.paste(e,(x,y))
    # left of the painting the engine's body simply goes on: a launcher that slides the layers must never show where the picture ends
    if x>0: b.paste(e.crop((0,0,1,n)).resize((x,n)),(0,y))
    o=(x+LAMP[0]*k,y+LAMP[1]*k); b=beam(b,o,(S-o[0])*1.25,-6,26)
    return b.resize((size,size),Image.LANCZOS)
# square icons; the maskable one keeps nose, windows and headlight inside a circle of 40%, the Android front inside the launcher's circle (a third)
bficon(1024,.98,1100,1040).save('art/brand/out/bf-icon-1024.png'); bficon(1024,.98,1100,1040).save('art/brand/out/bf-mask-1024.png'); bficon(864,.86,1150,945).save('art/brand/out/bf-front-864.png')
bn=Image.open(BF+'art/v3.4/banner.webp').convert('RGB'); bm=Image.open('art/brand/banner-matte.png').convert('L'); d=Image.new('L',(4096,2000)); P=[(412,186),(432,181),(449,184),(456,187),(471,199),(476,205),(491,216),(491,250),(500,251),(503,258),(503,300),(412,300)]; ImageDraw.Draw(d).polygon([(x*4,y*4) for x,y in P],fill=255); d=d.resize((1024,500),Image.LANCZOS); M=np.maximum(np.asarray(bm),np.asarray(d)).astype(float); M=np.clip((M-22)*255/205,0,255); M[:,545:]=0
# the old haze on the nose loses its rainbow tints
a=np.asarray(bn).astype(float); yy,xx=np.mgrid[0:500,0:1024]; th=np.degrees(np.arctan2(yy-212,xx-425)); inb=(xx>432)&(th>-8)&(th<32)&(xx<510); g=a.max(-1,keepdims=True); w=nd.gaussian_filter(inb.astype(float),2)[...,None]*np.clip((a.min(-1,keepdims=True)-150)/40,0,1); a=a*(1-w)+(g*np.array([1,.97,.92]))*w; bn2=Image.fromarray(a.astype('uint8')); M=Image.fromarray(M.astype('uint8'))
def named(im,w,x,y):
    L=Image.open(BF+'art/logo.webp').convert('RGBA'); L=L.resize((w,round(w*L.height/L.width)),Image.LANCZOS); im=shadow(im,L.getchannel('A'),x+w//90,y+w//40,w//40,.55); im.paste(L,(x,y),L); return im
def bfbanner(W,H,k,ox,oy,lw,lx,ly):   # k: the engine's size; ox, oy: its place
    b=flat(W,H); n=(round(1024*k),round(500*k)); e=bn2.resize(n,Image.LANCZOS); mm=M.resize(n,Image.LANCZOS); q=Image.new('L',(W,H)); pts=[(-60,330),(200,395),(350,436),(500,446),(545,440),(470,462),(320,470),(0,395),(-60,380)]; ImageDraw.Draw(q).polygon([(ox+x*k,oy+y*k) for x,y in pts],fill=255); b=shadow(b,q,0,0,round(11*k),.5); b.paste(e,(ox,oy),mm); b=beam(b,(ox+426*k,oy+211*k),620*k); return named(b,lw,lx,ly)
bfbanner(1024,500,1,0,14,418,588,22).save('art/brand/out/bf-banner-1024x500.png'); bfbanner(1200,630,1.19,0,26,490,688,36).save('art/brand/out/bf-share-1200x630.png')
R=Image.LANCZOS; g=lambda n:Image.open('art/brand/out/'+n).convert('RGB'); i=g('bf-icon-1024.png')
for n in (180,192,512): i.resize((n,n),R).save(f'icon-{n}.png',optimize=True)
i.resize((512,512),R).convert('RGBA').save('store/icon-512.png',optimize=True); g('bf-mask-1024.png').resize((512,512),R).save('icon-maskable-512.png',optimize=True)
for d_,n in (("mdpi",108),("hdpi",162),("xhdpi",216),("xxhdpi",324),("xxxhdpi",432)): g('bf-front-864.png').resize((n,n),R).save(f'android/app/src/main/res/mipmap-{d_}/ic_front.webp',lossless=True)
# the store banner and the link picture stay as they are unless asked for: python3 tools/brand.py --banner
if '--banner' in sys.argv: g('bf-banner-1024x500.png').save('store/play-banner-1024x500.png',optimize=True); g('bf-share-1200x630.png').save('share.jpg',quality=92,optimize=True)
