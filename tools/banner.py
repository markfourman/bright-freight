# Makes the Play Store banner from Mark's blue engine and the painted name. python3 tools/banner.py <engine picture> <out.png>
import sys, numpy as np, cv2
eng=cv2.imread(sys.argv[1])[:,:,:3].astype(np.float32); logo=cv2.imread('art/logo.webp',cv2.IMREAD_UNCHANGED).astype(np.float32); K=2; W,H=1024*K,500*K
Z=652*K; ox,oy=-46*K,-80*K; n=eng.shape[0]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); u=(xx-ox)/Z; v=(yy-oy)/Z; sx,sy=.655,.425   # u, v: place in the picture; s: the lamp
inside=cv2.remap(eng,u*n,v*n,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# Past the picture's edge, the light carries on: each ray keeps the colour it had at the edge
th=np.arctan2(v-sy,u-sx); r=np.hypot(u-sx,v-sy); ct,st=np.cos(th),np.sin(th); e=1e-6
lim=np.minimum(np.where(ct>0,(.955-sx)/np.maximum(ct,e),9),np.where(st>0,(.9-sy)/np.maximum(st,e),(sy-.10)/np.maximum(-st,e))); cx,cy=.79,.5
q=np.minimum(lim,.42)*.97; ray=0
for k in range(5): ray=ray+cv2.remap(cv2.GaussianBlur(eng,(0,0),3+k),((sx+ct*q*(1-.05*k))*n).astype(np.float32),((sy+st*q*(1-.05*k))*n).astype(np.float32),cv2.INTER_LINEAR)/5
far=np.clip((r-.3)/.55,0,1)[...,None]; navy=np.array([74,38,24],np.float32); lum=ray.max(2,keepdims=True)/255; ray=ray*(1-.55*far*(1-lum))+navy*.55*far*(1-lum); ray=ray*(1-.25*far)
m=np.clip((r/np.maximum(lim,e)-.74)/.24,0,1)*(xx>420*K); m=cv2.GaussianBlur((m*m*(3-2*m)).astype(np.float32),(0,0),5)[...,None]; out=inside*(1-m)+ray*m
# a soft dark patch, then the painted name
w=452*K; h=int(w*logo.shape[0]/logo.shape[1]); L=cv2.resize(logo,(w,h),interpolation=cv2.INTER_AREA); x0,y0=W-w-20*K,(H-h)//2+4*K; a=np.zeros((H,W),np.float32); a[y0:y0+h,x0:x0+w]=L[...,3]/255; col=np.zeros((H,W,3),np.float32); col[y0:y0+h,x0:x0+w]=L[...,:3]
sh=np.maximum(cv2.GaussianBlur(np.roll(a,8*K,0),(0,0),9*K)*.7,cv2.GaussianBlur(a,(0,0),30*K)*.45)[...,None]; out=out*(1-sh)+np.array([34,18,12],np.float32)*sh; out=out*(1-a[...,None])+col*a[...,None]
cv2.imwrite(sys.argv[2],np.clip(cv2.resize(out,(1024,500),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8))
