# iz rendera radi slike za web: tri siva polja jedno do drugog (osnova, prozirnost, rubno svjetlo)
import glob,os,sys,numpy as np
from PIL import Image
D=sys.argv[1];os.makedirs(D,exist_ok=True)
def rad(f,ime,w,q):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255;r=np.asarray(Image.open(f[:-4]+'_r.png').convert('RGBA')).astype(float)/255
    P=[a[...,:3].mean(-1)*a[...,3],a[...,3],(r[...,:3]*r[...,3:]).max(-1)*.5]
    Image.fromarray(np.concatenate([np.asarray(Image.fromarray((x*255).round().astype('uint8')).resize((w,w),Image.LANCZOS)) for x in P],1)).convert('RGB').save(f'{D}/{ime}.webp',quality=q,method=6)
for d in ('h3','f3'):
    for f in sorted(glob.glob(d+'/*.png')):
        n=os.path.basename(f)[:-4]
        if n.endswith('_r') or not os.path.exists(f[:-4]+'_r.png'): continue
        if d=='h3': rad(f,'h'+n,1300,82)
        else: rad(f,'v'+n,720,80);rad(f,'m'+n,420,78)
