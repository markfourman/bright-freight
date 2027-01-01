# The icon and banners on Mark's colour, #4B5C6B (January 1, 2027: the same for all his apps): python3 tools/brand.py. Pictures go to art/brand/out/; then copy them as at the end.
# The light has the game's four colours and no others: red, gold, green, blue (RGB in src/draw.js).
import numpy as np, os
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
ic=Image.open(BF+'art/v3.4/icon.webp').convert('RGB'); m=np.asarray(Image.open('art/brand/icon-matte.png')).astype(float).copy(); yy=np.arange(1024)[:,None]; m*=np.clip((932-yy)/8,0,1); m=np.clip((m-24)*255/205,0,255); IM=Image.fromarray(m.astype('uint8'))
def bficon(size,k):   # k: how large the engine is
    S=2048; n=round(1024*2*k); e=ic.resize((n,n),Image.LANCZOS); mm=IM.resize((n,n),Image.LANCZOS); bb=mm.point(lambda v:255 if v>90 else 0).getbbox(); x=S//2-(bb[0]+bb[2])//2; y=S//2-(bb[1]+bb[3])//2
    b=flat(S,S); q=Image.new('L',(S,S)); bw=(bb[2]-bb[0]); cy=y+bb[3]-int(bw*.035); ImageDraw.Draw(q).ellipse((S//2-bw*.56,cy-bw*.07,S//2+bw*.56,cy+bw*.085),fill=255); b=shadow(b,q,0,0,S//55,.5); b.paste(e,(x,y),mm)
    return b.resize((size,size),Image.LANCZOS)
bficon(1024,1.13).save('art/brand/out/bf-icon-1024.png'); bficon(1024,.93).save('art/brand/out/bf-mask-1024.png'); bficon(864,.76).save('art/brand/out/bf-front-864.png')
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
g('bf-banner-1024x500.png').save('store/play-banner-1024x500.png',optimize=True); g('bf-share-1200x630.png').save('share.jpg',quality=92,optimize=True)
