# iz rendera radi slike za web: osnovna + rubno svjetlo (bijelo, jačina u prozirnosti)
import glob,os,numpy as np
from PIL import Image
D='/home/user/cekistudio/novo/p';os.makedirs(D,exist_ok=True)
def rad(f,ime,w,q):
    a=Image.open(f).convert('RGBA');h=round(a.height*w/a.width);a.resize((w,h),Image.LANCZOS).save(f'{D}/{ime}.webp',quality=q,alpha_quality=90,method=6)
    r=np.asarray(Image.open(f[:-4]+'_r.png').convert('RGBA')).astype(float)/255;l=(r[...,:3]*r[...,3:]).max(-1)*.62
    r=np.full(l.shape+(4,),255,'uint8');r[...,3]=(l*255).round();Image.fromarray(r).resize((w//2,h//2),Image.LANCZOS).save(f'{D}/{ime}r.webp',quality=60,alpha_quality=70,method=6)
for d in ('hi','f'):
    for f in sorted(glob.glob(d+'/*.png')):
        n=os.path.basename(f)[:-4]
        if n.endswith('_r') or not os.path.exists(f[:-4]+'_r.png'): continue
        if d=='hi': rad(f,'h'+n,1300,84)
        else: rad(f,'v'+n,640,78);rad(f,'m'+n,420,76)
