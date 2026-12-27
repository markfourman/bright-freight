from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np, os, math
N='/home/claude/newart/'; G=N+'0351c7f2-game_art_assets/'; C=N+'25d20dba-playing-card-assets/input_file_'; P=N+'3c64e9b2-poster_style_images/'; A='/home/claude/bright-freight/art/'; O='/home/claude/bright-freight/src/art/cards/'; os.makedirs(O,exist_ok=True)
SZ=384
def sq(im,box=None):
    if box: im=im.crop(box)
    w,h=im.size; s=min(w,h); im=im.crop(((w-s)//2,(h-s)//2,(w+s)//2,(h+s)//2)); up=s<SZ
    im=im.convert('RGB').resize((SZ,SZ),Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(3,90,2)) if up else im
op=lambda p:Image.open(p).convert('RGB')
b=lambda p,m:sq(op(p),(m,m,1024-m,1024-m))
art={
'mirror':b(C+'8.png',96),'splitter':b(C+'15.png',80),'red':b(P+'02_ruby_signal_lens.png',60),'green':b(C+'16.png',84),'blue':b(P+'03_sapphire_signal_lens.png',60),
'prism':b(G+'21_glass_pyramid_1x1.png',20),'express':b(P+'04_teal_express_engine.png',10),'double':b(G+'22_containers_wagon_1x1.png',70),'back':b(P+'05_uturn_railway_track.png',60),
'cross':b(C+'18.png',84),'safety':b(G+'23_iron_chest_1x1.png',90),'convoy':b(P+'06_lamp_lit_freight_wagons.png',60),'flare':b(C+'19.png',60)}
def crop(n,box): return sq(Image.open(A+n+'.webp').convert('RGB'),box)
art.update({
'signal':crop('area-night-yard',(395,190,665,460)),'weigh':crop('screen-shop',(440,385,590,535)),'lantern':crop('area-drowned-harbour',(400,1070,674,1344)),
'whistle':crop('title',(190,560,790,1160)),'crane':crop('area-drowned-harbour',(50,40,350,340)),'coal':crop('area-ember-forge',(0,370,240,610)),'lever':crop('story-2b-director-at-the-switch',(744,30,1344,630)),
'relief':crop('story-3-workers-forget',(130,230,600,700)),
'night':crop('area-night-yard',(130,30,530,430)),'jit':sq(op(G+'15_yard_desktop_16x9_v1.png'),(230,90,440,300)),'ftl':crop('story-4-crates-of-daylight',(790,250,1190,650)),'wrap':sq(op(G+'10_yard_title_9x16_v2.png'),(190,400,570,780)),
'backhaul':sq(op(G+'08_banner_16x9_v4.png'),(700,130,1300,730)),'split':sq(op(G+'10_yard_title_9x16_v2.png'),(150,680,610,1140)),'mystery':crop('story-4-crates-of-daylight',(0,430,330,756)),
'savings':crop('screen-shop',(230,150,530,450)),'spectrum':crop('story-6-ending',(60,0,480,420)),'trophy':crop('beast-griffin',None),'overtime':crop('story-7-station',(420,250,900,730)),
'crew':crop('story-4-crates-of-daylight',(480,300,900,720)),'heavy':crop('area-drowned-harbour',(420,40,756,376)),'thin':crop('story-3-workers-forget',(790,280,1090,580)),'glazier':crop('screen-shop',(130,215,268,353)),
'bulk':crop('screen-shop',(560,150,756,346)),'returns':crop('screen-shop',(60,390,300,560)),'light':sq(op(G+'06_banner_16x9_v2.png'),(80,60,680,660)),
'round':crop('story-1-great-lamp',None),'customs':crop('beast-watcher',None)})
# Quick repair: his painted tools on workshop dark. Paint shop: drawn here, there is no painting of it yet.
bg=crop('screen-shop',(0,620,700,1320)); t=Image.open(A+'icon-tools.webp').convert('RGBA'); t.thumbnail((330,330)); g=Image.new('RGB',(SZ,SZ),'#1d3b40'); Y,X=np.mgrid[0:SZ,0:SZ]; d=np.hypot(X-192,Y-192)/260
def glow(c0,c1): return Image.fromarray((np.array(c0)*(1-np.clip(d,0,1))[...,None]+np.array(c1)*np.clip(d,0,1)[...,None]).astype('uint8'))
w=glow((44,104,108),(10,26,34)).convert('RGBA'); w.alpha_composite(t,((SZ-t.width)//2,(SZ-t.height)//2)); art['repair']=w.convert('RGB')
import cairocffi as cairo
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,SZ,SZ); x=cairo.Context(s); x.set_line_join(1); x.set_line_cap(1)
def hexa(h): return [int(h[i:i+2],16)/255 for i in (1,3,5)]
def ink(w=9): x.set_source_rgb(*hexa('#17100e')); x.set_line_width(w); x.stroke()
def tin(cx,cy,r,col,lite):
    h=r*1.35; x.save(); x.translate(cx,cy)
    g=cairo.LinearGradient(-r,0,r,0); 
    for o,c in ((0,'#6d747b'),(.3,'#cfd6d8'),(.6,'#8d979d'),(1,'#454c54')): g.add_color_stop_rgb(o,*hexa(c))
    x.move_to(-r,0); x.line_to(-r,h); x.curve_to(-r,h+r*.45,r,h+r*.45,r,h); x.line_to(r,0); x.close_path(); x.set_source(g); x.fill_preserve(); ink()
    x.move_to(-r,h*.3); x.line_to(-r,h*.8); x.curve_to(-r,h*.8+r*.42,r,h*.8+r*.42,r,h*.8); x.line_to(r,h*.3); x.curve_to(r,h*.3+r*.42,-r,h*.3+r*.42,-r,h*.3); x.set_source_rgb(*hexa(col)); x.fill_preserve(); ink(6)
    x.save(); x.scale(1,.34); x.arc(0,0,r,0,7); x.restore(); x.set_source_rgb(*hexa('#b98a3a')); x.fill_preserve(); ink()
    x.save(); x.scale(1,.34); x.arc(0,0,r*.8,0,7); x.restore(); x.set_source_rgb(*hexa(lite)); x.fill_preserve(); ink(5)
    for dx,l in ((-.55,.55),(.1,.85),(.6,.4)):   # drips
        x.move_to(dx*r-r*.12,r*.28); x.line_to(dx*r-r*.12,r*.28+l*h*.6); x.curve_to(dx*r-r*.12,r*.28+l*h*.6+r*.2,dx*r+r*.12,r*.28+l*h*.6+r*.2,dx*r+r*.12,r*.28+l*h*.6); x.line_to(dx*r+r*.12,r*.28); x.close_path(); x.set_source_rgb(*hexa(lite)); x.fill_preserve(); ink(4)
    x.restore()
def splash(pts,col,lite):
    x.move_to(*pts[0]); 
    for k in range(1,len(pts),3): x.curve_to(*pts[k],*pts[k+1],*pts[k+2])
    x.set_source_rgb(*hexa('#17100e')); x.set_line_width(40); x.stroke_preserve(); x.set_source_rgb(*hexa(col)); x.set_line_width(27); x.stroke_preserve(); x.set_source_rgb(*hexa(lite)); x.set_line_width(8); x.stroke()
splash([(110,190),(60,110),(130,40),(215,75)],'#d63a2c','#ff8a6e'); splash([(275,190),(340,120),(300,30),(190,60)],'#2f74d8','#8fc2ff'); splash([(192,215),(130,150),(250,130),(190,60)],'#2fa552','#8ff0a0')
tin(96,205,62,'#c33225','#ee5a44'); tin(288,205,62,'#2660bd','#4f97f2'); tin(192,232,68,'#23893f','#4fce6c')
dy=Image.frombuffer('RGBA',(SZ,SZ),bytes(s.get_data()),'raw','BGRA',0,1); w=glow((86,60,110),(18,12,30)).convert('RGBA'); w.alpha_composite(dy); art['dye']=w.convert('RGB')
# Gold ticket: drawn here too, over the headlight's rays.
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,SZ,SZ); x=cairo.Context(s); x.set_line_join(1); x.set_line_cap(1); x.translate(192,196)
for k in range(12):
    a=k*math.pi/6; x.move_to(0,0); x.line_to(330*math.cos(a-.13),330*math.sin(a-.13)); x.line_to(330*math.cos(a+.13),330*math.sin(a+.13)); x.close_path()
x.set_source_rgba(1,.82,.4,.28); x.fill(); x.rotate(-.24)
def shape(q):
    X,Y,r=150-q,84-q,24+q*.4; x.new_path(); x.move_to(-X+14,-Y); x.line_to(X-14,-Y); x.arc(X,-Y,14,math.pi,math.pi/2) if 0 else x.line_to(X,-Y+14); x.line_to(X,-r); x.arc_negative(X,0,r,-math.pi/2,math.pi/2); x.line_to(X,Y-14); x.line_to(X-14,Y); x.line_to(-X+14,Y); x.line_to(-X,Y-14); x.line_to(-X,r); x.arc_negative(-X,0,r,math.pi/2,-math.pi/2); x.line_to(-X,-Y+14); x.close_path()
x.save(); x.translate(8,14); shape(0); x.set_source_rgba(0,0,0,.4); x.fill(); x.restore()
g=cairo.LinearGradient(-150,-84,120,84)
for o,c in ((0,'#fff2b4'),(.35,'#ffcf48'),(.6,'#f0a020'),(.8,'#ffd968'),(1,'#c97a14')): g.add_color_stop_rgb(o,*hexa(c))
shape(0); x.set_source(g); x.fill_preserve(); ink(11); shape(17); x.set_source_rgb(*hexa('#8f4a10')); x.set_line_width(4); x.stroke()
for X in (-92,92): x.set_dash([7,9]); x.move_to(X,-66); x.line_to(X,66); x.set_source_rgb(*hexa('#8f4a10')); x.set_line_width(4); x.stroke()
x.set_dash([]); x.arc(0,0,50,0,7); x.set_source_rgb(*hexa('#fff0b8')); x.fill_preserve(); ink(6)
for k in range(10): r=38 if k%2==0 else 17; a=-math.pi/2+k*math.pi/5; (x.move_to if k==0 else x.line_to)(r*math.cos(a),r*math.sin(a))
x.close_path(); x.set_source_rgb(*hexa('#d5442f')); x.fill_preserve(); ink(5)
for X,Y,q in ((-128,-104,15),(140,96,12),(70,-118,9)):
    x.move_to(X,Y-q*1.6); x.curve_to(X,Y,X,Y,X+q*1.6,Y); x.curve_to(X,Y,X,Y,X,Y+q*1.6); x.curve_to(X,Y,X,Y,X-q*1.6,Y); x.curve_to(X,Y,X,Y,X,Y-q*1.6); x.set_source_rgb(1,1,.92); x.fill()
tk=Image.frombuffer('RGBA',(SZ,SZ),bytes(s.get_data()),'raw','BGRA',0,1); w=glow((96,40,60),(26,12,26)).convert('RGBA'); w.alpha_composite(tk); art['ticket']=w.convert('RGB')
# Fragile: his painted prism, cracked.
w=glow((98,58,40),(24,12,18)).convert('RGBA'); f=Image.open(A+'icon-prism.webp').convert('RGBA'); f.thumbnail((330,330)); w.alpha_composite(f,((SZ-f.width)//2,(SZ-f.height)//2+4)); dr=ImageDraw.Draw(w)
for pts in ([(214,70),(196,132),(226,168),(188,222),(214,262),(180,330)],[(226,168),(272,196),(286,240)],[(188,222),(140,240),(112,286)],[(196,132),(160,158)]):
    dr.line(pts,fill='#17100e',width=11,joint='curve'); dr.line(pts,fill='#ffffff',width=4,joint='curve')
art['fragile']=w.convert('RGB')
for k,i in art.items(): i.save(O+k+'.webp',quality=80,method=6)
# --- cut out the magenta
def key(p,box=None):
    im=np.asarray(Image.open(p).convert('RGB')).astype(float); r,g,bl=im[...,0],im[...,1],im[...,2]; m=np.clip((np.minimum(r,bl)-g)/255,0,1); a=1-np.clip((m-.12)/.62,0,1)
    out=np.zeros(im.shape[:2]+(4,)); spill=np.maximum(np.minimum(r,bl)-g,0)*(a<.995); 
    f=np.maximum(a,.02)[...,None]; col=(im-(1-a[...,None])*np.array([255,0,255]))/f; edge=(a<.995)&(a>.02); base=im.copy(); base[edge]=np.clip(col[edge],0,255); lim=base[...,1]*1.25+20
    e2=(m>.05); base[...,2]=np.where(e2,np.minimum(base[...,2],lim),base[...,2]); base[...,0]=np.where(e2,np.minimum(base[...,0],lim*1.6),base[...,0]); out[...,:3]=base; out[...,3]=a*255
    i=Image.fromarray(np.clip(out,0,255).astype('uint8'),'RGBA'); return i
fr={}
for n,p in (('frame',C+'10.png'),('frame-polished',C+'12.png'),('frame-exclusive',G+'14_card_frame_magenta.png')):
    i=key(p); bb=i.getchannel('A').point(lambda v:255*(v>40)).getbbox(); i=i.crop(bb); al=np.asarray(i.getchannel('A')); cy=int(i.height*.38); row=al[cy]; mid=i.width//2; l=mid; 
    while row[l]<40: l-=1
    rr=mid
    while row[rr]<40: rr+=1
    col=al[:,mid]; tp=cy
    while col[tp]<40: tp-=1
    bt=cy
    while col[bt]<40: bt+=1
    print(n,i.size,'window',[round(v,4) for v in (l/i.width,tp/i.height,rr/i.width,bt/i.height)]); fr[n]=i
def hue(i,f):
    a=np.asarray(i).astype(float); return Image.fromarray(np.clip(f(a),0,255).astype('uint8'),'RGBA')
def red(a):
    b=a.copy(); r,g,bl=a[...,0],a[...,1],a[...,2]; cool=np.clip((np.maximum(g,bl)-r+18)/40,0,1)*(a[...,:3].mean(-1)<175); y=a[...,:3].mean(-1); 
    for c,(k) in enumerate((1.75,.55,.45)): b[...,c]=a[...,c]*(1-cool)+y*k*cool
    return b
fr['frame-action']=hue(fr['frame'],red)
for n,i in fr.items(): i=i.resize((420,round(420*i.height/i.width)),Image.LANCZOS); i.save(O+n+'.webp',quality=84,method=6)
op(C+'13.png').crop((6,6,858,1146)).resize((420,562),Image.LANCZOS).save(O+'reverse.webp',quality=80,method=6)
# digits
d=key(G+'13_numerals_0_9_comma_magenta.png'); al=np.asarray(d.getchannel('A')); cols=(al>40).any(0); runs=[]; st=None
for k,v in enumerate(cols):
    if v and st is None: st=k
    if not v and st is not None: runs.append((st,k)); st=None
runs=[q for q in runs if q[1]-q[0]>12]; rows=np.where((al>40).any(1))[0]; print('digits',runs,rows[0],rows[-1])
d.crop((0,rows[0]-2,d.width,rows[-1]+3)).save('/tmp/w/digits.png')
W=Image.new('RGB',(1600,1330),'#345'); 
for k,(n,i) in enumerate(art.items()): W.paste(i.resize((158,158)),((k%10)*160,(k//10)*160))
for k,(n,i) in enumerate(fr.items()): j=i.copy(); j.thumbnail((300,400)); W.paste(j,(k*310,810),j)
j=d.resize((d.width*600//d.width//1,d.height*600//d.width)); W.paste(j.crop((0,60,600,200)),(990,1190),j.crop((0,60,600,200))); W.save('/tmp/w/cards.png'); print(list(art))
