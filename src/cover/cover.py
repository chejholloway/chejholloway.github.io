# Needs: pip install numpy scipy pillow pymatting. Run: python cover.py
# mask.png is the cut-out, made with rembg (birefnet-portrait) on this computer.
# Add "color" to make cover-color.webp here instead, with the photo's own colors kept.
# STR is how strong the dots show, CELL is how big they are.
# Cover portrait: cut-out, black and white, a printed-page dot screen, red light on the edges.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from pymatting import estimate_foreground_ml
from pathlib import Path
HERE=Path(__file__).parent;OUT=HERE.parent.parent/'art'/'cover.webp';STR=.28;CELL=6.5
COLOR='color' in sys.argv[1:]
if COLOR:OUT=HERE/'cover-color.webp'
G=nd.gaussian_filter;W=1200
im=Image.open(HERE.parents[2]/'My art for the website/me/chejholloway.png').convert('RGB').crop((0,0,558,652));im=im.resize((im.width*3,im.height*3),Image.LANCZOS);H=round(im.height*W/im.width)
c=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(float)/255
def mk():return np.asarray(Image.open(HERE/'mask.png').convert('L').resize((W,H),Image.LANCZOS)).astype(float)/255
a=np.clip(mk(),0,1)
# choke a hair, so no strip of the old background rides along
a=np.clip((G(a,1.1)-.30)/.62,0,1);a=a*a*(3-2*a)
F=estimate_foreground_ml(c,np.clip(a,0,1))
yy,xx=np.mgrid[0:H,0:W]
# black and white by how bright each color really looks, so skin keeps its true depth
L=np.clip(F@[.299,.587,.114],0,1)
# local contrast on two scales: brings back bite lost in the enlargement
L=np.clip(L+(L-G(L,1.6))*.20+(L-G(L,40))*.10,0,1)
t=np.clip((L-.045)/.90,0,1)
t=t*.70+(t*t*(3-2*t))*.30
t=np.where(t>.80,.80+(t-.80)*.60,t)   # hold the highlights
# dot screen, 45 degrees, like a printed plate
r=np.pi/4;u=(xx*np.cos(r)+yy*np.sin(r))*np.pi/CELL*1.0;v=(-xx*np.sin(r)+yy*np.cos(r))*np.pi/CELL
scr=(np.cos(2*u)+np.cos(2*v))/4+.5
dot=np.clip((t-scr)*2.6+.5,0,1)
mid=4*t*(1-t)
k=STR*(.25+.75*mid)
rng=np.random.default_rng(7);g=G(rng.normal(size=(H,W)),.7);g/=g.std()
p=np.clip(t*(1-k)+dot*k+g*.022*(.4+mid),0,1)
rgb=np.dstack([p]*3)
if COLOR:
    # each spot's own color from the photo, at the brightness of the print
    S=G(F,(1.2,1.2,0));tint=S/np.maximum(S@[.299,.587,.114],.03)[...,None]
    rgb=np.clip(p[...,None]*tint,0,1)
# the red room wraps onto the outline
inn=nd.distance_transform_edt(a>.5)
w=(1-np.clip(inn/34,0,1))**2*.46
red=np.array([.44,.05,.05]);rgb=rgb*(1-w[...,None])+(rgb*.4+red*(.25+.75*p[...,None])*.7)*w[...,None]
# shadow behind, so the cut-out sits in the page
sh=np.clip(G(nd.shift(a,(14,0),order=0,mode='nearest'),34),0,1)*.46
oa=a+sh*(1-a);col=(rgb*a[...,None]+np.array([.12,.01,.01])*(sh*(1-a))[...,None])/np.maximum(oa,1e-4)[...,None]
def ease(v):v=np.clip(v,0,1);return v*v*v*(v*(6*v-15)+10)
# shoulders dissolve into dots toward the sides and bottom, instead of blurring out
d=np.minimum(xx,W-1-xx)/W
f=np.clip((d-.012)/.17,0,1)*np.clip((H-yy)/(H*.16)+.25,0,1)
oa=oa*np.clip((f-scr)*3.2+f,0,1)*ease(d/.03)*ease((yy+6)/40)
o=Image.fromarray((np.dstack([col,oa])*255).clip(0,255).astype('uint8'),'RGBA')
o.save(OUT,quality=68,alpha_quality=80,method=6);print(o.size)
