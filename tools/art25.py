# The pictures of version 2.5, made from Mark's paintings in art/v2.5: python3 tools/art25.py
from PIL import Image, ImageFilter
import numpy as np, os
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; A=H+'art/v2.5/'; S=H+'src/art/'; SZ=384
op=lambda n:Image.open(A+n+'.webp').convert('RGB')
def card(name,box,to):
    im=op(name).crop(box); w,h=im.size; s=min(w,h); im=im.crop(((w-s)//2,(h-s)//2,(w+s)//2,(h+s)//2)).resize((SZ,SZ),Image.LANCZOS); im.save(S+'cards/'+to+'.webp',quality=80,method=6)
card('card-paint-shop',(60,120,900,960),'dye'); card('card-gold-ticket',(330,260,850,780),'ticket'); card('card-weighbridge',(70,60,950,940),'weigh'); card('card-double-header',(112,190,912,990),'header'); card('card-runaway-boiler',(110,60,900,850),'boiler')
# Cuts out the magenta behind a picture and takes its tint off the edges.
def key(im):
    a=np.asarray(im).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.clip((np.minimum(r,b)-g)/255,0,1); al=1-np.clip((m-.12)/.62,0,1)
    edge=(al<.995)&(al>.02); col=(a-(1-al[...,None])*np.array([255,0,255]))/np.maximum(al,.02)[...,None]; o=a.copy(); o[edge]=np.clip(col[edge],0,255); lim=o[...,1]*1.25+20; e=m>.05
    o[...,2]=np.where(e,np.minimum(o[...,2],lim),o[...,2]); o[...,0]=np.where(e,np.minimum(o[...,0],lim*1.6),o[...,0]); return Image.fromarray(np.dstack([np.clip(o,0,255),al*255]).astype('uint8'),'RGBA')
def runs(im,least=8):
    al=np.asarray(im.getchannel('A'))>60; out=[]; st=None
    for k,v in enumerate(list(al.any(0))+[False]):
        if v and st is None: st=k
        if not v and st is not None:
            if k-st>least: rows=np.where(al[:,st:k].any(1))[0]; out.append((st,int(rows[0]),k,int(rows[-1])+1))
            st=None
    return out
# The hot and the jewelled numbers go into the same places as the gold ones, so the style sheet needs no new measures.
old=Image.open(S+'digits.webp').convert('RGBA'); cells=runs(old); assert len(cells)==11,cells
for n,to in (('numerals-hot','digits-hot'),('numerals-jewel','digits-jewel')):
    im=key(op(n)); got=runs(im); assert len(got)==11,(n,got); out=Image.new('RGBA',old.size)
    for (a,b,c,d),q in zip(cells,got): out.alpha_composite(im.crop(q).resize((c-a,d-b),Image.LANCZOS),(a,b))
    out.save(S+to+'.webp',quality=88,method=6)
op('light-burst').resize((560,560),Image.LANCZOS).save(S+'burst.webp',quality=78,method=6)
op('light-burst-colour').resize((1050,450),Image.LANCZOS).save(S+'burst-colour.webp',quality=78,method=6)
m=key(op('medal-final')); m=m.crop(m.getchannel('A').point(lambda v:255*(v>40)).getbbox()); m.resize((round(420*m.width/m.height),420),Image.LANCZOS).save(S+'medal-final.webp',quality=86,method=6)
def trim(im,by): return im.crop((by,by,im.width-by,im.height-by))
trim(op('timetable-climb'),20).save(S+'scenes/climb.webp',quality=80,method=6); trim(op('true-ending'),18).save(S+'scenes/dawn.webp',quality=80,method=6)
