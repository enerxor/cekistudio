B=napravi_bud();SL=silikon();ZR_=lathe([[0,6.35],[1.2,6.3],[2.3,5.9]],64,.86);b1=par_bud(B,SL,ZR_,'b1');kc=napravi_case();SVI=[b1,kc]
for i in (23,11,38,2): kadar(f'{i:02d}',[(b1,R(8,i*5-90,0)@CEN)],40,40)
kadar('case',[(kc,R(14,-28,-8))],72,56)
OUT='f';RES=640;cy.samples=40
for i in range(41): kadar(f'{i:02d}',[(b1,R(8,i*5-90,0)@CEN)],40,40)
