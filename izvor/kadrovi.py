# 00-36: okret slušalice od -60 do 48 stupnjeva; c00-c15: kutijica od otvorene do zatvorene
B=napravi_bud();SL=silikon();ZR_=lathe([[0,6.2],[1.2,6.15],[2.0,5.6]],64,.93);b1=par_bud(B,SL,ZR_,'b1');kc=napravi_case();SVI=[b1,kc];pk=bpy.data.objects['poklopac'];CEN=Matrix.Translation((-5,0,0))
def kut(ime,i):
    k=i/15;pk.rotation_euler=(math.radians(-96*(1-k*k*(3-2*k))),0,0);kadar(ime,[(kc,R(-5+13*k,-24+44*k,0))],84,84,D=260)
def sl(ime,i): kadar(ime,[(b1,R(0,i*3-60,0)@CEN)],40,40)
kut('c00',0);sl('20',20);sl('04',4);sl('36',36);sl('00',0);kut('c15',15)
OUT='f3';RES=720;cy.samples=44
for i in range(37): sl(f'{i:02d}',i)
for i in range(16): kut(f'c{i:02d}',i)
