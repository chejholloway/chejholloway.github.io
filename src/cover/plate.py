# "Renaissance man" plate: crop and a light color grade. Nothing on the face is retouched.
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im=Image.open(Path(__file__).resolve().parents[3]/'My art for the website/me/Me-beanie-new.png').convert('RGB')
W=im.width;H=round(W*1300/1116);y=128
a=np.asarray(im.crop((0,y,W,y+H)).resize((1116,1300),Image.LANCZOS)).astype(float)/255
L=a@[.299,.587,.114]
# take a little of the room's orange lamp out, most where it's brightest (the wall)
w=np.clip((L-.55)/.35,0,1)[...,None]
g=a*(1-w)+(a*np.array([.965,.99,1.045]))*w
# a touch of depth, evenly
m=g@[.299,.587,.114];s=m*m*(3-2*m);g=g*(1+((s-m)*.35/np.maximum(m,.02)))[...,None]
# quiet the corners so the eye goes to the face
yy,xx=np.mgrid[0:1300,0:1116];d=np.hypot((xx-520)/760,(yy-600)/880);g=g*(1-.20*np.clip(d-.55,0,1)**1.4)[...,None]
b=nd.gaussian_filter(g,(1.2,1.2,0));g=g+(g-b)*.35
Image.fromarray((np.clip(g,0,1)*255).astype('uint8')).save(Path(__file__).resolve().parents[2]/'art'/'che.jpg',quality=86,optimize=True,progressive=True,subsampling=0)
