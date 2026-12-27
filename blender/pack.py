import os; HERE=os.path.dirname(os.path.abspath(__file__))
import bpy,numpy as np,json,os,glob
from PIL import Image,ImageFilter
O=HERE+'/out/'; I=HERE+'/../img/'; os.makedirs(I,exist_ok=True)
def L(n):
    i=bpy.data.images.load(O+n+'.png'); i.colorspace_settings.name='Non-Color'; a=np.empty(i.size[0]*i.size[1]*4,np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1],i.size[0],4)[::-1,:,:3]
P={n:L(n) for n in('win','neon','sky','flash','data')}; rng=np.random.default_rng(1)
s2l=lambda x:np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
sky0=P['data'][...,0:1]<.02; P['sky']=np.where(sky0,0,P['sky']); P['flash']=np.where(sky0,0,P['flash'])
# the app decodes with a plain 2.2 curve, so save with the matching one
for n in('win','neon','sky','flash'): a=s2l(np.clip(P[n],0,1))**(1/2.2); Image.fromarray((np.clip(a*255+rng.random(a.shape)-.0,0,255)).astype('uint8')).save(I+f'city_{n}.webp',quality=84 if n!='sky' else 80,method=6)
Image.fromarray((np.clip(P['data'],0,1)*255+.5).astype('uint8')).save(I+'city_data.webp',lossless=True,method=6)
H=np.array([[1,.05,.30],[.06,1,.42],[.04,.70,1]]); c=s2l(P['win'])*1.62*1.5+(s2l(P['neon'])*2@H)*1.5+s2l(P['sky'])*np.array([.62,.60,.72])*.5; d=P['data'][...,0:1]; f=np.clip((.62-d)*1.5,0,.8)*(d>=.02)+(d<.02); c=c*(1-f)+np.array([.020,.021,.043])*f; c=c*1.12; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); im=Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('uint8')); im.save(O+'still.png')
im.resize((1860,495),Image.LANCZOS).save(I+'city_still.webp',quality=74,method=6); v=im.crop((760,60,1760,600)); a=np.asarray(v).astype(float); a[150:252,0:0]=0; v=v.filter(ImageFilter.GaussianBlur(3.2)); v.save(HERE+'/view.png')
# robots: one crop for every pose and item
B=[n for n in glob.glob(O+'*_idle.png')+glob.glob(O+'*_happy.png')+glob.glob(O+'*_sad.png') if 'look' not in n]; bb=[Image.open(n).getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for n in B]; x0,y0,x1,y1=min(b[0] for b in bb)-3,min(b[1] for b in bb)-3,max(b[2] for b in bb)+3,max(b[3] for b in bb)+3; w,h=x1-x0,y1-y0; print('crop',x0,y0,x1,y1,w/h)
for n in B: a=Image.open(n).crop((x0,y0,x1,y1)); a.save(I+os.path.basename(n)[:-4]+'.webp',quality=86,method=6)
F=json.load(open(O+'face.json')); print({k:[round(v,3) for v in (m[0]*5.2,m[1]*5.2,m[2]*5.2,m[3]*5.2,m[4]*5.2-x0,m[5]*5.2-y0)] for k,m in F.items()},'size',w,h)
b=Image.open(O+'bot_idle.png').getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); print('idle bbox in crop',(b[0]-x0)/w,(b[1]-y0)/h,(b[2]-x0)/w,(b[3]-y0)/h)
for n in('car1','car2','drone','top'): a=Image.open(O+n+'.png'); q=a.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); a=a.crop(q); a.save(I+n+'.webp',quality=86,method=6); print(n,a.size)
print({os.path.basename(f):os.path.getsize(f)//1024 for f in sorted(glob.glob(I+'*'))}, sum(os.path.getsize(f) for f in glob.glob(I+'*'))//1024,'KB')
